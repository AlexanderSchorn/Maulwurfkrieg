#!/usr/bin/env python3
"""FREYSE Gartenwache 3: authoritative LAN simulation, Python standard library only."""
import argparse, heapq, json, math, random, secrets, signal, socket, sys, threading, time
from savegame import GameStore
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
SERVER_INSTANCE=secrets.token_hex(8)
ROOT=Path(__file__).parent/'public'
TERRACE=dict(x=10,y=7,w=5,h=3)
APPROACHES={(9,8),(15,8),(12,6),(12,10)}
def on_terrace(x,y):return 10<=x<15 and 7<=y<10
ROLES=['Herr Freyse','Frau Freyse','Opa Freyse','Enkel Freyse','Onkel Freyse','Tante Freyse','Oma Freyse','Cousin Freyse']
BIOMES=[dict(id='veg',name='Gemüsebeet',x=2,y=2,w=7,h=4,speed=.72,damage=2),dict(id='rose',name='Rosengarten',x=15,y=2,w=7,h=4,speed=.85,damage=3),dict(id='flower',name='Blumenwiese',x=2,y=10,w=7,h=5,speed=.82,damage=2),dict(id='orchard',name='Obstgarten',x=16,y=10,w=6,h=4,speed=.92,damage=2)]
CATALOG={
 'sound':dict(name='Vibrationsgerät',cost=35,layer='underground',range=3,damage=13,cool=.8,desc='Unterirdisch: ortet und trifft einzelne Wühler.'),
 'hair':dict(name='Pferdehaare',cost=20,layer='underground',range=2,damage=0,cool=3,duration=40,desc='Unterirdisch: schickt Gegner kurz rückwärts. 40 s.'),
 'wall':dict(name='Geotextil · Meterware',cost=25,layer='tunnel',range=0,damage=0,cool=0,hp=180,build=4,desc='25 Kronkorken je Feld. Ziehen: gerade Wand mit bis zu 5 Feldern.'),
 'gnome':dict(name='Selbstschussfalle',cost=45,layer='surface',range=3.2,damage=23,cool=1,desc='Oberirdisch: Wühlmausschussgerät als automatischer Einzeltreffer im Spiel.'),
 'sprinkler':dict(name='Störgerät',cost=40,layer='surface',range=2.7,damage=0,cool=1.2,desc='Oberirdisch: verlangsamt alle Gegner im Radius auf 40 %.'),
 'net':dict(name='Zangenfalle',cost=50,layer='surface',range=2.3,damage=9,cool=3,desc='Oberirdisch: hält einen Gegner 2 s fest und trifft ihn.'),
 'foam':dict(name='Vergrämungsmittel',cost=55,layer='underground',range=2.6,damage=0,cool=4,desc='Unterirdisch: vertreibt Wühler für 5 s an die Oberfläche.'),
 'bell':dict(name='Schlagfalle',cost=60,layer='special',range=4,damage=18,cool=1.4,duration=50,desc='Nur in Rückkehrer-Wellen: stoppt Spezialfähigkeiten. 50 s.')}
VARIANTS=[dict(id='zigzag',name='Zickzack-Zappel',hint='Schlägt Haken und ist schneller. Sprenger oder Klingel einsetzen.'),dict(id='dancer',name='Tunnel-Tänzer',hint='Wechselt oft die Ebene. Sonar und Zwerg kombinieren.'),dict(id='officer',name='Polter-Offizier',hint='Hat mehr Ausdauer und gräbt schneller. Netze verschaffen Zeit.'),dict(id='sprinter',name='Flaschenflitzer',hint='Sprintet stoßweise zum Kasten. Sprenger, Netze oder Klingel nutzen.')]

def biome_at(x,y):
    return next((b for b in BIOMES if b['x']<=x<b['x']+b['w'] and b['y']<=y<b['y']+b['h']),dict(id='lawn',name='Rasen',speed=1,damage=1))

def cell(x,y):return (max(0,min(23,int(x))),max(0,min(15,int(y))))

