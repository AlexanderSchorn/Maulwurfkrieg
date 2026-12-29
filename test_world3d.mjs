/* Geometry / projection / animation contracts. No browser, GPU, network or screenshot. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import * as THREE from './public/vendor/three.module.min.js';
import {GardenScene,GardenWorld,groundHeight,defaultViewSettings} from './public/world3d.js';
assert.equal(defaultViewSettings().mode,'2d');const tvDefault=defaultViewSettings(true);assert.equal(tvDefault.mode,'3d');assert.equal(tvDefault.zoom,1+2*.08);assert.equal(tvDefault.azimuth,.25-Math.PI/12);
const cwd=fileURLToPath(new URL('.',import.meta.url));
const python=`import json
from server import Game
g=Game();a=g.command(dict(action='join',name='Anna'));b=g.command(dict(action='join',name='Ben'));g.command(dict(action='start',token=a['token']));g.command(dict(action='invest',token=a['token'],amount=50));g.pending=1;g.begin_wave()
for i,kind in enumerate(g.public()['catalog']):g.command(dict(action='build',token=a['token'],kind=kind,x=i,y=8))
g.spawn(dict(x=1.5,y=6.5,kind='column',variant=None));g.spawn(dict(x=3.5,y=6.5,kind='party',variant='dancer'));g.emerge(g.enemies[-1]);g.towers[2]['hp']=50;g.bottles=17
g.collapsed.append(dict(x=4,y=2,until=20));g.dug_edges.add((0,2,1,2));g.dug_edges.add((1,2,2,2))
for i,kind in enumerate(g.public()['catalog']):
 if kind!='wall':g.event('fire',i+.5,8.5,weapon=kind,tx=3.5,ty=6.5,radius=3)
for kind in ['hit','miss','emerge','collapse','destroyed','infrastructure','repair','repelled','bell','party','steal']:g.event(kind,2.5,5.5,damage=13)
print(json.dumps(g.public()))`;
// Exercise sprite/label creation too, with an inert canvas (not a browser or pixel renderer).
const ctx=new Proxy({},{get:()=>()=>{},set:()=>true});globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const state=JSON.parse(execFileSync('python3',['-B','-c',python],{cwd,encoding:'utf8'}));
const world=Object.create(GardenWorld.prototype);Object.assign(world,{board:new GardenScene(),camera:new THREE.PerspectiveCamera(42,1100/730,.1,180),width:1100,height:730,azimuth:.57,cameraRevision:0,raycaster:new THREE.Raycaster(),plane:new THREE.Plane(new THREE.Vector3(0,1,0),-.1)});world.updateCamera();
// Round-trip every cell with the scene empty, for three fixed bird's-eye orientations.
for(const azimuth of [.57,.57-Math.PI/12,.57+Math.PI/12]){
  world.azimuth=azimuth;world.updateCamera();
  for(let x=0;x<24;x++)for(let y=0;y<16;y++){
    const point=world.projectPoint(x+.5,y+.5);assert(point.x>=0&&point.x<=world.width);assert(point.y>=0&&point.y<=world.height);assert.deepEqual(world.pickPoint(point.x,point.y),{x,y});
  }
  const elevation=Math.atan2(world.camera.position.y,Math.hypot(world.camera.position.x,world.camera.position.z));assert(elevation>55*Math.PI/180,'Camera must stay above a 55° bird\'s-eye angle');
}
for(const [width,height]of [[948,526],[454,499],[1600,800]]){
 world.width=width;world.height=height;world.azimuth=.25;world.updateCamera();
 const corners=[[.5,.5],[23.5,.5],[.5,15.5],[23.5,15.5]].map(([x,y])=>world.projectPoint(x,y));
 assert(corners.every(p=>p.x>0&&p.x<width&&p.y>0&&p.y<height),'All garden corners fit after resize');
 const fill=Math.max((Math.max(...corners.map(p=>p.x))-Math.min(...corners.map(p=>p.x)))/width,(Math.max(...corners.map(p=>p.y))-Math.min(...corners.map(p=>p.y)))/height);assert(fill>.7,'Camera must use the available field');
}
world.width=1100;world.height=730;world.updateCamera();
assert(world.camera.isPerspectiveCamera);
const now=performance.now(),seen=new Map(state.events.map(e=>[e.id,now])),view={meId:state.players[0].id,hover:{x:1,y:8},radialTowerId:state.towers[0].id,selected:null,mode:'build',kind:'wall',wallStart:{x:1,y:1},wallEnd:{x:5,y:1},eventSeen:seen,tunnelView:true};
world.board.update(state,view,world.camera,now/1000);
world.board.scene.updateMatrixWorld(true);assert(groundHeight(4.5,3.5,state)>groundHeight(1.5,1.5,state));for(const [x,y] of [[4,3],[17,3],[4,12],[19,12],[1,1],[12,8]]){const p=world.projectPoint(x+.5,y+.5,.01);assert.deepEqual(world.pickPoint(p.x,p.y),{x,y});}
assert.equal(world.board.towerModels.size,8);assert.equal(world.board.moleModels.size,2);assert.equal(world.board.hillModels.size,state.hills.length);assert.equal(world.board.collapseModels.size,1);assert.equal(world.board.trailBodies.count,2);assert(!world.board.tunnels,'No full grid should be drawn');assert(world.board.effectModels.size>10);
const clamp=state.towers.find(t=>t.kind==='net'),clampModel=world.board.towerModels.get(clamp.id),openAngle=clampModel.jaws[0].rotation.z;assert.equal(clampModel.jaws.length,2);
clamp.fired_at=state.clock;world.board.update(state,view,world.camera,now/1000);assert.notEqual(clampModel.jaws[0].rotation.z,openAngle,'Zangenfalle must snap on firing');assert.equal(clampModel.jaws[0].rotation.z,-clampModel.jaws[1].rotation.z);
const diggerEffect=[...world.board.effectModels.values()].find(e=>e.event.kind==='collapse');assert(diggerEffect.parts.some(p=>p.userData.excavator),'Tunnel collapse must show the digger prop');
assert.equal(world.board.moleModels.get(state.enemies[0].id).below.visible,true);assert.equal(world.board.moleModels.get(state.enemies[1].id).above.visible,true);
const matrix=new THREE.Matrix4();world.board.bottleBody.getMatrixAt(17,matrix);assert.equal(matrix.elements[0],0);world.board.bottleBody.getMatrixAt(16,matrix);assert(matrix.elements[0]>.1);
let meshes=0,vertices=0;
world.board.scene.updateMatrixWorld(true);world.board.scene.traverse(object=>{
  if(!object.isMesh)return;meshes++;const attr=object.geometry.getAttribute('position');vertices+=attr.count;for(const v of attr.array)assert(Number.isFinite(v));for(const v of object.matrixWorld.elements)assert(Number.isFinite(v));
});
assert(meshes>100);assert(vertices>50000);assert(world.board.staticGroup.children.length<80,'Static geometry should be batched by material');
// Ray picking over the actual visible resonator must find its own tile.
const heights={sound:.76,hair:.23,wall:.44,gnome:.6,sprinkler:.64,net:.5,foam:.4,bell:.53};
for(const tower of state.towers){const projected=world.projectPoint(tower.x+.5,tower.y+.5,heights[tower.kind]);assert.deepEqual(world.pickPoint(projected.x,projected.y),{x:tower.x,y:tower.y},'Visible '+tower.kind+' must pick its own field');}
const surface=state.enemies.find(e=>e.layer==='surface'),aim=world.projectPoint(surface.x,surface.y,.35);assert.equal(world.pickEnemy(aim.x,aim.y),surface.id);const buried=state.enemies.find(e=>e.layer==='underground'),hiddenAim=world.projectPoint(buried.x,buried.y,.35);assert.equal(world.pickEnemy(hiddenAim.x,hiddenAim.y),null);const tank=world.projectPoint(25.3,12.5,.65);assert.equal(world.pickService(tank.x,tank.y),'beer');state.towers[0].level=2;world.board.update(state,view,world.camera,(now+100)/1000);assert(world.board.towerModels.get(state.towers[0].id).upgrades.children.length>0);
world.board.update(state,{...view,tunnelView:false},world.camera,(now+1400)/1000);assert.equal(world.board.trailBodies.visible,false);assert.equal(world.board.effectModels.size,0);
state.bottles=0;state.phase='lost';world.board.update(state,view,world.camera,(now+1500)/1000);world.board.bottleBody.getMatrixAt(0,matrix);assert.equal(matrix.elements[0],0);
state.towers=[];state.enemies=[];state.hills=[];state.collapsed=[];state.events=[];state.clock=0;state.phase='lobby';world.board.update(state,{...view,radialTowerId:null},world.camera,(now+1600)/1000);assert.equal(world.board.towerModels.size,0);assert.equal(world.board.moleModels.size,0);assert.equal(world.board.hillModels.size,0);
// A failed renderer must explicitly switch to 2D instead of claiming an active 3D frame.
const ui=new Map();globalThis.document.querySelector=selector=>{if(!ui.has(selector))ui.set(selector,{hidden:false,disabled:false,textContent:'',value:''});return ui.get(selector);};globalThis.document.getElementById=id=>globalThis.document.querySelector('#'+id);
world.canvas={hidden:false,getBoundingClientRect:()=>({width:world.width,height:world.height})};world.renderer={render(){throw new Error('synthetic GPU failure');},setSize(){}};world.disabled=false;world.hasRendered=false;
const warn=console.warn;console.warn=()=>{};try{world.draw(state,{...view,radialTowerId:null});}finally{console.warn=warn;}
assert.equal(world.disabled,true);assert.equal(world.hasRendered,false);assert.match(ui.get('#graphics-warning').textContent,/synthetic GPU failure/);assert.equal(ui.get('#graphics-warning').hidden,false);
console.log(`3D geometry contracts passed: ${meshes} meshes / ${vertices} position vertices, batched garden, 1,152 projection round-trips, tower picking, two enemy layers, bottle slots, effects and reset. No WebGL/GPU visual test.`);
