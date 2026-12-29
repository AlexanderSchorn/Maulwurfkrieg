"""Atomic, private JSON saves. No executable serialization; downtime never advances simulation."""
import json, math, os, random, tempfile, time
from pathlib import Path

def tuples(value):
    return tuple(tuples(v) for v in value) if isinstance(value,list) else value

class GameStore:
    def __init__(self,path):
        self.path=Path(path);self.last_saved=None;self.last_error=None;self.restored=False
    def status(self):
        return dict(enabled=True,last_saved=self.last_saved,error=self.last_error,restored=self.restored)
    def capture(self,game):
        now=time.monotonic()*1000;anchor=game.pause_started_ms if game.paused and game.pause_started_ms is not None else now
        state={k:v for k,v in vars(game).items() if k!='lock' and not k.startswith('_')}
        # JSON copies isolate the snapshot from later game mutations.
        state=json.loads(json.dumps(state,default=lambda v:sorted(v) if isinstance(v,set) else None,allow_nan=False))
        return dict(format=1,saved_at=time.time(),audio_elapsed_ms=max(0,anchor-game.audio_epoch_ms),audio_track_age_ms=max(0,anchor-game.audio_track_at_ms),game=state,random_state=random.getstate())
    def atomic_write(self,path,data):
        path.parent.mkdir(parents=True,exist_ok=True)
        fd,name=tempfile.mkstemp(prefix='.'+path.name+'-',dir=str(path.parent))
        try:
            with os.fdopen(fd,'wb') as f:
                if hasattr(os,'fchmod'):os.fchmod(f.fileno(),0o600)  # missing on Windows before Python 3.13
                f.write(data);f.flush();os.fsync(f.fileno())
            os.replace(name,path)
            # Persist the directory entry when supported.
            try:
                folder=os.open(str(path.parent),os.O_RDONLY)
                try:os.fsync(folder)
                finally:os.close(folder)
            except OSError:pass
        finally:
            if os.path.exists(name):os.unlink(name)
    def save(self,game):
        try:
            snapshot=self.capture(game);data=json.dumps(snapshot,ensure_ascii=False,allow_nan=False,separators=(',',':')).encode()
            if self.path.exists():self.atomic_write(self.path.with_suffix('.json.bak'),self.path.read_bytes())
            self.atomic_write(self.path,data);self.last_saved=snapshot['saved_at'];self.last_error=None;return True
        except (OSError,ValueError,TypeError) as error:
            self.last_error='Spielstand konnte nicht gespeichert werden.';print(self.last_error,flush=True);return False
    def decode(self,path,factory):
        if path.stat().st_size>16*1024*1024:raise ValueError('Spielstand ist zu groß.')
        def invalid(value):raise ValueError('Ungültige Zahl im Spielstand.')
        blob=json.loads(path.read_text(encoding='utf-8'),parse_constant=invalid)
        if not isinstance(blob,dict) or blob.get('format')!=1:raise ValueError('Unbekanntes Spielstandformat.')
        candidate=factory();state=blob.get('game')
        if isinstance(state,dict):
            state.setdefault('total_waves',5);state.setdefault('revision',0);state.setdefault('attack_plan',{});state.setdefault('spawn_history',[])
        if not isinstance(state,dict) or set(state)!=({k for k in vars(candidate) if k!='lock' and not k.startswith('_')}):raise ValueError('Unvollständiger Spielstand.')
        if state['phase'] not in ('lobby','break','wave','won','lost'):raise ValueError('Ungültige Spielphase.')
        for name,lo,hi in [('money',0,10**9),('health',0,100),('bottles',0,20),('wave',0,20),('total_waves',1,20),('clock',0,10**9)]:
            value=state[name]
            if type(value) not in (int,float) or not math.isfinite(value) or not lo<=value<=hi:raise ValueError('Ungültiger Spielwert: '+name)
        for name,limit in [('players',8),('towers',384),('hills',384),('enemies',1000),('queue',1000),('events',160)]:
            if not isinstance(state[name],list) or len(state[name])>limit:raise ValueError('Ungültige Liste: '+name)
        ids=set()
        for player in state['players']:
            if not isinstance(player,dict) or not all(isinstance(player.get(k),str) and player[k] for k in ('id','token','name','role')) or player['id'] in ids:raise ValueError('Ungültige Spieleranmeldung.')
            ids.add(player['id'])
        if state['host'] is not None and state['host'] not in ids:raise ValueError('Gastgeber fehlt.')
        state['network']={tuple(p) for p in state['network']};state['dug_edges']={tuple(p) for p in state['dug_edges']}
        if any(len(p)!=2 or any(type(v) is not int for v in p) or not 0<=p[0]<24 or not 0<=p[1]<16 for p in state['network']):raise ValueError('Ungültiges Tunnelnetz.')
        for enemy in state['enemies']:enemy['path']=[tuple(p) for p in enemy['path']]
        rng=tuples(blob['random_state']);probe=random.Random();probe.setstate(rng)
        for key in ('audio_elapsed_ms','audio_track_age_ms'):
            if type(blob.get(key)) not in (int,float) or not math.isfinite(blob[key]) or blob[key]<0:raise ValueError('Ungültige Audiozeit.')
        candidate.__dict__.update(state);now=time.monotonic()*1000
        candidate.audio_epoch_ms=now-blob['audio_elapsed_ms'];candidate.audio_track_at_ms=now-blob['audio_track_age_ms']
        candidate.paused=True;candidate.pause_started_ms=now;candidate.events=[]
        return candidate,rng,blob['saved_at']
    def load(self,factory):
        backup=self.path.with_suffix('.json.bak')
        if not self.path.exists() and not backup.exists():return None
        errors=[]
        for path in (self.path,backup):
            if not path.exists():continue
            try:
                candidate,rng,saved_at=self.decode(path,factory)
                if path==backup and self.path.exists():
                    # Preserve the damaged original and put the valid backup in its place.
                    self.atomic_write(self.path.with_suffix('.json.damaged'),self.path.read_bytes());self.atomic_write(self.path,path.read_bytes())
                random.setstate(rng);self.last_saved=saved_at;self.restored=True;return candidate
            except (OSError,ValueError,KeyError,TypeError,AttributeError,OverflowError) as error:errors.append(str(error))
        raise ValueError('Spielstand konnte nicht geladen werden; Dateien bleiben erhalten: '+'; '.join(errors))