class Game:
    def __init__(self):self.lock=threading.RLock();self.players=[];self.host=None;self.reset()
    def reset(self):
        self.attack_plan={};self.spawn_history=[];self._risk_cache={};self.paused=False;self.pause_started_ms=None;self.total_waves=getattr(self,'total_waves',5);self.revision=getattr(self,'revision',0)+1
        self.audio_epoch_ms=time.monotonic()*1000;self.audio_track='lobby';self.audio_track_at_ms=self.audio_epoch_ms;self.audio_wave=0
        self.dug_edges=set();self.assignments={};self.assignments_manual=False;self.phase='lobby';self.money=0;self.health=100;self.bottles=20;self.wave=0;self.clock=0;self.serial=0;self.factor=10
        self.towers=[];self.enemies=[];self.queue=[];self.hills=[];self.events=[];self.collapsed=[];self.pending=0;self.specials=[];self.finale=False;self.stolen_wave=0;self.event_serial=0;self.path_revision=0;self.last_variant=None
        self.log='Willkommen bei FREYSE. Der Bierkasten gehört der Familie!'
        self.network={(x,y) for x in range(24) for y in range(16) if (y%3==2 or x%4==0 or (9<=x<=14 and 5<=y<=10)) and not on_terrace(x+.5,y+.5)}
        self.assign_defaults()
        for p in self.players:p.update(kills=0,built=0,assists=0,repaired=0,help_at=0,marks=50,invested=0,shovel_until=0,shovel_next=0,shovel_hits=0)
    def assign_defaults(self):
        if not self.players:return
        defaults={'veg':0,'flower':1,'rose':2,'orchard':3}
        for b in BIOMES:
            if not self.assignments_manual or self.assignments.get(b['id']) not in {p['id'] for p in self.players}:
                self.assignments[b['id']]=self.players[defaults[b['id']]%len(self.players)]['id']
    def can_work(self,p,x,y):
        b=biome_at(x+.5,y+.5)
        return b['id']=='lawn' or self.assignments.get(b['id'])==p['id']
    def hill_at(self,x,y):return next((h for h in self.hills if cell(h['x'],h['y'])==(x,y)),None)
    def make_hill(self,x,y,damage,biome):
        x,y=cell(x,y)
        if on_terrace(x+.5,y+.5) or self.hill_at(x,y) or any(t['x']==x and t['y']==y for t in self.towers):return False
        self.serial+=1;self.hills.append(dict(id=self.serial,x=x+.5,y=y+.5,damage=damage,biome=biome));self.health=max(0,self.health-damage);return True
    def refresh_music(self):
        if self.phase=='lobby':track='lobby'
        elif self.phase=='break':track='building'
        elif self.phase=='wave':
            rank=0 if self.wave<=2 else 1 if self.wave<=4 else 2
            alive=[e for e in self.enemies if e['hp']>0]
            if self.specials or self.finale or any(e['kind'] in ('party','officer') for e in alive):rank=2
            elif any(e['kind']=='specialist' for e in alive):rank=max(rank,1)
            if len(alive)>=max(4,len(self.players)*3):rank=min(2,rank+1)
            tracks=['battle-low','battle-medium','battle-high']
            if self.audio_wave==self.wave and self.audio_track in tracks:rank=max(rank,tracks.index(self.audio_track))
            track=tracks[rank]
        else:track=None
        if track!=self.audio_track:self.audio_track=track;self.audio_track_at_ms=time.monotonic()*1000
        self.audio_wave=self.wave
    def event(self,kind,x=12,y=8,**extra):
        self.refresh_music()
        self.event_serial+=1;self.events.append(dict(id=self.event_serial,audio_at_ms=time.monotonic()*1000,kind=kind,x=x,y=y,at=self.clock,**extra));self.events=self.events[-160:]
    def public(self):
        return dict(version=7,attack_plan=self.attack_plan,server_instance=SERVER_INSTANCE,revision=self.revision,total_waves=self.total_waves,paused=self.paused,audio_epoch_ms=self.audio_epoch_ms,audio_track=self.audio_track,audio_track_at_ms=self.audio_track_at_ms,services=dict(beer_cost=150,shovel_cost=50,shovel_duration=8,shovel_cooldown=1),traces=[list(edge) for edge in sorted(self.dug_edges)],terrace=TERRACE,assignments=self.assignments,mark_limit=50,phase=self.phase,money=self.money,health=self.health,bottles=self.bottles,wave=self.wave,clock=self.clock,factor=self.factor,host=self.host,log=self.log,towers=self.towers,enemies=self.enemies,hills=self.hills,collapsed=self.collapsed,events=self.events,remaining=len(self.queue),pending=self.pending,specials=self.specials,finale=self.finale,catalog=CATALOG,biomes=BIOMES,tunnels=[list(p) for p in sorted(self.network)],warnings=[dict(x=q['x'],y=q['y'],side=q['side'],in_seconds=round(q['at']-self.clock,1),party=q['kind']=='party') for q in self.queue if 0<q['at']-self.clock<=6],players=[dict({k:v for k,v in p.items() if k not in ('token','recovery_code')},reconnect_required=bool(p.get('recovery_code'))) for p in self.players])
    def player(self,token):return next((p for p in self.players if p['token']==token),None)
    def upgrades(self,t):
        if t['level']>=3:return []
        cost=30*t['level'];k=t['kind']
        opts={'sound':[('power','Tiefenimpuls','+9 Trefferschaden'),('reach','Großes Ohr','+1,2 Felder Reichweite')],
              'hair':[('duration','Doppeltes Büschel','+25 s Laufzeit, Rückwärtsgang +1 s'),('reach','Haarteppich','+1,2 Felder Reichweite')],
              'wall':[('armor','Doppelte Lage','+180 Haltbarkeit'),('fast','Schnellversiegelung','Sofort fertig, +70 Haltbarkeit')],
              'gnome':[('power','Verstärkter Impuls','+12 Trefferschaden'),('speed','Schnellauslöser','35 % kürzere Feuerpause')],
              'sprinkler':[('reach','Kreisregner','+1,2 Felder Reichweite'),('hold','Dauerregen','Verlangsamung hält 2 s länger')],
              'net':[('hold','Doppelknoten','+1,5 s Festhaltezeit'),('power','Verstärkte Zange','+12 Trefferschaden')],
              'foam':[('reach','Wolkenwerfer','+1,2 Felder Reichweite'),('hold','Anhaltende Störung','Oberflächenzwang +3 s')],
              'bell':[('duration','Zugabe','+25 s Laufzeit'),('reach','Megafon','+1,2 Felder Reichweite')]}
        return [dict(id=i,name=n,detail=d,cost=cost) for i,n,d in opts[k]]
    def command(self,d):
        action=d.get('action')
        if action=='recover':
            p=next((p for p in self.players if p['id']==d.get('id')),None);code=d.get('code')
            if not p or not p.get('recovery_code') or not isinstance(code,str) or not secrets.compare_digest(p['recovery_code'],code.strip()):raise ValueError('Wiederaufnahme-Code stimmt nicht.')
            p.pop('recovery_code');return dict(id=p['id'],token=p['token'])
        if action=='join':
            if self.paused:raise ValueError('Der gespeicherte Spielstand ist pausiert.')
            if self.phase!='lobby':raise ValueError('Die Runde läuft. In der nächsten Lobby könnt ihr beitreten.')
            if len(self.players)>=8:raise ValueError('Alle acht Plätze sind besetzt.')
            p=dict(id=secrets.token_hex(6),token=secrets.token_hex(24),name=str(d.get('name','')).strip()[:24] or 'Gartenfreund',role=ROLES[len(self.players)],kills=0,built=0,assists=0,repaired=0,help_at=0,marks=50,invested=0,shovel_until=0,shovel_next=0,shovel_hits=0)
            self.players.append(p);self.assign_defaults()
            if not self.host:self.host=p['id']
            return dict(token=p['token'],id=p['id'])
        p=self.player(d.get('token'))
        if not p:raise ValueError('Bitte zuerst der Familie beitreten.')
        if action in ('pause','resume'):
            if p['id']!=self.host:raise ValueError('Das steuert der Gastgeber.')
            now=time.monotonic()*1000
            if action=='pause':
                if not self.paused:self.paused=True;self.pause_started_ms=now
            elif self.paused:
                elapsed=now-self.pause_started_ms if self.pause_started_ms is not None else 0
                self.audio_epoch_ms+=elapsed;self.audio_track_at_ms+=elapsed;self.paused=False;self.pause_started_ms=None
            return {}
        if self.paused and action!='reset':raise ValueError('Spiel pausiert. Der Gastgeber setzt es fort.')
        lane=self.players.index(p);n=len(self.players)
        if action=='leave' and self.phase=='lobby':
            self.players.remove(p)
            for i,q in enumerate(self.players):q['role']=ROLES[i]
            self.host=self.players[0]['id'] if self.players else None;self.assign_defaults();return {}
        if action=='assign':
            if p['id']!=self.host or self.phase!='lobby':raise ValueError('Beete werden vom Gastgeber in der Lobby zugeteilt.')
            area=d.get('biome');owner=d.get('owner')
            if area not in {b['id'] for b in BIOMES} or owner not in {q['id'] for q in self.players}:raise ValueError('Bitte Beet und Familienmitglied wählen.')
            self.assignments_manual=True;self.assignments[area]=owner;return {}
        if action=='waves':
            if p['id']!=self.host or self.phase!='lobby':raise ValueError('Die Wellenzahl legt der Gastgeber in der Lobby fest.')
            value=d.get('count')
            if type(value) is not int or not 1<=value<=20:raise ValueError('Wellenzahl: ganze Zahl von 1 bis 20.')
            self.total_waves=value;return dict(total_waves=value)
        if action=='factor':
            if p['id']!=self.host or self.phase!='lobby':raise ValueError('Der Gastgeber legt den Faktor in der Lobby fest.')
            value=d.get('factor')
            if type(value) is not int or not 5<=value<=25:raise ValueError('Faktor: ganze Zahl von 5 bis 25.')
            self.factor=value;return {}
        if action in ('start','next','reset'):
            if p['id']!=self.host:raise ValueError('Das steuert der Gastgeber.')
            if action=='reset':self.reset();return {}
            if action=='start':
                if self.phase!='lobby' or n<2:raise ValueError('Zum Start braucht es 2–8 Personen.')
                self.phase='break';self.log='Bauphase: Marken investieren, Vibrationsgeräte unterirdisch und Fallen oberirdisch kombinieren.';self.event('start');return {}
            if self.phase!='break':raise ValueError('Eine Welle läuft bereits.')
            self.begin_wave();return {}
        if self.phase not in ('break','wave'):raise ValueError('Diese Aktion ist erst nach dem Spielstart möglich.')
        if action=='buy_beer':
            if self.bottles>=20:raise ValueError('Der Kasten ist bereits voll.')
            self.spend(150);self.bottles+=1;self.log='Tankstellenfahrt: eine virtuelle Bierflasche für 150 Kronkorken nachgekauft. Rückkehrer bleiben angekündigt.';self.event('refill');return dict(bottles=self.bottles)
        if action=='buy_shovel':
            if self.phase!='wave' or not any(e['layer']=='surface' and e['hp']>0 for e in self.enemies):raise ValueError('Die Spaten kann gekauft werden, sobald oberirdische Maulwürfe angreifen.')
            if p['shovel_until']>self.clock:raise ValueError('Deine Spaten ist bereits aktiv.')
            self.spend(50);p['shovel_until']=self.clock+8;p['shovel_next']=self.clock;self.event('shovel_ready');return dict(until=p['shovel_until'])
        if action=='shovel_hit':
            if self.phase!='wave' or self.clock>=p['shovel_until']:raise ValueError('Erst eine aktive Spaten kaufen.')
            if self.clock<p['shovel_next']:raise ValueError('Der nächste Hieb ist nach einer Spielsekunde bereit.')
            x,y=d.get('x'),d.get('y');target=d.get('id')
            if type(x) not in (int,float) or type(y) not in (int,float) or not math.isfinite(x) or not math.isfinite(y) or not 0<=x<=24 or not 0<=y<=16 or type(target) is not int:raise ValueError('Bitte gezielt auf einen oberirdischen Maulwurf klicken.')
            p['shovel_next']=self.clock+1
            e=next((e for e in self.enemies if e['id']==target and e['hp']>0 and e['layer']=='surface' and math.hypot(e['x']-x,e['y']-y)<.8),None)
            if not e:self.event('shovel_miss',x,y);return dict(hit=False)
            e['hp']=0;e['credit']=lane;p['shovel_hits']+=1;self.event('shovel_hit',e['x'],e['y']);return dict(hit=True)
        if action=='invest':
            amount=d.get('amount')
            if type(amount) is not int or not 1<=amount<=p['marks']:raise ValueError('Wähle eine ganze Anzahl deiner verfügbaren Marken.')
            p['marks']-=amount;p['invested']+=amount;self.money+=amount*self.factor;self.log=p['role']+' investiert '+str(amount)+' Marken: +'+str(amount*self.factor)+' Kronkorken.';self.event('coin');return {}
        if action=='help':
            target=d.get('lane')
            if type(target) is not int or not 0<=target<n or target==lane:raise ValueError('Bitte ein anderes Familienmitglied auswählen.')
            if self.clock<p['help_at']:raise ValueError('Die Nachbarschaftshilfe lädt noch auf.')
            p['help_at']=self.clock+25;p['assists']+=1
            for e in self.enemies:
                if biome_at(e['x'],e['y'])['id']=='lawn' or self.assignments.get(biome_at(e['x'],e['y'])['id'])==self.players[target]['id']:e['stun']=max(e['stun'],self.clock+3)
            self.log=p['role']+' hilft im Nachbargarten!';self.event('help');return {}
        if action in ('build','repair','collapse'):
            x,y=d.get('x'),d.get('y')
            if type(x) is not int or type(y) is not int or not 0<=x<24 or not 0<=y<16:raise ValueError('Bitte ein Gartenfeld wählen.')
            if not self.can_work(p,x,y):raise ValueError('Dieses Beet gehört einem anderen Familienmitglied. Der Rasen steht allen offen.')
            if action=='repair':
                h=self.hill_at(x,y)
                if not h:raise ValueError('Hier liegt kein Hügel. Einen Hügel direkt anklicken.')
                self.spend(15);self.hills.remove(h);self.health=min(100,self.health+h['damage']);p['repaired']+=1
                self.log='Hügel repariert: +'+str(h['damage'])+' Gartenleben.';self.event('repair',x+.5,y+.5);return {}
            if on_terrace(x+.5,y+.5):raise ValueError('Die Terrasse bleibt als Kastenplatz frei.')
            if action=='collapse':
                if (x,y) not in self.network:raise ValueError('Hier verläuft kein Tunnel. Tunnelansicht einschalten.')
                if any(cell(c['x'],c['y'])==(x,y) for c in self.collapsed):raise ValueError('Dieser Tunnel ist schon eingestürzt.')
                self.spend(30);self.collapsed.append(dict(x=x,y=y,until=self.clock+20));self.path_revision+=1;self.event('collapse',x+.5,y+.5);self.log='Tunnel für 20 Spielsekunden eingestürzt. Die Wühler müssen umplanen.';return {}
            kind=d.get('kind')
            if kind not in CATALOG:raise ValueError('Unbekanntes Werkzeug.')
            cells=[(x,y)]
            if kind=='wall':
                ex,ey=d.get('ex',x),d.get('ey',y)
                if type(ex) is not int or type(ey) is not int or not 0<=ex<24 or not 0<=ey<16 or (ex!=x and ey!=y) or abs(ex-x)+abs(ey-y)>4:raise ValueError('Geotextil: eine gerade Reihe mit höchstens fünf Feldern ziehen.')
                dx=0 if ex==x else (1 if ex>x else -1);dy=0 if ey==y else (1 if ey>y else -1)
                cells=[(x+i*dx,y+i*dy) for i in range(abs(ex-x)+abs(ey-y)+1)]
                if not any(c in self.network for c in cells):raise ValueError('Die Geotextilreihe muss mindestens einen Tunnel kreuzen.')
            for bx,by in cells:
                if not self.can_work(p,bx,by):raise ValueError('Die ganze Reihe muss auf Gemeinschaftsrasen oder in deinen Beeten liegen.')
                if on_terrace(bx+.5,by+.5):raise ValueError('Auf der Terrasse wird nicht gebaut.')
                if self.hill_at(bx,by):raise ValueError('Hier liegt ein Hügel. Erst reparieren, dann bauen.')
                if any(t['x']==bx and t['y']==by for t in self.towers):raise ValueError('Ein Feld ist bereits belegt. Die Reihe wurde nicht gekauft.')
            if kind=='bell' and not self.specials:raise ValueError('Die Schlagfalle gibt es in Rückkehrer-Wellen.')
            c=CATALOG[kind];self.spend(c['cost']*len(cells))
            for bx,by in cells:
                self.serial+=1;p['built']+=1
                t=dict(id=self.serial,x=bx,y=by,lane=lane,owner=p['id'],kind=kind,level=1,range=c['range'],damage=c['damage'],cooldown=c['cool'],hp=c.get('hp',100),maxhp=c.get('hp',100),ready=self.clock+c.get('build',0),expires=self.clock+c['duration'] if 'duration' in c else 0,cool=0,hold=0,options=[],fired_at=-100,damaged_at=-100,dig_event=-100,dig_accum=0)
                t['options']=self.upgrades(t);self.towers.append(t);self.event('build',bx+.5,by+.5)
            self.path_revision+=1;return dict(built=len(cells))
        if action=='upgrade':
            t=next((t for t in self.towers if t['id']==d.get('id')),None)
            if not t or not self.can_work(p,t['x'],t['y']):raise ValueError('Im Gemeinschaftsrasen können alle verbessern; in Beeten nur deren Besitzer.')
            option=next((o for o in self.upgrades(t) if o['id']==d.get('choice')),None)
            if not option:raise ValueError('Bitte eine angebotene Verbesserung wählen.')
            self.spend(option['cost']);choice=option['id'];k=t['kind'];t['level']+=1
            if choice=='power':t['damage']+=9 if k=='sound' else 12
            elif choice=='reach':t['range']+=1.2
            elif choice=='speed':t['cooldown']*=.65
            elif choice=='hold':t['hold']+=3 if k=='foam' else 2 if k=='sprinkler' else 1.5
            elif choice=='armor':t['hp']+=180;t['maxhp']+=180
            elif choice=='fast':t['ready']=self.clock;t['hp']+=70;t['maxhp']+=70;self.path_revision+=1
            elif choice=='duration':t['expires']=max(t['expires'],self.clock)+25;t['hold']+=1
            t['options']=self.upgrades(t);self.event('upgrade',t['x']+.5,t['y']+.5);return {}
        raise ValueError('Unbekannte Aktion.')
    def spend(self,cost):
        if self.money<cost:raise ValueError('Die gemeinsame Kasse reicht dafür nicht.')
        self.money-=cost
    def threat_map(self,underground):
        towers=[t for t in self.towers if t['hp']>0 and t['ready']<=self.clock and (not t['expires'] or t['expires']>self.clock) and CATALOG[t['kind']]['layer']==('underground' if underground else 'surface')]
        key=tuple((t['id'],t['level'],t['range'],t['damage']) for t in towers)
        cached=self._risk_cache.get(underground)
        if cached and cached[0]==key:return cached[1]
        heat={}
        for t in towers:
            r=t['range'];strength=min(4,.5+t['damage']/25)
            for x in range(max(0,int(t['x']-r)),min(24,int(t['x']+r)+2)):
                for y in range(max(0,int(t['y']-r)),min(16,int(t['y']+r)+2)):
                    d=math.hypot(x-t['x'],y-t['y'])
                    if d<=r:heat[x,y]=heat.get((x,y),0)+strength*(1-d/(r+.5))
        self._risk_cache[underground]=(key,heat);return heat
    def plan_attack(self,kinds):
        edges={name:[p for p in sorted(self.network) if p[axis]==value] for name,axis,value in [('Nord',1,0),('Süd',1,15),('West',0,0),('Ost',0,23)]}
        approaches={'Nord':(12,6),'Süd':(12,10),'West':(9,8),'Ost':(15,8)};opposite={'Nord':'Süd','Süd':'Nord','West':'Ost','Ost':'West'}
        choices=['patrol'] if self.wave==1 and not self.finale else ['split','probe'] if self.wave==2 and not self.finale else ['pincer','feint','breach','encircle']
        previous=self.attack_plan.get('id');choices=[c for c in choices if c!=previous] or choices;pattern=random.choice(choices)
        names={'patrol':('Wühlpatrouille','Einzelne Rekruten aus wechselnden Richtungen.'),'split':('Geteilte Kolonne','Mehrere kleine Gruppen kommen aus verschiedenen Richtungen.'),'probe':('Spähtrupps','Späher prüfen mehrere Zugänge zum Garten.'),'pincer':('Zangenangriff','Zwei Flanken greifen in abgestimmten Gruppen an.'),'feint':('Ablenkungsmanöver','Ein Spähtrupp bindet die Abwehr, der Haupttrupp kommt versetzt.'),'breach':('Tunnel-Durchbruch','Spezialisten öffnen den Weg für die folgende Kolonne.'),'encircle':('Rundum-Offensive','Mehrere Seiten greifen fast gleichzeitig an.')}
        heat=self.threat_map(True);sides=list(edges);risk={side:sum(heat.get((p[0]+dx,p[1]+dy),0) for dx in range(-2,3) for dy in range(-2,3)) for side,p in approaches.items()}
        primary=random.choices(sides,weights=[1/(1+risk[k]*.35) for k in sides])[0];secondary=opposite[primary];decoy=max(sides,key=lambda k:risk[k]);order=random.sample(sides,len(sides));bags={};used=set();queue=[]
        self.attack_plan=dict(id=pattern,name=names[pattern][0],hint=names[pattern][1]);spacing=[2,1.5,1.15,.95,.8][min(4,self.wave-1)];group=max(2,len(self.players));bait=max(1,len(kinds)//4)
        branches=[p for p in sorted(self.network) if 2<=p[0]<=21 and 2<=p[1]<=13 and p not in APPROACHES]
        for i,kind in enumerate(kinds):
            role='raider';offset=i*spacing;squad=i//group
            if pattern in ('patrol','split','probe'):side=order[i%4];role='scout' if pattern=='probe' else 'raider'
            elif pattern=='pincer':side=primary if i%2==0 else secondary;role='flanker';offset=squad*group*spacing+(i%group)*.24
            elif pattern=='feint':
                side=decoy if i<bait else primary if (i-bait)%3 else secondary;role='decoy' if i<bait else 'flanker';offset=i*.55 if i<bait else 4+(i-bait)*spacing
                if i<bait and kind!='party':kind='scout'
            elif pattern=='breach':
                side=primary if i%4!=3 else secondary;role='breacher' if i%group==0 else 'raider';offset=squad*(group*spacing+1)+(0 if i%group==0 else 1.8+(i%group-1)*.35)
                if role=='breacher' and kind!='party':kind='specialist'
            else:side=order[i%4];role='flanker';offset=(i//4)*(4*spacing+1.5)+(i%4)*.12
            if not bags.get(side):
                fresh=[p for p in edges[side] if list(p) not in self.spawn_history[-16:]];bags[side]=random.sample(fresh or edges[side],len(fresh or edges[side]))
            candidates=[p for p in bags[side] if p not in used];point=random.choice(candidates or bags[side]);bags[side].remove(point);used.add(point);self.spawn_history.append(list(point));self.spawn_history=self.spawn_history[-32:]
            approach=approaches[side]
            if self.wave>=3 and role=='flanker' and random.random()<.35:approach=random.choice(sorted(APPROACHES-{approach}))
            waypoint=None
            if self.wave>=3 and role=='flanker' and random.random()<.6:
                direct=math.dist(point,approach);via=[p for p in branches if math.dist(p,point)>3 and math.dist(p,approach)>3 and math.dist(point,p)+math.dist(p,approach)<=direct*1.45+2]
                if via:waypoint=random.choice(via)
            queue.append(dict(at=self.clock+6+max(0,offset+(0 if i==0 else random.uniform(0,.15 if self.wave==1 else .35))),x=point[0]+.5,y=point[1]+.5,side=side,kind=kind,variant=self.specials[0]['id'] if kind=='party' else None,role=role,squad=squad,approach=list(approach),waypoint=list(waypoint) if waypoint else None,route_seed=random.randrange(1,10**9)))
        return sorted(queue,key=lambda q:q['at'])
    def begin_wave(self):
        self.finale=self.wave>=self.total_waves
        if not self.finale:self.wave+=1
        self.phase='wave';self.queue=[];self.stolen_wave=0;self.specials=[]
        returning=self.pending;self.pending=0
        if returning:
            candidates=[v for v in VARIANTS if v['id']!=self.last_variant];variant=random.choice(candidates);self.last_variant=variant['id'];self.specials=[variant]
        total=0 if self.finale else [2,3,4,5,6][min(4,self.wave-1)]*len(self.players)
        kinds=['column' if self.wave==1 else 'scout' if i%4==0 else 'specialist' if self.wave>=3 and i%4==2 else 'officer' if self.wave>=5 and i%7==0 else 'column' for i in range(total)]+['party']*returning
        # Mix returning party moles into the regular wave; the finale contains only returners.
        random.shuffle(kinds)
        self.queue=self.plan_attack(kinds)
        self.log=('Nachspiel: die letzten Flaschendiebe kehren zurück!' if self.finale else 'General Quietsch: „Wühlkolonne, marsch!“ Angriff in sechs Sekunden.')
        if self.wave==1 and not self.finale:self.log='Rekrutenwelle: wenige langsame Wühler. Vibrationsgerät und oberirdische Fallen kombinieren. Sechs Sekunden Vorwarnzeit.'
        if returning:self.log+=' '+str(returning)+' betrunkene Rückkehrer: '+self.specials[0]['name']+'. Schlagfalle freigeschaltet!'
        if self.wave>=2:self.log+=' Manöver: '+self.attack_plan['name']+'. '+self.attack_plan['hint']
        self.event('warning')
    def blocked(self):
        return {cell(c['x'],c['y']) for c in self.collapsed}|{(t['x'],t['y']) for t in self.towers if t['kind']=='wall' and t['ready']<=self.clock and t['hp']>0}
    def route(self,start,underground=True,ignore=False,salt=0,destination=None,role='raider'):
        goals=({tuple(destination)} if destination else APPROACHES) if underground else {(12,8)};corner_blocked=self.blocked();blocked=set() if ignore else corner_blocked;heat=self.threat_map(underground) if self.wave>=2 else {};allowed=self.network if underground else {(x,y) for x in range(24) for y in range(16)};goal=None
        frontier=[(0,start)];cost={start:0};prev={}
        while frontier:
            score,current=heapq.heappop(frontier)
            if current in goals:goal=current;break
            if score>cost[current]:continue
            x,y=current
            for q in ((x+1,y),(x-1,y),(x,y+1),(x,y-1),(x+1,y+1),(x+1,y-1),(x-1,y+1),(x-1,y-1)):
                if q not in allowed or (underground and q in blocked):continue
                diagonal=q[0]!=x and q[1]!=y
                if diagonal and underground and ((x,q[1]) in corner_blocked or (q[0],y) in corner_blocked):continue
                terrain=biome_at(q[0]+.5,q[1]+.5)
                noise=(((q[0]*73856093)^(q[1]*19349663)^(salt*83492791))&1023)/1024
                sensitivity=.1 if role=='decoy' else .35 if role=='breacher' else .7
                weight=(math.sqrt(2) if diagonal else 1)/terrain['speed']+noise*(.15 if self.wave==1 else .85)+heat.get(q,0)*sensitivity
                value=score+weight
                if value<cost.get(q,1e9):cost[q]=value;prev[q]=current;heapq.heappush(frontier,(value,q))
        if goal is None:return []
        path=[goal]
        while path[-1]!=start:path.append(prev[path[-1]])
        return list(reversed(path))
    def emerge(self,e,forced=False):
        e['layer']='surface';e['can_steal_at']=self.clock+(2 if self.wave==1 else 1.2);e['switch_at']=self.clock+(8 if self.wave==1 else 5 if forced else random.uniform(5.5,8));e['path']=[];e['waypoint']=None;self.event('emerge',e['x'],e['y'])
        if e['hills']<2:
            b=biome_at(e['x'],e['y'])
            if self.make_hill(e['x'],e['y'],b['damage'],b['name']):e['hills']+=1
    def spawn(self,q):
        self.serial+=1;hp=(26 if self.wave==1 and q['kind']!='party' else {'scout':24,'column':36,'specialist':50,'officer':85,'party':65}[q['kind']]+self.wave*2)
        if q.get('variant')=='officer':hp*=1.6
        e=dict(id=self.serial,x=q['x'],y=q['y'],lane=min(len(self.players)-1,int(q['y']*len(self.players)/16)),kind=q['kind'],variant=q.get('variant'),sober=False,hp=hp,maxhp=hp,layer='underground',switch_at=self.clock+(3 if self.wave==1 else random.uniform(4.5,7)),stun=0,slow=0,reverse=0,hills=0,path=[],revision=-1,flash=0,credit=0,angle=0,travel=0,next_move=0)
        e.update(role=q.get('role','raider'),squad=q.get('squad',0),approach=q.get('approach'),waypoint=q.get('waypoint'),route_seed=q.get('route_seed',e['id']),replan_at=self.clock+3)
        self.enemies.append(e);self.event('party' if e['kind']=='party' else 'spawn',e['x'],e['y'])
    def tick(self,dt):
        if self.paused:return
        if self.phase not in ('break','wave'):return
        if self.phase!='wave':return
        self.revision+=1;self.clock+=dt
        old=len(self.towers);oldc=len(self.collapsed)
        for t in self.towers:
            if t['hp']<=0:self.event('destroyed',t['x']+.5,t['y']+.5,weapon=t['kind'])
        self.towers=[t for t in self.towers if t['hp']>0 and (not t['expires'] or t['expires']>self.clock)]
        self.collapsed=[c for c in self.collapsed if c['until']>self.clock]
        if old!=len(self.towers) or oldc!=len(self.collapsed):self.path_revision+=1
        if self.phase!='wave':return
        for q in self.queue[:]:
            if q['at']<=self.clock:self.queue.remove(q);self.spawn(q)
        if not self.enemies:
            for p in self.players:
                if p['shovel_until']>self.clock-dt:p['shovel_until']+=dt;p['shovel_next']+=dt
        for t in self.towers:
            if t['kind']=='wall':
                if self.clock-dt<t['ready']<=self.clock:self.path_revision+=1
                continue
            if t['ready']>self.clock or t['cool']>self.clock:continue
            kind=t['kind'];c=CATALOG[kind]
            targets=[e for e in self.enemies if e['hp']>0 and math.hypot(e['x']-t['x']-.5,e['y']-t['y']-.5)<=t['range'] and ((kind=='bell' and e['kind']=='party') or (c['layer']==e['layer']))]
            if not targets:continue
            target=min(targets,key=lambda e:math.hypot(e['x']-12.5,e['y']-8.5));t['cool']=self.clock+t['cooldown'];t['fired_at']=self.clock
            self.event('fire',t['x']+.5,t['y']+.5,weapon=kind,tx=target['x'],ty=target['y'],radius=t['range'])
            if kind=='sprinkler':
                for e in targets:e['slow']=self.clock+1.6+t['hold']
            elif kind=='hair':
                if random.random()<.72:target['reverse']=self.clock+1.6+t['hold'];self.event('repel',target['x'],target['y'])
            elif kind=='foam':
                for e in targets:self.emerge(e,True);e['switch_at']=self.clock+5+t['hold']
                self.event('foam',t['x']+.5,t['y']+.5)
            else:
                if random.random()<(0.82 if kind=='sound' else .96):
                    target['hp']-=t['damage'];target['credit']=t['lane'];target['flash']=self.clock+.15
                    if kind=='net':target['stun']=max(target['stun'],self.clock+2+t['hold'])
                    if kind=='bell' and not target['sober']:target['sober']=True;target['stun']=self.clock+2;self.event('bell',target['x'],target['y'])
                    self.event('hit',target['x'],target['y'],damage=t['damage'],weapon=kind)
                else:self.event('miss',target['x'],target['y'],weapon=kind)
        for e in self.enemies[:]:
            if e['hp']<=0:
                self.enemies.remove(e);self.money+=10 if e['kind']=='party' else 8;self.players[e['credit']]['kills']+=1;self.event('repelled',e['x'],e['y']);continue
            if e['stun']>self.clock:continue
            special=e['variant'] if not e['sober'] else None
            if e['layer']=='underground' and (on_terrace(e['x'],e['y']) or (cell(e['x'],e['y']) in APPROACHES and math.hypot((int(e['x'])+.5)-e['x'],(int(e['y'])+.5)-e['y'])<.15)):
                self.emerge(e,True);continue
            if self.clock>=e['switch_at']:
                if e['layer']=='underground':self.emerge(e)
                else:
                    # Re-enter only on a real tunnel node.
                    if not on_terrace(e['x'],e['y']) and cell(e['x'],e['y']) in self.network:e['layer']='underground';e['path']=[];e['switch_at']=self.clock+(2.5 if special=='dancer' else random.uniform(5,8));self.event('burrow',e['x'],e['y'])
                    else:e['switch_at']=self.clock+1
            if e['layer']=='surface' and self.clock>=e.get('can_steal_at',0) and math.hypot(e['x']-12.5,e['y']-8.5)<.45:
                self.enemies.remove(e);self.bottles=max(0,self.bottles-1);self.make_hill(e['x']-math.cos(e['angle'])*3,e['y']-math.sin(e['angle'])*3,2,'Terrassenrand');self.stolen_wave+=1
                if not self.finale:self.pending+=1
                self.log='Bier geklaut! Noch '+str(self.bottles)+' Flaschen.'+(' Nächste Welle: '+str(self.pending)+' Rückkehrer.' if not self.finale else '')
                self.event('steal',e['x'],e['y']);continue
            if e['reverse']>self.clock:
                e['x']=max(.5,min(23.5,e['x']-math.cos(e['angle'])*dt*.8));e['y']=max(.5,min(15.5,e['y']-math.sin(e['angle'])*dt*.8));e['path']=[];continue
            underground=e['layer']=='underground'
            if underground and e.get('waypoint') and math.hypot(e['x']-e['waypoint'][0]-.5,e['y']-e['waypoint'][1]-.5)<1e-8:e['waypoint']=None;e['path']=[]
            centered=abs(e['x']-int(e['x'])-.5)<1e-8 and abs(e['y']-int(e['y'])-.5)<1e-8
            if self.wave>=3 and centered and self.clock>=e.get('replan_at',0):e['path']=[]
            if e['revision']!=self.path_revision or not e['path']:
                # Keep the forward waypoint when a map change triggers replanning
                # between nodes; flooring the position would send us backwards.
                start=tuple(e['path'][0]) if e['path'] and not centered else cell(e['x'],e['y'])
                if underground and start not in self.network:
                    start=min(self.network,key=lambda q:math.hypot(q[0]+.5-e['x'],q[1]+.5-e['y']))
                destination=e.get('waypoint') or e.get('approach');seed=e.get('route_seed',e['id']);role=e.get('role','raider')
                e['path']=self.route(start,underground,ignore=underground and role=='breacher',salt=seed,destination=destination,role=role);e['revision']=self.path_revision;e['replan_at']=self.clock+random.uniform(3,5)
                if not e['path'] and underground:
                    e['waypoint']=None;e['path']=self.route(start,True,salt=seed,role=role)
                    if not e['path']:e['path']=self.route(start,True,ignore=True,salt=seed,role=role)
                if e['path'] and math.hypot(e['path'][0][0]+.5-e['x'],e['path'][0][1]+.5-e['y'])<1e-8:e['path'].pop(0)
            if not e['path']:continue
            tx,ty=e['path'][0];px,py=tx+.5,ty+.5
            if underground and (tx,ty) in self.blocked():
                wall=next((t for t in self.towers if t['kind']=='wall' and (t['x'],t['y'])==(tx,ty) and t['ready']<=self.clock),None)
                if wall:
                    damage=dt*(35 if e['kind']=='specialist' or special=='officer' else 14);wall['hp']-=damage;wall['damaged_at']=self.clock;wall['dig_accum']+=damage
                    if self.clock-wall['dig_event']>.35:
                        wall['dig_event']=self.clock;self.event('infrastructure',wall['x']+.5,wall['y']+.5,damage=round(wall['dig_accum'],1),attacker=e['id']);wall['dig_accum']=0
                continue
            distance=math.hypot(px-e['x'],py-e['y'])
            if distance<1e-8:e['x'],e['y']=px,py;e['path'].pop(0);continue
            speed={'scout':1.5,'column':1.1,'specialist':1,'officer':.85,'party':1.25}[e['kind']]*biome_at(e['x'],e['y'])['speed']
            if e['slow']>self.clock:speed*=.4
            if special=='sprinter' and int(self.clock)%5<2:speed*=2
            if special=='zigzag':speed*=1.25
            speed*=([.65,.8,.95,1,1.08][max(0,min(4,self.wave-1))])
            before=cell(e['x'],e['y'])
            step=min(distance,dt*speed);dx,dy=(px-e['x'])/distance,(py-e['y'])/distance;e['angle']=math.atan2(dy,dx);e['x']+=dx*step;e['y']+=dy*step;e['travel']+=step
            if step==distance:e['x'],e['y']=px,py;e['path'].pop(0)
            after=cell(e['x'],e['y'])
            if underground and before!=after and before in self.network and after in self.network and max(abs(before[0]-after[0]),abs(before[1]-after[1]))==1:
                a,b=sorted([before,after]);self.dug_edges.add((a[0],a[1],b[0],b[1]))
            if special=='zigzag' and not underground and self.clock>=e['next_move']:
                e['x']=max(.5,min(23.5,e['x']+random.uniform(-.35,.35)));e['y']=max(.5,min(15.5,e['y']+random.uniform(-.35,.35)));e['next_move']=self.clock+1.2
            e['lane']=min(len(self.players)-1,max(0,int(e['y']*len(self.players)/16)))
        if self.bottles<=0:self.phase='lost';self.log='Der Bierkasten ist leer. General Quietsch triumphiert!';self.event('lost')
        elif self.health<=0:self.phase='lost';self.log='Der Garten ist komplett umgegraben. Die Maulwurfarmee gewinnt!';self.event('lost')
        elif not self.queue and not self.enemies:
            if self.finale or (self.wave==self.total_waves and self.pending==0):self.phase='won';self.log='Garten und Bier gerettet! FREYSE gewinnt den goldenen Gartenzwerg.';self.event('won')
            else:
                self.phase='break';self.money+=40*len(self.players);self.log='Welle gehalten! Hügel reparieren, nachrüsten, dann weitermachen.'
                if self.pending:self.log+=' '+str(self.pending)+' gestohlene Flaschen bringen nächste Welle betrunkene Rückkehrer.'
                if self.wave==self.total_waves:self.log+=' Letztes Nachspiel: die Rückkehrer der letzten Welle.'
                self.event('clear')


game=Game()
store=None
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def reply(self,status,data,ctype='application/json'):
        body=json.dumps(data).encode() if ctype=='application/json' else data
        self.send_response(status);self.send_header('Content-Type',ctype);self.send_header('Content-Length',str(len(body)));self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(body)
    def do_GET(self):
        if self.path.split('?')[0]=='/api/time':
            self.reply(200,dict(server_ms=time.monotonic()*1000))
        elif self.path.split('?')[0]=='/api/state':
            with game.lock:
                state=game.public()
                if store:state['save_status']=store.status()
                self.reply(200,state)
        elif self.path.split('?')[0] in ('/','/master','/index.html','/master.js','/master.css','/player-ui.js','/player-ui.css','/audio-sync.js','/audio-sync-ui.js','/audio/lobby.wav','/audio/building.wav','/audio/battle-low.wav','/audio/battle-medium.wav','/audio/battle-high.wav','/app.js','/audio.js','/world3d.js','/style.css','/vendor/three.module.min.js','/vendor/three.core.min.js'):
            route=self.path.split('?')[0];path=ROOT/('index.html' if route in ('/','/master') else route[1:]);ctype={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.wav':'audio/wav'}[path.suffix];self.reply(200,path.read_bytes(),ctype)
        else:self.reply(404,{'error':'Nicht gefunden'})
    def do_POST(self):
        if self.path!='/api/action':self.reply(404,{});return
        try:
            size=int(self.headers.get('Content-Length','0'))
            if size<1 or size>4096:raise ValueError('Anfrage zu groß.')
            d=json.loads(self.rfile.read(size))
            if not isinstance(d,dict):raise ValueError('Eine Aktion muss ein Objekt sein.')
            with game.lock:
                result=game.command(d);game.revision+=1
                if store:result['save_ok']=store.save(game)
                result['state']=game.public()
                if store:result['state']['save_status']=store.status()
            self.reply(200,result)
        except (ValueError,TypeError,KeyError) as e:self.reply(400,{'error':str(e)})
def main():
    global game,store
    # Windows code pages cannot encode the emoji when output is redirected.
    for stream in (sys.stdout,sys.stderr):
        if hasattr(stream,'reconfigure'):stream.reconfigure(errors='replace')
    parser=argparse.ArgumentParser();parser.add_argument('--port',type=int,default=8883);parser.add_argument('--save-file',type=Path,default=Path(__file__).parent/'data'/'game-state.json');args=parser.parse_args()
    store=GameStore(args.save_file)
    try:
        restored=store.load(Game)
        if restored:game=restored;print('Spielstand geladen · pausiert. Der Gastgeber kann fortsetzen.',flush=True)
    except ValueError as error:parser.exit(1,str(error)+'\n')
    server=ThreadingHTTPServer(('0.0.0.0',args.port),Handler);stop=threading.Event()
    def shutdown(signum,frame):
        stop.set();threading.Thread(target=server.shutdown,daemon=True).start()
    signal.signal(signal.SIGINT,shutdown);signal.signal(signal.SIGTERM,shutdown)
    def loop():
        last_save=time.monotonic()
        while not stop.wait(.05):
            with game.lock:
                game.tick(.05)
                if time.monotonic()-last_save>=2:store.save(game);last_save=time.monotonic()
    worker=threading.Thread(target=loop,daemon=True);worker.start()
    print('\n🌻 FREYSE Gartenwache · http://127.0.0.1:%s'%args.port,flush=True)
    try:
        s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM);s.connect(('192.0.2.1',80));ip=s.getsockname()[0];s.close();print('Im Heimnetz: http://%s:%s\nBeenden und speichern: Ctrl+C'%(ip,args.port),flush=True)
    except OSError:print('LAN: http://<Netzwerkadresse dieses Macs>:%s'%args.port,flush=True)
    try:server.serve_forever()
    finally:
        stop.set();worker.join(timeout=3)
        with game.lock:ok=store.save(game)
        server.server_close();print('Spielstand gespeichert.' if ok else 'ACHTUNG: Speichern fehlgeschlagen.',flush=True)
if __name__=='__main__':main()
