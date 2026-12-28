"""One-time import of a legacy lobby / first build phase; never guesses an active wave."""
import argparse, json, os, secrets, urllib.request
from pathlib import Path
from server import Game
from savegame import GameStore

def migrate(state,path):
    if state.get('phase') not in ('lobby','break') or state.get('wave')!=0 or state.get('enemies') or state.get('remaining'):
        raise ValueError('Nur Lobby / erste Bauphase ohne aktive Gegner lässt sich vollständig aus der alten API übernehmen.')
    game=Game()
    for key in ('phase','money','health','bottles','wave','clock','factor','host','log','towers','hills','collapsed','pending','specials','finale','assignments','players'):
        setattr(game,key,state[key])
    game.total_waves=state.get('total_waves',5)
    game.players=[dict(p,token=secrets.token_hex(24),recovery_code=secrets.token_urlsafe(6)) for p in game.players]
    for p in game.players:p.pop('reconnect_required',None)
    game.assignments_manual=True;game.network={tuple(p) for p in state['tunnels']};game.dug_edges={tuple(p) for p in state.get('traces',[])}
    game.serial=max([0]+[v['id'] for v in game.towers+game.hills]);game.event_serial=max([0]+[e['id'] for e in state['events']]);game.refresh_music()
    game.paused=True;game.pause_started_ms=game.audio_epoch_ms
    store=GameStore(path)
    if store.path.exists():raise ValueError('Es gibt bereits einen Spielstand. Er wird nicht überschrieben.')
    if not store.save(game):raise ValueError('Spielstand konnte nicht gespeichert werden.')
    codes=Path(path).parent/'Wiederaufnahme-Codes.txt'
    data='Einmalige Codes für die Übernahme der bisherigen Runde. Auf der Spielseite den eigenen Namen auswählen.\n\n'+'\n'.join(p['name']+' · '+p['role']+': '+p['recovery_code'] for p in game.players)+'\n'
    store.atomic_write(codes,data.encode());return game

def main():
    p=argparse.ArgumentParser();p.add_argument('--url',default='http://127.0.0.1:8883');p.add_argument('--save-file',type=Path,default=Path(__file__).parent/'data/game-state.json');a=p.parse_args()
    with urllib.request.urlopen(a.url.rstrip('/')+'/api/state',timeout=3) as r:state=json.load(r)
    game=migrate(state,a.save_file);print('Erste Bauphase gesichert:',len(game.players),'Spieler,',game.money,'M$. Codes liegen privat im data-Ordner.')
if __name__=='__main__':main()
