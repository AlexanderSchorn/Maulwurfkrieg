/* FREYSE: original low-poly scene, models and animation. Three.js is vendored locally. */
import * as THREE from './vendor/three.module.min.js';

const PALETTE={grass:'#a8bf79',grassLight:'#b6cc88',grassDark:'#8da961',earth:'#886b48',earthLight:'#ae895b',earthDark:'#644e36',wood:'#aa8452',woodLight:'#cfaa6a',woodDark:'#715637',leaf:'#62854d',leafLight:'#87a65b',leafDark:'#486b3e',rose:'#d58a99',roseLight:'#edb6b5',violet:'#ac8abd',yellow:'#ecd18a',cream:'#f3e4be',stone:'#c7c2ae',stoneDark:'#9b9b8a',metal:'#74867c',darkMetal:'#3c5a4d',blue:'#7398a1',skin:'#d9b39c',fur:'#8a7560',furParty:'#9b82a7',helmet:'#536d46',gold:'#d2ab52',glass:'#45643d',white:'#fff5d5',black:'#2b382d',water:'#99d7df',red:'#ba7358'};
const COLOR_PLAYERS=['#e9bc72','#9bc4c9','#ccadd0','#bfc979','#e6a592','#97bba2','#b9b3dc','#d6c295'];
const wx=x=>x-12,wz=y=>y-8;
export function groundHeight(x,y,state){
  if(x>=10&&x<15&&y>=7&&y<10)return .29;
  const id=state?.biomes.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)?.id;
  return {veg:.34,rose:.28,flower:.19,orchard:.18}[id]||.05;
}
const shapes={box:new THREE.BoxGeometry(1,1,1),sphere:new THREE.SphereGeometry(1,10,7),cone:new THREE.ConeGeometry(1,1,10),cylinder:new THREE.CylinderGeometry(1,1,1,12),dome:new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2),torus:new THREE.TorusGeometry(1,.055,5,48),roof:new THREE.ConeGeometry(1,1,4),plane:new THREE.PlaneGeometry(1,1)};
const materials=new Map(),textTextures=new Map();
function material(name,extra={}){
  const key=name+JSON.stringify(extra);if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color:PALETTE[name]||name,roughness:.74,metalness:['metal','gold','darkMetal'].includes(name)?.18:0,...extra}));return materials.get(key);
}
function mesh(shape,color,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,parent=null){
  const m=new THREE.Mesh(shapes[shape],typeof color==='string'?material(color):color);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;if(parent)parent.add(m);return m;
}
class Batch{
  constructor(){this.parts=new Map();}
  add(shape,color,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
    const m=mesh(shape,color,x,y,z,sx,sy,sz,rx,ry,rz);m.updateMatrix();let g=shapes[shape].clone();if(g.index){const old=g;g=g.toNonIndexed();old.dispose();}g.applyMatrix4(m.matrix);const key=m.material;if(!this.parts.has(key))this.parts.set(key,[]);this.parts.get(key).push(g);
  }
  flush(parent){
    for(const [mat,parts] of this.parts){
      const length=parts.reduce((sum,g)=>sum+g.attributes.position.array.length,0),pos=new Float32Array(length),normal=new Float32Array(length);let offset=0;
      for(const g of parts){pos.set(g.attributes.position.array,offset);normal.set(g.attributes.normal.array,offset);offset+=g.attributes.position.array.length;g.dispose();}
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(pos,3));geometry.setAttribute('normal',new THREE.BufferAttribute(normal,3));geometry.computeBoundingSphere();const m=new THREE.Mesh(geometry,mat);m.castShadow=true;m.receiveShadow=true;parent.add(m);
    }
    this.parts.clear();
  }
}
function textureFor(text,color='#fff3cf',background=null){
  const key=[text,color,background].join('|');if(textTextures.has(key))return textTextures.get(key);
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=768;c.height=128;const ctx=c.getContext('2d');ctx.clearRect(0,0,768,128);
  if(background){ctx.fillStyle=background;ctx.beginPath();ctx.roundRect(4,5,760,118,20);ctx.fill();}
  ctx.fillStyle=color;ctx.font='bold 48px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,65,724);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;textureFor.last=texture;textTextures.set(key,texture);return texture;
}
function label(text,x,y,z,width=2.4,color='#fff3cf',background='#294d3ddd'){
  const texture=textureFor(text,color,background);if(!texture)return new THREE.Group();
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(width,width/6,1);sprite.renderOrder=10;return sprite;
}
function healthBar(){
  const group=new THREE.Group(),back=new THREE.Mesh(shapes.plane,new THREE.MeshBasicMaterial({color:0x4d4536,depthTest:false})),front=new THREE.Mesh(shapes.plane,new THREE.MeshBasicMaterial({color:0xe9c571,depthTest:false}));
  back.scale.set(.88,.12,1);front.scale.set(.8,.065,1);front.position.z=.01;group.add(back,front);group.userData.front=front;group.renderOrder=12;return group;
}
function setHealth(bar,hp,maxhp,camera){const ratio=Math.max(0,hp/maxhp);bar.visible=ratio<.999;if(bar.parent){const q=bar.parent.getWorldQuaternion(new THREE.Quaternion()).invert();bar.quaternion.copy(q.multiply(camera.quaternion));}else bar.quaternion.copy(camera.quaternion);bar.userData.front.scale.x=.8*ratio;bar.userData.front.position.x=-.4+.4*ratio;bar.userData.front.material.color.set(ratio<.35?0xcd7451:0xe9c571);}
function line(points,color,opacity=1){const g=new THREE.BufferGeometry().setFromPoints(points);return new THREE.Line(g,new THREE.LineBasicMaterial({color:PALETTE[color]||color,transparent:opacity<1,opacity}));}

export class GardenScene {
  constructor(){
    this.scene=new THREE.Scene();this.scene.fog=new THREE.Fog(0xd8e3cd,60,105);
    this.staticGroup=new THREE.Group();this.scene.add(this.staticGroup);this.entityGroup=new THREE.Group();this.scene.add(this.entityGroup);
    this.towerModels=new Map();this.moleModels=new Map();this.hillModels=new Map();this.collapseModels=new Map();this.effectModels=new Map();this.areaLabels=[];this.staticKey='';this.assignmentKey='';this.lastBottles=-1;this.flag=null;
    const hemi=new THREE.HemisphereLight(0xfff5d8,0x596b4a,1.45);this.scene.add(hemi);
    this.sun=new THREE.DirectionalLight(0xffe8bb,3.6);this.sun.position.set(-10,19,13);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);Object.assign(this.sun.shadow.camera,{left:-19,right:19,top:18,bottom:-18,near:1,far:65});this.sun.shadow.bias=-.00015;this.sun.shadow.normalBias=.045;this.sun.shadow.radius=3;this.scene.add(this.sun);
  }
  buildStatic(state){
    const key=JSON.stringify([state.biomes,state.terrace,state.tunnels]);if(key===this.staticKey)return;this.staticKey=key;
    this.staticGroup.traverse(o=>{if(o.isMesh&&!Object.values(shapes).includes(o.geometry))o.geometry.dispose();});this.staticGroup.clear();this.areaLabels=[];
    const b=new Batch();
    b.add('box','earth',0,-.58,0,25,1.1,17);b.add('box','woodDark',0,-1.17,0,25.2,.14,17.2);b.add('box','grass',0,-.025,0,24,.13,16);
    // The raised garden has layered earth, a wooden frame and irregular grass tufts.
    for(let x=0;x<24;x++)for(let y=0;y<16;y++)if((x+y)%2===0)b.add('box','grassLight',wx(x+.5),.048,wz(y+.5),1,.015,1);
    for(let i=0;i<470;i++){
      const x=(i*173%239)/10+.05,y=(i*97%159)/10+.05;
      if(state.biomes.some(a=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h)||(x>=10&&x<15&&y>=7&&y<10))continue;
      b.add('cone',i%3?'grassDark':'grassLight',wx(x),.105,wz(y),.033,.16,.025,0,i%6,.2);
    }
    // Fence posts and rails stay outside the playable cells.
    for(let x=-12.3;x<=12.3;x+=.82){for(const z of [-8.3,8.3]){b.add('box','woodLight',x,.34,z,.12,.72,.12);b.add('cone','woodLight',x,.75,z,.09,.15,.09);}}
    for(let z=-7.8;z<=7.8;z+=.82){for(const x of [-12.3,12.3]){b.add('box','woodLight',x,.34,z,.12,.72,.12);}}
    for(const z of [-8.3,8.3])for(const h of [.22,.55])b.add('box','wood',0,h,z,24.8,.09,.08);
    for(const x of [-12.3,12.3])for(const h of [.22,.55])b.add('box','wood',x,h,0,.08,.09,16.6);
    for(const a of state.biomes){
      const cx=wx(a.x+a.w/2),cz=wz(a.y+a.h/2),soil=a.id==='veg'?'earthDark':a.id==='rose'?'leafLight':'grassDark';
      const ground=groundHeight(a.x+.5,a.y+.5,state),lift=ground-.14,plant=(...args)=>{args[3]+=lift;b.add(...args);};
      b.add('box',soil,cx,ground/2,cz,a.w,ground,a.h);
      for(const z of [wz(a.y),wz(a.y+a.h)])plant('box','wood',cx,.17,z,a.w+.12,.19,.1);
      for(const x of [wx(a.x),wx(a.x+a.w)])plant('box','woodLight',x,.17,cz,.1,.19,a.h+.12);
      if(a.id==='veg')for(let row=0;row<4;row++){
        plant('box','earth',cx,.16,wz(a.y+.4+row*.92),a.w-.3,.07,.32);
        for(let col=0;col<9;col++){const x=wx(a.x+.4+col*.76),z=wz(a.y+.4+row*.92);plant('sphere','leaf',x,.24,z,.19,.15,.2);plant('sphere','leafLight',x-.06,.31,z-.03,.12,.1,.13);plant('cone','leafDark',x+.08,.34,z,.09,.19,.1,0,0,.4);}
      }
      if(a.id==='rose')for(let j=0;j<24;j++){
        const x=wx(a.x+.4+(j%8)*.87),z=wz(a.y+.55+Math.floor(j/8)*1.25);plant('sphere','leafDark',x,.24,z,.32,.24,.28);
        for(let k=0;k<3;k++){const px=x+(k-1)*.16,pz=z+(k%2)*.1;plant('sphere',k%2?'rose':'roseLight',px,.48,pz,.14,.12,.14);plant('sphere','yellow',px,.55,pz,.04,.03,.04);}
      }
      if(a.id==='flower')for(let j=0;j<68;j++){
        const x=wx(a.x+.2+(j*71%650)/100),z=wz(a.y+.2+(j*47%460)/100),color=['cream','violet','rose','yellow'][j%4];plant('cylinder','leafDark',x,.19,z,.018,.28,.018);
        for(let k=0;k<5;k++){const angle=k*Math.PI*2/5;plant('sphere',color,x+Math.cos(angle)*.09,.34,z+Math.sin(angle)*.09,.075,.04,.075);}plant('sphere','gold',x,.36,z,.045,.035,.045);
      }
      if(a.id==='orchard')for(let j=0;j<6;j++){
        const x=wx(a.x+1+(j%3)*1.9),z=wz(a.y+.9+Math.floor(j/3)*2);plant('cylinder','woodDark',x,.55,z,.11,1.08,.1);plant('sphere','leaf',x,1.42,z,.66,.68,.61);plant('sphere','leafLight',x-.28,1.58,z-.12,.42,.48,.44);plant('sphere','leafDark',x+.3,1.29,z+.17,.44,.42,.46);
        for(let k=0;k<6;k++){const angle=k*1.9;plant('sphere','red',x+Math.cos(angle)*.53,1.3+(k%3)*.18,z+Math.sin(angle)*.48,.065,.07,.065);}
      }
    }
    const t=state.terrace;
    b.add('box','stoneDark',wx(t.x+t.w/2),.1,wz(t.y+t.h/2),t.w+.18,.22,t.h+.18);
    for(let x=t.x;x<t.x+t.w;x++)for(let y=t.y;y<t.y+t.h;y++)b.add('box',(x+y)%2?'stone':'cream',wx(x+.5),.24,wz(y+.5),.965,.1,.965);
    // The beer crate: twenty visible slots on a stone terrace, not a hidden underground goal.
    b.add('box','woodDark',.5,.42,.5,2.85,.24,1.95);
    for(const z of [-.48,1.48]){b.add('box','wood',.5,.65,z,2.95,.43,.1);b.add('box','woodLight',.5,.89,z,2.98,.09,.12);}
    for(const x of [-.95,1.95]){b.add('box','wood',x,.65,.5,.1,.43,1.98);}
    for(let i=0;i<20;i++){const x=.5-.99+(i%5)*.495,z=.5-.57+Math.floor(i/5)*.38;b.add('cylinder','earthDark',x,.555,z,.18,.03,.16);}
    // Tiny parade-ground props, deliberately outside the usable lawn.
    b.add('box','wood',-10.6,.6,-8.7,2.4,.7,.15);b.add('cylinder','woodDark',-11.4,.3,-8.7,.055,1.3,.055);b.add('cylinder','woodDark',-9.8,.3,-8.7,.055,1.3,.055);
    for(let i=0;i<5;i++)b.add('sphere','woodLight',10.4+(i%3)*.5,.17,8.72+Math.floor(i/3)*.24,.32,.17,.2);
    b.add('cylinder','metal',11.6,1.25,8.7,.04,2.6,.04);b.add('sphere','gold',11.6,2.6,8.7,.075,.075,.075);
    b.add('box','earthDark',-8,-.7,-9.7,4.7,.85,3.1);
    b.add('box','wood',-8,.85,-9.65,3.5,1.8,2.2);b.add('roof','red',-8,2.45,-9.65,2.65,1.45,1.95,0,Math.PI/4,0);
    b.add('box','woodDark',-7.2,.58,-8.51,.72,1.17,.055);b.add('box','blue',-8.8,1.08,-8.5,.65,.58,.06);
    b.add('box','cream',-8.8,1.08,-8.45,.055,.63,.035);b.add('box','cream',-8.8,1.08,-8.45,.7,.045,.035);b.add('sphere','gold',-7.42,.64,-8.45,.035,.035,.025);
    b.add('box','stoneDark',-9.2,2.6,-10.1,.38,1.1,.4);b.add('box','stone',-9.2,3.16,-10.1,.48,.1,.5);
    b.add('box','stoneDark',13.3,-.29,4.5,2.15,.6,3.6);b.add('box','stone',13.3,.05,4.5,2.15,.09,3.6);
    b.flush(this.staticGroup);


    const flagGeometry=new THREE.PlaneGeometry(1.3,.7,8,4),flagMat=new THREE.MeshStandardMaterial({color:0x536e43,roughness:1,side:THREE.DoubleSide});this.flag=new THREE.Mesh(flagGeometry,flagMat);this.flag.position.set(12.22,2.12,8.7);this.flag.castShadow=true;this.staticGroup.add(this.flag);
    this.trailBodies=new THREE.InstancedMesh(shapes.cylinder,material('grassDark'),2048);this.trailJoints=new THREE.InstancedMesh(shapes.sphere,material('earthLight',{transparent:true,opacity:.45}),2048);
    for(const m of [this.trailBodies,this.trailJoints]){m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;this.staticGroup.add(m);}
    this.trailKey='';
    if(!this.station){
      const root=new THREE.Group();root.position.set(13.3,.12,4.5);root.userData.service='beer';mesh('box','red',0,.6,0,.66,1.2,.5,0,0,0,root);mesh('box','cream',0,1.3,0,.82,.3,.62,0,0,0,root);mesh('box','darkMetal',0,.98,.27,.43,.24,.035,0,0,0,root);mesh('cylinder','metal',.43,.58,0,.035,.7,.035,0,0,-.15,root);mesh('box','gold',.48,.98,0,.1,.27,.12,0,0,.3,root);mesh('cylinder','metal',-.65,1.1,0,.035,2.2,.035,0,0,0,root);this.entityGroup.add(root);this.station=root;
    }
    this.bottleBody=new THREE.InstancedMesh(shapes.cylinder,material('glass'),20);this.bottleNecks=new THREE.InstancedMesh(shapes.cylinder,material('glass'),20);this.bottleCaps=new THREE.InstancedMesh(shapes.cylinder,material('gold'),20);this.bottleLabels=new THREE.InstancedMesh(shapes.cylinder,material('cream'),20);
    for(const model of [this.bottleBody,this.bottleNecks,this.bottleCaps,this.bottleLabels]){model.castShadow=true;model.receiveShadow=true;model.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.staticGroup.add(model);}
    this.lastBottles=-1;
  }
  updateBottles(count){
    if(count===this.lastBottles||!this.bottleBody)return;this.lastBottles=count;
    const dummy=new THREE.Object3D();
    for(let i=0;i<20;i++){
      const x=.5-.99+(i%5)*.495,z=.5-.57+Math.floor(i/5)*.38,show=i<count?1:0;
      for(const [model,y,sx,sy,sz] of [[this.bottleBody,.9,.125,.61,.125],[this.bottleNecks,1.27,.06,.17,.06],[this.bottleCaps,1.37,.072,.035,.072],[this.bottleLabels,.92,.128,.15,.128]]){dummy.position.set(x,y,z);dummy.scale.set(sx*show,sy*show,sz*show);dummy.updateMatrix();model.setMatrixAt(i,dummy.matrix);}
    }
    for(const m of [this.bottleBody,this.bottleNecks,this.bottleCaps,this.bottleLabels])m.instanceMatrix.needsUpdate=true;

  }
  updateAssignments(state){
    const key=JSON.stringify([state.assignments,state.players.map(p=>[p.id,p.role])]);if(key===this.assignmentKey)return;this.assignmentKey=key;
    for(const item of this.areaLabels){this.entityGroup.remove(item);item.traverse(n=>{if(n.isMesh&&!Object.values(shapes).includes(n.geometry))n.geometry?.dispose();if(n.isSprite)n.material.dispose();});}this.areaLabels=[];
    for(const b of state.biomes){const index=state.players.findIndex(p=>p.id===state.assignments[b.id]),owner=state.players[index];const group=new THREE.Group();group.position.set(wx(b.x+.35),groundHeight(b.x+.35,b.y+b.h-.2,state),wz(b.y+b.h-.2));mesh('cylinder','woodDark',0,.34,0,.025,.68,.025,0,0,0,group);mesh('box',COLOR_PLAYERS[Math.max(0,index)],.18,.57,0,.36,.22,.025,0,0,0,group);this.entityGroup.add(group);this.areaLabels.push(group);}
  }
  makeTower(t){
    const root=new THREE.Group(),body=new THREE.Group();root.add(body);let rotor=null;const jaws=[];
    mesh('cylinder','earthDark',0,.08,0,.35,.13,.35,0,0,0,body);
    if(t.kind==='sound'){
      mesh('cylinder','metal',0,.34,0,.045,.58,.045,0,0,0,body);mesh('cylinder','yellow',0,.67,0,.18,.46,.18,0,0,0,body);mesh('cylinder','darkMetal',0,.91,0,.2,.08,.2,0,0,0,body);mesh('cylinder','darkMetal',0,.52,0,.19,.05,.19,0,0,0,body);mesh('sphere','gold',0,.96,0,.045,.035,.045,0,0,0,body);
    }else if(t.kind==='hair'){
      mesh('sphere','woodDark',0,.16,0,.26,.12,.19,0,0,0,body);
      for(let i=0;i<16;i++){const angle=i*.65;mesh('cylinder',i%3?'woodDark':'woodLight',Math.cos(angle)*.13,.28+Math.sin(i)*.025,Math.sin(angle)*.1,.012,.48,.012,Math.cos(angle)*.48,0,Math.sin(angle)*.48,body);}
      mesh('torus','cream',0,.19,0,.16,.16,.16,Math.PI/2,0,0,body);
    }else if(t.kind==='wall'){
      mesh('box','metal',0,.43,0,.96,.76,.12,0,0,0,body);for(const x of [-.43,.43])mesh('box','darkMetal',x,.46,0,.075,.92,.14,0,0,0,body);for(let i=-2;i<=2;i++)mesh('box','cream',i*.16,.44,.07,.02,.66,.015,0,0,0,body);
    }else if(t.kind==='gnome'){
      // Deliberately stylized game prop, without a real device's internal mechanism.
      mesh('box','woodDark',0,.16,0,.7,.13,.52,0,0,0,body);mesh('box','red',0,.36,0,.5,.3,.38,0,0,0,body);mesh('cylinder','metal',0,.4,.25,.13,.5,.13,Math.PI/2,0,0,body);mesh('cylinder','black',0,.4,.51,.085,.015,.085,Math.PI/2,0,0,body);mesh('box','yellow',0,.53,0,.32,.055,.25,0,0,0,body);for(const x of [-.11,.11])mesh('box','darkMetal',x,.565,0,.045,.015,.25,0,0,.25,body);mesh('sphere','gold',-.27,.34,-.03,.05,.05,.05,0,0,0,body);
    }else if(t.kind==='sprinkler'){
      mesh('cylinder','darkMetal',0,.18,0,.26,.14,.26,0,0,0,body);mesh('cylinder','metal',0,.44,0,.045,.49,.045,0,0,0,body);rotor=new THREE.Group();rotor.position.y=.69;body.add(rotor);mesh('box','blue',0,0,0,.48,.43,.3,0,0,0,rotor);mesh('cylinder','darkMetal',0,0,.17,.17,.055,.17,Math.PI/2,0,0,rotor);mesh('cylinder','cream',0,0,.205,.1,.02,.1,Math.PI/2,0,0,rotor);mesh('cylinder','metal',.15,.39,-.06,.018,.4,.018,0,0,-.2,body);mesh('sphere','red',.19,.61,-.06,.035,.035,.035,0,0,0,body);
    }else if(t.kind==='net'){
      mesh('box','darkMetal',0,.12,0,.7,.1,.58,0,0,0,body);mesh('torus','metal',0,.2,0,.13,.13,.13,Math.PI/2,0,0,body);
      for(const side of [-1,1]){const jaw=new THREE.Group();jaw.position.set(side*.24,.18,0);body.add(jaw);jaw.userData.side=side;jaws.push(jaw);mesh('box','metal',0,.17,0,.08,.34,.52,0,0,0,jaw);for(let i=-1;i<=1;i++)mesh('cone','cream',-side*.065,.32,i*.17,.055,.13,.055,0,0,side*Math.PI/2,jaw);}
      mesh('box','gold',0,.2,.02,.18,.035,.2,0,0,0,body);
    }else if(t.kind==='foam'){
      mesh('cylinder','leafDark',0,.37,0,.2,.54,.2,0,0,0,body);mesh('cylinder','cream',0,.68,0,.13,.1,.13,0,0,0,body);mesh('cylinder','darkMetal',0,.77,0,.1,.08,.1,0,0,0,body);mesh('box','cream',0,.4,.2,.22,.24,.025,0,0,0,body);mesh('sphere','leaf',0,.41,.23,.06,.1,.025,0,0,-.4,body);
    }else if(t.kind==='bell'){
      mesh('box','woodLight',0,.14,0,.68,.13,.78,0,0,0,body);mesh('box','red',0,.22,.15,.23,.04,.22,0,0,0,body);const bar=new THREE.Group();bar.position.set(0,.24,-.24);body.add(bar);bar.userData.side=1;jaws.push(bar);for(const x of [-.24,.24])mesh('box','metal',x,0,.24,.055,.055,.51,0,0,0,bar);mesh('box','metal',0,0,.5,.53,.055,.06,0,0,0,bar);mesh('torus','darkMetal',0,.24,-.24,.095,.095,.095,0,Math.PI/2,0,body);
    }
    const upgrades=new THREE.Group();body.add(upgrades);const hp=healthBar();hp.position.y=1.27;root.add(hp);const stars=label('★',0,1.03,0,.6,'#f7df99',null);root.add(stars);
    const cracks=line([new THREE.Vector3(-.3,.72,.09),new THREE.Vector3(-.1,.51,.09),new THREE.Vector3(-.18,.38,.09),new THREE.Vector3(.18,.15,.09)],'earthDark');cracks.visible=false;cracks.scale.y=['hair','net','bell'].includes(t.kind)?.45:1;body.add(cracks);
    this.entityGroup.add(root);return {root,body,hp,stars,rotor,jaws,cracks,upgrades,kind:t.kind,level:1};
  }
  makeMole(e){
    const root=new THREE.Group(),above=new THREE.Group(),below=new THREE.Group();root.add(above,below);const fur=e.kind==='party'?'furParty':'fur';
    mesh('sphere',fur,0,.32,0,.37,.27,.27,0,0,0,above);mesh('sphere','skin',.35,.31,0,.18,.105,.13,0,0,0,above);mesh('sphere','black',.49,.34,0,.038,.03,.045,0,0,0,above);
    for(const z of [-.19,.19]){mesh('sphere','white',.19,.47,z,.057,.06,.045,0,0,0,above);mesh('sphere','black',.23,.47,z*1.13,.028,.032,.018,0,0,0,above);}
    mesh('dome',e.kind==='party'?'violet':e.kind==='officer'?'gold':'helmet',-.04,.49,0,.35,.27,.3,0,0,0,above);mesh('cylinder',e.kind==='party'?'violet':'helmet',-.04,.5,0,.39,.045,.34,0,0,0,above);mesh('sphere','gold',-.05,.77,0,.045,.045,.045,0,0,0,above);
    const feet=[];for(const x of [-.2,.17])for(const z of [-.19,.19])feet.push(mesh('sphere','skin',x,.13,z,.105,.07,.07,0,0,0,above));
    const humps=[];for(let i=0;i<4;i++)humps.push(mesh('sphere',i%2?'grassLight':'grassDark',-i*.19,.095-i*.012,0,.32-i*.035,.14-i*.018,.23-i*.025,0,0,0,below));
    const partyStars=new THREE.Group();partyStars.visible=e.kind==='party';above.add(partyStars);for(let i=0;i<3;i++)mesh('cone','yellow',Math.cos(i*2.1)*.38,1,Math.sin(i*2.1)*.38,.055,.12,.055,0,0,.3,partyStars);
    const hp=healthBar();hp.position.y=1.1;root.add(hp);this.entityGroup.add(root);return {root,above,below,feet,humps,hp,partyStars,kind:e.kind,displayX:e.x,displayY:e.y,lastLayer:e.layer,switchTime:-100};
  }
  makeHill(h){
    const root=new THREE.Group();root.position.set(wx(h.x),groundHeight(h.x,h.y,this.currentState),wz(h.y));mesh('cone','earth',0,.24,0,.47,.5,.42,0,0,0,root);mesh('cone','earthLight',-.05,.29,-.04,.27,.36,.25,0,.3,.1,root);mesh('sphere','earthDark',.03,.46,0,.12,.045,.1,0,0,0,root);
    for(let i=0;i<6;i++)mesh('sphere','earthLight',Math.cos(i)*.43,.07,Math.sin(i)*.38,.08,.065,.07,0,0,0,root);this.entityGroup.add(root);return {root};
  }
  disposeModel(model){
    if(model.hp)model.hp.traverse(o=>{if(o.material)o.material.dispose();});
    if(model.stars?.material)model.stars.material.dispose();
  }
  syncMap(map,items,make,update){
    const ids=new Set(items.map(i=>i.id));for(const [id,m] of map)if(!ids.has(id)){this.entityGroup.remove(m.root);this.disposeModel(m);map.delete(id);}
    for(const item of items){let m=map.get(item.id);if(m&&m.kind&&m.kind!==item.kind){this.entityGroup.remove(m.root);this.disposeModel(m);map.delete(item.id);m=null;}if(!m){m=make.call(this,item);map.set(item.id,m);}update(m,item);}
  }
  update(state,view,camera,time){
    if(this.previousClock!==undefined&&state.clock<this.previousClock){for(const effect of this.effectModels.values()){this.entityGroup.remove(effect.root);effect.text?.material?.dispose();}this.effectModels.clear();this.trailKey='';}
    this.currentState=state;this.previousClock=state.clock;this.frameDelta=this.previousTime===undefined?.016:Math.max(0,Math.min(.12,time-this.previousTime));this.previousTime=time;
    this.buildStatic(state);this.updateAssignments(state);this.updateBottles(state.bottles);this.updateTrails(state,view.tunnelView);
    if(this.flag){const pos=this.flag.geometry.attributes.position;for(let i=0;i<pos.count;i++){const x=pos.getX(i);pos.setZ(i,Math.sin(time*3+x*5)*.07*(x+.7));}pos.needsUpdate=true;this.flag.geometry.computeVertexNormals();}
    this.syncMap(this.hillModels,state.hills,this.makeHill,()=>{});
    this.syncMap(this.towerModels,state.towers,this.makeTower,(m,t)=>{
      m.root.position.set(wx(t.x+.5),groundHeight(t.x+.5,t.y+.5,state),wz(t.y+.5));m.root.userData.tile={x:t.x,y:t.y};m.root.rotation.y=t.kind==='wall'&&state.towers.some(o=>o.kind==='wall'&&o.x===t.x&&Math.abs(o.y-t.y)===1)?Math.PI/2:0;
      const constructing=t.ready>state.clock;m.body.position.y=constructing?-.15:0;m.body.scale.setScalar((constructing?.8:1)*(1+(t.level-1)*.05));
      if(m.rotor)m.rotor.rotation.y=Math.sin(time*1.5)*.4;
      const snap=Math.max(0,1-(state.clock-t.fired_at)/.28);for(const jaw of m.jaws||[]){if(t.kind==='net')jaw.rotation.z=jaw.userData.side*(.55-snap*.65);else jaw.rotation.x=-.8+snap*.8;}if(state.phase==='wave'&&t.hp<t.maxhp&&state.clock-t.damaged_at<.18)m.body.rotation.z=Math.sin(time*44)*.07;else m.body.rotation.z=0;
      m.cracks.visible=t.hp<t.maxhp*.88;setHealth(m.hp,t.hp,t.maxhp,camera);m.stars.visible=t.level>1;
      if(m.level!==t.level){this.buildUpgradeAttachments(m,t);m.root.remove(m.stars);m.stars.material?.dispose();m.stars=label('★'.repeat(t.level),0,1.1,0,.75,'#f4d782',null);m.root.add(m.stars);m.stars.visible=t.level>1;m.level=t.level;}
    });
    this.syncMap(this.moleModels,state.enemies,this.makeMole,(m,e)=>{
      const smooth=1-Math.exp(-this.frameDelta*17);m.displayX=THREE.MathUtils.lerp(m.displayX,e.x,smooth);m.displayY=THREE.MathUtils.lerp(m.displayY,e.y,smooth);if(m.displayHeight===undefined)m.displayHeight=groundHeight(m.displayX,m.displayY,state);m.displayHeight=THREE.MathUtils.lerp(m.displayHeight,groundHeight(m.displayX,m.displayY,state),smooth);m.root.position.set(wx(m.displayX),m.displayHeight,wz(m.displayY));m.root.userData.enemyId=e.id;m.root.userData.layer=e.layer;const turn=Math.atan2(Math.sin(-e.angle-m.root.rotation.y),Math.cos(-e.angle-m.root.rotation.y));m.root.rotation.y+=turn*smooth;if(m.lastLayer!==e.layer){m.lastLayer=e.layer;m.switchTime=time;}const transition=Math.min(1,Math.max(0,(time-m.switchTime)/.35));m.above.visible=e.layer==='surface'||transition<.5;m.below.visible=e.layer==='underground'||transition<.4;
      const moving=state.phase==='wave'&&e.stun<=state.clock,bob=moving?Math.sin(time*11+e.id)*.025:0;m.above.position.y=bob+(e.layer==='surface'?-.3*(1-transition):-.3*transition);m.above.scale.setScalar((e.kind==='party'&&e.variant==='officer'?1.16:1)*(e.layer==='surface'?.7+.3*transition:1));
      for(let i=0;i<m.feet.length;i++)m.feet[i].position.y=.13+(moving?Math.sin(time*12+i*2+e.id)*.035:0);
      for(let i=0;i<m.humps.length;i++)m.humps[i].scale.y=(.14-i*.018)*(1+Math.sin(time*8+i*1.5+e.id)*.16);
      if(e.kind==='party'){m.partyStars.visible=!e.sober;m.partyStars.rotation.y=time*2;m.above.rotation.z=e.sober?0:Math.sin(time*5+e.id)*.1;}
      setHealth(m.hp,e.hp,e.maxhp,camera);if(e.layer==='underground')m.hp.position.y=.48;else m.hp.position.y=1.1;
    });
    // Collapsed tunnels remain visible as cracked earth and crossed planks.
    const collapses=state.collapsed.map(c=>({...c,id:c.x+','+c.y}));this.syncMap(this.collapseModels,collapses,function(c){const root=new THREE.Group();root.position.set(wx(c.x+.5),groundHeight(c.x+.5,c.y+.5,this.currentState),wz(c.y+.5));mesh('cylinder','earthDark',0,.03,0,.4,.04,.36,0,0,0,root);mesh('box','woodLight',0,.11,0,.75,.045,.09,0,.65,0,root);mesh('box','wood',0,.13,0,.75,.045,.09,0,-.65,0,root);this.entityGroup.add(root);return {root};},()=>{});
    if(this.resultPhase!==state.phase){
      this.resultPhase=state.phase;if(this.resultLabel){this.scene.remove(this.resultLabel);this.resultLabel.material?.dispose();}this.resultLabel=null;
      const text={won:'SIEG FÜR DIE FAMILIE!',lost:state.bottles===0?'GENERAL QUIETSCH HAT DAS BIER!':'DER RASEN BRAUCHT URLAUB.'}[state.phase];
      if(text){this.resultLabel=label(text,0,3.4,0,7,'#fff0bf','#2d4d3be8');this.scene.add(this.resultLabel);}
    }
    this.updateEffects(state,view.eventSeen,camera,time);this.updateIndicators(state,view,time);
  }
  buildUpgradeAttachments(model,t){
    model.upgrades.clear();
    for(let tier=2;tier<=t.level;tier++){
      const side=tier===2?-1:1;
      if(t.kind==='sound'){mesh('torus','gold',0,.62+(tier-2)*.15,0,.21,.21,.21,Math.PI/2,0,0,model.upgrades);}
      else if(t.kind==='gnome'){mesh('box','metal',side*.29,.35,0,.07,.29,.45,0,0,0,model.upgrades);mesh('box','gold',0,.59+(tier-2)*.055,-.02,.37,.035,.2,0,0,0,model.upgrades);}
      else if(t.kind==='wall'){mesh('box',tier===3?'gold':'wood',0,.28+(tier-2)*.3,.11,.94,.1,.14,0,0,0,model.upgrades);}
      else if(t.kind==='sprinkler'){mesh('box','darkMetal',side*.29,.7,0,.12,.38,.28,0,0,0,model.upgrades);mesh('sphere','gold',side*.29,.94,0,.04,.04,.04,0,0,0,model.upgrades);}
      else if(t.kind==='net'){mesh('box','gold',side*.35,.19,0,.06,.13,.62,0,0,0,model.upgrades);}
      else if(t.kind==='foam'){mesh('cylinder','leafDark',side*.25,.4,0,.13,.56,.13,0,0,0,model.upgrades);mesh('sphere','cream',side*.25,.75,0,.11,.11,.11,0,0,0,model.upgrades);}
      else if(t.kind==='bell'){mesh('box','gold',side*.31,.23,0,.045,.09,.74,0,0,0,model.upgrades);mesh('torus','metal',side*.2,.27,-.24,.07,.07,.07,0,Math.PI/2,0,model.upgrades);}
      else{for(let i=0;i<4;i++)mesh('cylinder','woodLight',side*.2+i*.04,.25,.1,.025,.5,.025,.3,0,side*.2,model.upgrades);}
    }
  }
  updateTrails(state,visible){
    this.trailBodies.visible=this.trailJoints.visible=!!visible;
    const traces=state.traces||[],key=traces.length+':'+(traces.at(-1)||[]).join(',');if(key===this.trailKey)return;this.trailKey=key;
    const dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0);let index=0;
    for(const [ax,ay,bx,by] of traces.slice(0,2048)){
      const a=new THREE.Vector3(wx(ax+.5),groundHeight(ax+.5,ay+.5,state)+.045,wz(ay+.5)),b=new THREE.Vector3(wx(bx+.5),groundHeight(bx+.5,by+.5,state)+.045,wz(by+.5)),delta=b.clone().sub(a);
      dummy.position.copy(a).add(b).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(up,delta.clone().normalize());dummy.scale.set(.055,delta.length()+.03,.055);dummy.updateMatrix();this.trailBodies.setMatrixAt(index,dummy.matrix);
      dummy.position.copy(a);dummy.quaternion.identity();dummy.scale.set(.075,.055,.075);dummy.updateMatrix();this.trailJoints.setMatrixAt(index,dummy.matrix);index++;
    }
    this.trailBodies.count=this.trailJoints.count=index;this.trailBodies.instanceMatrix.needsUpdate=this.trailJoints.instanceMatrix.needsUpdate=true;
  }
  updateIndicators(state,view,time){
    if(!this.indicators){this.indicators=new THREE.Group();this.scene.add(this.indicators);}
    this.indicators.clear();
    // Simple lightweight geometry indicators are reused rather than creating permanent scene objects.
    const own=(x,y)=>{const b=state.biomes.find(b=>x+.5>=b.x&&x+.5<b.x+b.w&&y+.5>=b.y&&y+.5<b.y+b.h);return !b||state.assignments[b.id]===view.meId;};
    const active=state.towers.find(t=>t.id===(view.radialTowerId||view.selected)),hover=view.hover;
    const range=active?.range||(hover&&view.mode==='build'?state.catalog[view.kind].range:0),rx=active?active.x:hover?.x,ry=active?active.y:hover?.y;
    if(range&&rx!==undefined){const ring=mesh('torus',material('cream',{emissive:0xb9a755,emissiveIntensity:.18,transparent:true,opacity:.7}),wx(rx+.5),groundHeight(rx+.5,ry+.5,state)+.12,wz(ry+.5),range,range,range,Math.PI/2,0,0);this.indicators.add(ring);}
    if(active&&view.previewChoice?.tower===active.id&&view.previewChoice.choice==='reach'){const preview=mesh('torus',material('gold',{emissive:0x947327,emissiveIntensity:.25,transparent:true,opacity:.65,depthTest:false}),wx(active.x+.5),groundHeight(active.x+.5,active.y+.5,state)+.16,wz(active.y+.5),active.range+1.2,active.range+1.2,active.range+1.2,Math.PI/2,0,0);this.indicators.add(preview);}
    if(hover&&view.mode==='shovel'){const target=state.enemies.find(e=>e.id===hover.enemyId&&e.layer==='surface');if(target)mesh('torus',material('gold',{emissive:0xaf8535,emissiveIntensity:.4,depthTest:false}),wx(target.x),groundHeight(target.x,target.y,state)+.14,wz(target.y),.47,.47,.47,Math.PI/2,0,0,this.indicators);}
    if(hover&&view.mode==='shovel'&&hover.x>=0&&hover.x<24&&hover.y>=0&&hover.y<16){
      const target=state.enemies.find(e=>e.id===hover.enemyId&&e.layer==='surface'),x=target?.x??hover.x+.5,y=target?.y??hover.y+.5;
      const held=new THREE.Group();held.position.set(wx(x)+.4,groundHeight(x,y,state)+.3,wz(y));held.rotation.z=-.4;
      mesh('cylinder','woodLight',0,.65,0,.045,1.2,.045,0,0,0,held);mesh('box',view.shovelReady?'cream':'metal',0,.05,0,.4,.45,.1,0,0,0,held);mesh('torus','gold',0,1.28,0,.14,.16,.1,0,0,0,held);this.indicators.add(held);
    }
    if(view.errorSpot&&view.errorSpot.until>time*1000){const e=view.errorSpot;mesh('torus',material('red',{emissive:0xa43d23,emissiveIntensity:.6,depthTest:false}),wx(e.x+.5),groundHeight(e.x+.5,e.y+.5,state)+.2,wz(e.y+.5),.55,.55,.55,Math.PI/2,0,0,this.indicators);}
    if(hover&&view.mode!=='shovel'&&hover.x>=0&&hover.x<24&&hover.y>=0&&hover.y<16){const valid=own(hover.x,hover.y)&&!state.hills.some(h=>Math.floor(h.x)===hover.x&&Math.floor(h.y)===hover.y)&&!(hover.x>=10&&hover.x<15&&hover.y>=7&&hover.y<10);mesh('box',material(valid?'cream':'red',{transparent:true,opacity:.34}),wx(hover.x+.5),groundHeight(hover.x+.5,hover.y+.5,state)+.04,wz(hover.y+.5),.98,.025,.98,0,0,0,this.indicators);}
    if(view.wallStart&&view.wallEnd){const a=view.wallStart,b=view.wallEnd,dx=Math.sign(b.x-a.x),dy=Math.sign(b.y-a.y),length=Math.abs(b.x-a.x)+Math.abs(b.y-a.y)+1;
      for(let i=0;i<length;i++){const x=a.x+dx*i,y=a.y+dy*i,valid=own(x,y)&&!state.hills.some(h=>Math.floor(h.x)===x&&Math.floor(h.y)===y)&&!state.towers.some(t=>t.x===x&&t.y===y)&&!(x>=10&&x<15&&y>=7&&y<10);mesh('box',material(valid?'gold':'red',{transparent:true,opacity:.6}),wx(x+.5),groundHeight(x+.5,y+.5,state)+.35,wz(y+.5),.94,.7,.12,0,dx===0?Math.PI/2:0,0,this.indicators);}
    }
    for(const w of state.warnings){const marker=new THREE.Group();marker.position.set(wx(w.x),.55+Math.sin(time*7)*.1,wz(w.y));mesh('cone',w.party?'violet':'red',0,.05,0,.18,.42,.18,0,0,Math.PI,marker);mesh('sphere','gold',0,.36,0,.07,.07,.07,0,0,0,marker);this.indicators.add(marker);}
  }
  makeEffect(event){
    const root=new THREE.Group();root.position.set(wx(event.x),groundHeight(event.x,event.y,this.currentState)+.08,wz(event.y));const parts=[];let text=null;
    if(event.kind==='shovel_hit'||event.kind==='shovel_miss'){
      const spade=new THREE.Group();spade.scale.setScalar(1.7);mesh('cylinder','woodLight',0,.65,0,.035,1.2,.035,0,0,0,spade);mesh('box',material('metal',{emissive:0x9ca56d,emissiveIntensity:.3}),0,.05,0,.36,.46,.1,0,0,0,spade);mesh('torus','wood',0,1.28,0,.13,.16,.1,0,0,0,spade);root.add(spade);parts.push(spade);
      for(let i=0;i<6;i++)parts.push(mesh('box',i%2?'gold':'violet',0,.25,0,.06,.05,.05,0,i,0,root));
    }else if(event.kind==='fire'){
      if(['sound','bell','sprinkler'].includes(event.weapon))for(let i=0;i<3;i++){const ring=mesh('torus',material(event.weapon==='sprinkler'?'gold':event.weapon==='bell'?'metal':'cream',{transparent:true,opacity:.6}),0,.03+i*.015,0,.1,.1,.1,Math.PI/2,0,0,root);parts.push(ring);}
      if(event.weapon==='gnome'||event.weapon==='hair'){const bolt=mesh('sphere',event.weapon==='gnome'?'gold':'woodLight',0,.4,0,.08,.08,.08,0,0,0,root);parts.push(bolt);}
      if(event.weapon==='foam')for(let i=0;i<5;i++)parts.push(mesh('sphere',material('leafLight',{transparent:true,opacity:.28}),0,.2,0,.12,.12,.12,0,0,0,root));
      if(event.weapon==='net'){const tx=event.tx-event.x,tz=event.ty-event.y;for(const side of [-1,1]){const jaw=mesh('box','metal',tx+side*.3,.25,tz,.07,.18,.55,0,0,side*.4,root);jaw.userData.jaw=side;parts.push(jaw);}}
    }else if(['emerge','collapse','destroyed','infrastructure','repair','repelled','bell','party'].includes(event.kind)){
      if(event.kind==='collapse'){
        const digger=new THREE.Group();digger.userData.excavator=true;mesh('box','darkMetal',0,.12,0,.65,.2,.65,0,0,0,digger);mesh('box','yellow',0,.4,0,.52,.36,.48,0,0,0,digger);mesh('box','blue',0,.66,-.03,.38,.24,.32,0,0,0,digger);mesh('box','yellow',.36,.63,0,.16,.8,.16,0,0,-.7,digger);mesh('box','yellow',.71,.47,0,.13,.65,.13,0,0,.65,digger);mesh('box','metal',.88,.18,0,.3,.2,.36,0,0,-.3,digger);root.add(digger);parts.push(digger);
      }
      const color=event.kind==='repair'?'leafLight':event.kind==='repelled'||event.kind==='party'?'gold':'earthLight';for(let i=0;i<7;i++)parts.push(mesh(event.kind==='repelled'?'box':'sphere',color,0,.1,0,.07,.06,.06,0,i,0,root));
    }
    const words={refill:'+1 BIER',shovel_hit:'PLÖPP!',shovel_miss:'DANEBEN',hit:'−'+event.damage,miss:'DANEBEN',steal:'−1 BIER',repair:'REPARIERT',destroyed:'DURCHBROCHEN',infrastructure:'WIRD UNTERGRABEN'};
    if(words[event.kind]){text=label(words[event.kind],0,.8,0,event.kind==='infrastructure'?2.1:1.5,event.kind==='steal'?'#f9ce9f':'#fff5cc','#3a4c3ac4');root.add(text);}
    this.entityGroup.add(root);return {root,parts,text,event};
  }
  updateEffects(state,seen,camera,time){
    const now=time*1000,active=new Set();
    for(const event of state.events){const since=seen?.get(event.id);if(since===undefined)continue;const age=(now-since)/1000;if(age<0||age>1.15)continue;active.add(event.id);let fx=this.effectModels.get(event.id);if(!fx){fx=this.makeEffect(event);this.effectModels.set(event.id,fx);}const fade=1-age/1.15;
      for(let i=0;i<fx.parts.length;i++){
        const part=fx.parts[i];
        if(part.userData.excavator){part.scale.setScalar(Math.min(1,fade*3));part.rotation.y=Math.sin(age*3)*.1;continue;}
        if(event.kind==='shovel_hit'||event.kind==='shovel_miss'){
          if(i===0){part.position.y=.8-age*.5;part.rotation.z=-.9+Math.sin(Math.min(1,age*3)*Math.PI)*1.4;}
          else{part.position.set(Math.cos(i)*age,.25+Math.sin(Math.min(1,age)*Math.PI),Math.sin(i)*age);}
        }else if(event.kind==='fire'){
          if(['sound','bell','sprinkler'].includes(event.weapon)){const r=Math.max(.05,((age+i*.2)%1)*(event.radius||2));part.scale.setScalar(r);}
          else if(['gnome','hair'].includes(event.weapon)){const progress=Math.min(1,age*5);part.position.set((event.tx-event.x)*progress,.4+Math.sin(progress*Math.PI)*.35,(event.ty-event.y)*progress);}
          else if(event.weapon==='net'){part.position.x=(event.tx-event.x)+part.userData.jaw*Math.max(.06,.3-age*.5);}
          else if(event.weapon==='foam'){part.position.set(Math.cos(i*1.3)*age*1.7,.3+age*.5,Math.sin(i*1.3)*age*1.7);part.scale.setScalar(.18+age*.5);}
        }else{part.position.set(Math.cos(i*2.3)*age*.8,.1+Math.sin(Math.min(1,age)*Math.PI)*.6,Math.sin(i*2.3)*age*.8);part.scale.setScalar(Math.max(.01,.08*fade));}
      }
      if(fx.text){fx.text.position.y=.8+age*.7;if(fx.text.material)fx.text.material.opacity=fade;}
      fx.root.visible=fade>.05;
    }
    for(const [id,fx] of this.effectModels)if(!active.has(id)){this.entityGroup.remove(fx.root);if(fx.text?.material)fx.text.material.dispose();this.effectModels.delete(id);}
  }
}

export function defaultViewSettings(master=false){return {mode:master?'3d':'2d',zoom:master?1+2*.08:1,azimuth:.25-(master?Math.PI/12:0)};}

export class GardenWorld {
  constructor(canvas){
    this.canvas=canvas;this.board=new GardenScene();this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.07;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;this.renderer.debug.onShaderError=()=>{throw new Error('Der Browser konnte den 3D-Shader nicht starten.');};this.hasRendered=false;
    this.camera=new THREE.PerspectiveCamera(42,1.5,.1,180);this.defaultView=defaultViewSettings(!!window.gardenMaster);this.azimuth=this.defaultView.azimuth;this.zoomFactor=this.defaultView.zoom;this.cameraRevision=0;this.width=0;this.height=0;this.ready=true;this.disabled=false;this.raycaster=new THREE.Raycaster();this.plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.05);this.updateCamera();this.resize();
  }
  updateCamera(){
    const angle=67*Math.PI/180;this.camera.aspect=(this.width||1200)/(this.height||800);this.camera.updateProjectionMatrix();
    const direction=new THREE.Vector3(Math.sin(this.azimuth)*Math.cos(angle),Math.sin(angle),Math.cos(this.azimuth)*Math.cos(angle)),center=new THREE.Vector3(0,.4,0),bounds=[];
    for(const x of [-12.7,12.7])for(const y of [-1.4,.4])for(const z of [-8.7,8.7])bounds.push(new THREE.Vector3(x,y,z));
    for(const p of [[-10.7,3.3,-10.7],[-5.3,3.3,-10.7],[14.5,2.6,6.4],[14.5,0,2.6],[12.9,2.6,8.8]])bounds.push(new THREE.Vector3(...p));
    let low=10,high=200;
    // Binary fitting avoids perspective overshoot and preserves a 5% safety margin.
    for(let i=0;i<28;i++){
      const distance=(low+high)/2;this.camera.position.copy(direction).multiplyScalar(distance).add(center);this.camera.lookAt(center);this.camera.updateMatrixWorld(true);
      const span=Math.max(...bounds.flatMap(v=>{const p=v.clone().project(this.camera);return [Math.abs(p.x),Math.abs(p.y)];}));
      if(span>.94)low=distance;else high=distance;
    }
    this.camera.position.copy(direction).multiplyScalar(high/(this.zoomFactor||1)).add(center);this.camera.lookAt(center);this.camera.updateMatrixWorld(true);this.cameraRevision++;
  }
  resize(){const rect=this.canvas.getBoundingClientRect();if(rect.width===this.width&&rect.height===this.height)return;this.width=rect.width;this.height=rect.height;this.renderer.setSize(this.width,this.height,false);this.updateCamera();}
  projectPoint(x,y,height=.1){const v=new THREE.Vector3(wx(x),groundHeight(x,y,this.board.currentState)+height,wz(y)).project(this.camera);return {x:(v.x+1)/2*this.width,y:(1-v.y)/2*this.height};}
  pickPoint(px,py){const ndc=new THREE.Vector2(px/(this.width||1)*2-1,-py/(this.height||1)*2+1);this.raycaster.setFromCamera(ndc,this.camera);for(const hit of this.raycaster.intersectObjects([...this.board.towerModels.values()].map(m=>m.body),true)){if(!hit.object.isMesh||!hit.object.visible)continue;let node=hit.object;while(node){if(node.userData.tile)return node.userData.tile;node=node.parent;}}const hit=new THREE.Vector3();if(!this.raycaster.ray.intersectPlane(this.plane,hit))return null;let best=hit,bestDistance=this.raycaster.ray.origin.distanceTo(hit);const state=this.board.currentState;
    for(const area of [...(state?.biomes||[]),{x:10,y:7,w:5,h:3}]){const h=groundHeight(area.x+.5,area.y+.5,state),point=new THREE.Vector3();if(this.raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-h),point)){const x=point.x+12,y=point.z+8,d=this.raycaster.ray.origin.distanceTo(point);if(x>=area.x&&x<area.x+area.w&&y>=area.y&&y<area.y+area.h&&d<bestDistance){best=point;bestDistance=d;}}}
    return {x:Math.floor(best.x+12),y:Math.floor(best.z+8)};}
  pickEnemy(px,py){
    this.raycaster.setFromCamera(new THREE.Vector2(px/this.width*2-1,-py/this.height*2+1),this.camera);
    const roots=[...this.board.moleModels.values()].filter(m=>m.root.userData.layer==='surface').map(m=>m.above);
    for(const hit of this.raycaster.intersectObjects(roots,true)){if(!hit.object.isMesh||!hit.object.visible)continue;let n=hit.object;while(n){if(n.userData.enemyId)return n.userData.enemyId;n=n.parent;}}return null;
  }
  pickService(px,py){if(!this.board.station)return null;this.raycaster.setFromCamera(new THREE.Vector2(px/this.width*2-1,-py/this.height*2+1),this.camera);return this.raycaster.intersectObjects([this.board.station],true).some(h=>h.object.isMesh)?'beer':null;}
  zoom(direction){this.zoomFactor=Math.max(.82,Math.min(1.4,(this.zoomFactor||1)+direction*.08));this.updateCamera();}
  panFor(x,y){return Math.max(-.85,Math.min(.85,this.projectPoint(x,y).x/(this.width||1)*1.7-.85));}
  draw(state,view){
    if(this.disabled||!state)return;
    try{
      this.resize();this.board.update(state,view,this.camera,performance.now()/1000);this.renderer.render(this.board.scene,this.camera);
      if(this.renderer.getContext().isContextLost()||this.renderer.info.render.calls<1)throw new Error('Der Browser hat kein 3D-Bild gezeichnet.');
      if(!this.hasRendered){this.hasRendered=true;document.querySelector('#visualstatus').textContent='3D AKTIV · PERSPEKTIVISCHE VOGELKAMERA';document.querySelector('#graphics-warning').hidden=true;}
    }catch(error){
      this.disabled=true;this.canvas.hidden=true;document.querySelector('#viewmode').value='2d';document.querySelector('#viewmode').disabled=true;
      for(const id of ['camera-left','camera-right','camera-reset','camera-near','camera-far','quality'])document.getElementById(id).disabled=true;
      document.querySelector('#visualstatus').textContent='2D-ERSATZANSICHT · 3D-RENDERFEHLER';const warning=document.querySelector('#graphics-warning');warning.hidden=false;warning.textContent='Der 3D-Renderer ist ausgefallen. Du siehst nur 2D. Grund: '+error.message;console.warn('3D-Renderfehler:',error.message);
    }
  }
  rotate(direction){this.azimuth+=direction*Math.PI/12;this.updateCamera();}
  reset(){const preset=this.defaultView||defaultViewSettings();this.azimuth=preset.azimuth;this.zoomFactor=preset.zoom;this.updateCamera();}
  setQuality(high){this.renderer.shadowMap.enabled=high;this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,high?1.8:1.1));this.renderer.setSize(this.width,this.height,false);}
}

if(typeof document!=='undefined'){
  const status=document.querySelector('#visualstatus');
  try{
    const world=new GardenWorld(document.querySelector('#world3d'));window.gardenWorld=world;status.textContent='3D INITIALISIERT · BILD WIRD AUFGEBAUT';
    document.querySelector('#camera-near').onclick=()=>world.zoom(1);document.querySelector('#camera-far').onclick=()=>world.zoom(-1);document.querySelector('#camera-left').onclick=()=>world.rotate(-1);document.querySelector('#camera-right').onclick=()=>world.rotate(1);document.querySelector('#camera-reset').onclick=()=>world.reset();document.querySelector('#quality').onchange=e=>world.setQuality(e.target.value==='high');
    document.querySelector('#viewmode').onchange=e=>{world.disabled=e.target.value==='2d';document.querySelector('#world3d').hidden=world.disabled;for(const id of ['camera-left','camera-right','camera-reset','camera-near','camera-far','quality'])document.getElementById(id).disabled=world.disabled;document.querySelector('#graphics-warning').hidden=true;document.querySelector('#graphics-warning').textContent='Du siehst die 2D-Übersicht. Für die räumliche Welt oben 3D-Garten wählen.';status.textContent=world.disabled?'2D · TAKTISCHE ÜBERSICHT':'3D AKTIV · PERSPEKTIVISCHE VOGELKAMERA';};
    document.querySelector('#viewmode').value=world.defaultView.mode;document.querySelector('#viewmode').onchange({target:document.querySelector('#viewmode')});
    world.canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();world.disabled=true;document.querySelector('#world3d').hidden=true;document.querySelector('#graphics-warning').hidden=false;document.querySelector('#graphics-warning').textContent='3D wurde vom Browser unterbrochen. Aktuell läuft nur die 2D-Ersatzansicht.';status.textContent='2D-ERSATZANSICHT · WEBGL UNTERBROCHEN';});
  }catch(error){document.querySelector('#world3d').hidden=true;document.querySelector('#viewmode').value='2d';document.querySelector('#viewmode').disabled=true;for(const id of ['camera-left','camera-right','camera-reset','camera-near','camera-far','quality'])document.getElementById(id).disabled=true;document.querySelector('#graphics-warning').hidden=false;document.querySelector('#graphics-warning').textContent='3D ist in diesem Browser nicht gestartet. Du siehst ausdrücklich nur die 2D-Ersatzansicht. Öffne die Spieladresse in einem aktuellen Safari, Chrome oder Firefox mit WebGL 2. Grund: '+error.message;status.textContent='2D-ERSATZANSICHT · WEBGL NICHT VERFÜGBAR';console.warn('3D-Ansicht nicht verfügbar:',error.message);}
}
