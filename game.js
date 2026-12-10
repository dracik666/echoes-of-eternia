let THREE;
try {
 THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
} catch (error) {
 const loading = document.querySelector('#loading');
 if (loading) loading.innerHTML = '<div class="sigil">✧</div><h1>ECHOES OF ETERNIA</h1><p>3D knižnicu sa nepodarilo načítať. Skontroluj internetové pripojenie a obnov stránku.</p>';
 throw error;
}

const $=s=>document.querySelector(s);
const message=$('#message');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bb7ad);
scene.fog=new THREE.FogExp2(0x9bb7ad,.0105);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=true;document.body.appendChild(renderer.domElement);
// Small procedural surface textures add material detail without downloading large assets.
function makeTexture(base,kind){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d');
 ctx.fillStyle=base;ctx.fillRect(0,0,256,256);
 for(let i=0;i<2600;i++){
  const x=Math.random()*256,y=Math.random()*256;
  if(kind==='bark'){
   ctx.strokeStyle=`rgba(${Math.random()<.5?'25,17,11':'210,166,112'},${.05+Math.random()*.16})`;
   ctx.lineWidth=.5+Math.random()*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(Math.random()-.5)*5,y+8+Math.random()*34);ctx.stroke();
  }else if(kind==='ground'){
   ctx.fillStyle=`rgba(${Math.random()<.5?'22,42,18':'180,166,104'},${.035+Math.random()*.13})`;
   ctx.beginPath();ctx.ellipse(x,y,1+Math.random()*5,1+Math.random()*3,Math.random()*3,0,Math.PI*2);ctx.fill();
  }else{
   ctx.strokeStyle=`rgba(32,19,10,${.04+Math.random()*.13})`;ctx.lineWidth=1+Math.random()*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+12+Math.random()*45,y+(Math.random()-.5)*4);ctx.stroke();
  }
 }
 const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
const groundTexture=makeTexture('#526b45','ground');groundTexture.repeat.set(24,24);
const barkTexture=makeTexture('#594333','bark');
const timberTexture=makeTexture('#765238','wood');timberTexture.repeat.set(2,1);
const groundMaterial=new THREE.MeshStandardMaterial({color:0xffffff,map:groundTexture,roughness:1});
const barkMaterial=new THREE.MeshStandardMaterial({color:0xffffff,map:barkTexture,roughness:1});
const timberMaterial=new THREE.MeshStandardMaterial({color:0xffffff,map:timberTexture,roughness:.92});
scene.add(new THREE.HemisphereLight(0xe4f3e8,0x263b32,1.9));
const ambientFill=new THREE.AmbientLight(0x9bb7a5,.32);scene.add(ambientFill);
const sun=new THREE.DirectionalLight(0xffe6c6,2.25);sun.position.set(-35,65,25);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;scene.add(sun);
const terrainHeight=(x,z)=>Math.sin(x*.035)*1.5+Math.cos(z*.04)*1.2+Math.sin((x+z)*.025)*.8;
const groundGeo=new THREE.PlaneGeometry(440,440,70,70);groundGeo.rotateX(-Math.PI/2);const p=groundGeo.attributes.position;
for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);p.setY(i,terrainHeight(x,z))}
groundGeo.computeVertexNormals();const ground=new THREE.Mesh(groundGeo,groundMaterial);ground.receiveShadow=true;scene.add(ground);

const player=new THREE.Group();scene.add(player);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.72,4,8),new THREE.MeshStandardMaterial({color:0x647b72,roughness:.8}));torso.position.y=1.05;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.25,16,12),new THREE.MeshStandardMaterial({color:0xc99c78,roughness:.9}));head.position.y=1.72;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.265,16,10,0,Math.PI*2,0,Math.PI*.62),new THREE.MeshStandardMaterial({color:0x342b28}));hair.position.y=1.78;player.add(hair);
for(const x of [-.16,.16]){let leg=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.48,3,7),new THREE.MeshStandardMaterial({color:0x403f35}));leg.position.set(x,.35,0);player.add(leg)}
// Layered traveler's outfit: mantle, sleeves, leather belt and boots give the avatar a clearer fantasy silhouette.
const cloakMat=new THREE.MeshStandardMaterial({color:0x405e50,roughness:1});
const mantle=new THREE.Mesh(new THREE.SphereGeometry(.39,16,12),cloakMat);mantle.scale.set(1.18,.48,.82);mantle.position.set(0,1.48,.02);mantle.castShadow=true;player.add(mantle);
const belt=new THREE.Mesh(new THREE.CylinderGeometry(.345,.345,.105,16),new THREE.MeshStandardMaterial({color:0x765238,roughness:.9}));belt.position.y=.82;player.add(belt);
for(const x of [-.43,.43]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.43,4,8),cloakMat);arm.position.set(x,1.12,0);arm.rotation.z=x<0?-.18:.18;arm.castShadow=true;player.add(arm)}
for(const x of [-.16,.16]){const boot=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.22,3,7),new THREE.MeshStandardMaterial({color:0x302a22,roughness:.95}));boot.position.set(x,.12,.045);boot.castShadow=true;player.add(boot)}


function tree(x,z,s=1){
 let g=new THREE.Group();g.position.set(x,terrainHeight(x,z),z);g.scale.setScalar(s);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.20,.42,4.7,10),barkMaterial);trunk.position.y=2.35;trunk.castShadow=true;trunk.receiveShadow=true;g.add(trunk);
 // Broad, overlapping leaf clusters create a softer, fuller canopy than the old stacked cones.
 const palette=[0x294b38,0x355d43,0x416b4a,0x527b50,0x315640];
 for(let i=0;i<8;i++){
  const radius=.82+Math.random()*.62;
  const leaf=new THREE.Mesh(new THREE.IcosahedronGeometry(radius,2),new THREE.MeshStandardMaterial({color:palette[i%palette.length],roughness:.96}));
  const angle=i*2.399;
  leaf.position.set(Math.cos(angle)*(Math.random()*.9),3.7+Math.random()*2.1,Math.sin(angle)*(Math.random()*.9));
  leaf.scale.set(1.0,.78+Math.random()*.45,1.0);leaf.castShadow=true;leaf.receiveShadow=true;g.add(leaf);
 }
 // A few fine branch arms peek out beneath the canopy.
 for(let i=0;i<3;i++){const branch=new THREE.Mesh(new THREE.CylinderGeometry(.045,.09,1.35,6),barkMaterial);branch.position.set((i%2?1:-1)*.48,3.15+i*.12,(i<2?-.25:.25));branch.rotation.z=(i%2?-.75:.75);g.add(branch)}
 scene.add(g);return g;
}
for(let i=0;i<112;i++){let a=Math.random()*Math.PI*2,r=13+Math.random()*180;tree(Math.cos(a)*r,Math.sin(a)*r,.72+Math.random()*.95)}
for(let i=0;i<80;i++){let a=Math.random()*Math.PI*2,r=5+Math.random()*155,x=Math.cos(a)*r,z=Math.sin(a)*r;let m=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+Math.random()*.65),new THREE.MeshStandardMaterial({color:0x68756b,roughness:1}));m.position.set(x,.25,z);m.rotation.set(Math.random(),Math.random(),Math.random());m.castShadow=true;scene.add(m)}

// Rich forest undergrowth: instanced grass keeps the scene detailed while staying light enough for phones.
const grassGeo=new THREE.ConeGeometry(.055,.48,5);grassGeo.translate(0,.23,0);
const grassMat=new THREE.MeshStandardMaterial({color:0x6f9252,roughness:1,side:THREE.DoubleSide});
const grass=new THREE.InstancedMesh(grassGeo,grassMat,3200);const dummy=new THREE.Object3D();
for(let i=0;i<3200;i++){const a=Math.random()*Math.PI*2,r=4+Math.random()*150,x=Math.cos(a)*r,z=Math.sin(a)*r;dummy.position.set(x,terrainHeight(x,z)+.02,z);dummy.rotation.set((Math.random()-.5)*.18,Math.random()*Math.PI*2,(Math.random()-.5)*.22);const h=.55+Math.random()*.9;dummy.scale.set(.7+Math.random()*.7,h,.7+Math.random()*.7);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix)}
grass.instanceMatrix.needsUpdate=true;scene.add(grass);
const flowerColors=[0xd9c8e8,0xe6d69b,0xe9aeb0,0xb6d8d1];
for(let i=0;i<150;i++){const a=Math.random()*Math.PI*2,r=5+Math.random()*125,x=Math.cos(a)*r,z=Math.sin(a)*r;const stem=new THREE.Mesh(new THREE.CylinderGeometry(.012,.018,.28,5),new THREE.MeshStandardMaterial({color:0x557c43}));stem.position.set(x,terrainHeight(x,z)+.14,z);scene.add(stem);const bloom=new THREE.Mesh(new THREE.SphereGeometry(.075,8,7),new THREE.MeshStandardMaterial({color:flowerColors[i%flowerColors.length],emissive:flowerColors[i%flowerColors.length],emissiveIntensity:.08,roughness:.7}));bloom.position.set(x,terrainHeight(x,z)+.31,z);scene.add(bloom)}
// Soft fireflies drifting above the forest floor.
const fireflyGeo=new THREE.SphereGeometry(.045,7,6),fireflyMat=new THREE.MeshBasicMaterial({color:0xd9f6a0,transparent:true,opacity:.8});
const fireflies=[];for(let i=0;i<46;i++){const f=new THREE.Mesh(fireflyGeo,fireflyMat);f.position.set((Math.random()-.5)*95,1.2+Math.random()*5,(Math.random()-.5)*95);scene.add(f);fireflies.push({mesh:f,phase:Math.random()*6,speed:.4+Math.random()*.7})}


// Collectible resources are placed around the forest.
const resources=[];
const resourceDefs=[
 {type:'crystal',label:'kryštál',color:0x8fe6e2,geometry:()=>new THREE.OctahedronGeometry(.48),count:22},
 {type:'herb',label:'bylina',color:0x9bdc78,geometry:()=>new THREE.SphereGeometry(.28,9,7),count:30},
 {type:'stone',label:'kameň',color:0xb0aaa0,geometry:()=>new THREE.DodecahedronGeometry(.42),count:28}
];
for(const def of resourceDefs)for(let i=0;i<def.count;i++){
 let a=Math.random()*Math.PI*2,r=7+Math.random()*105,x=Math.cos(a)*r,z=Math.sin(a)*r;
 let mat=new THREE.MeshStandardMaterial({color:def.color,emissive:def.color,emissiveIntensity:def.type==='crystal'?.55:.12,roughness:.55});
 let mesh=new THREE.Mesh(def.geometry(),mat);mesh.position.set(x,def.type==='crystal'?.65:.35,z);mesh.castShadow=true;scene.add(mesh);
 if(def.type==='crystal'){let glow=new THREE.PointLight(def.color,.7,5);glow.position.copy(mesh.position);scene.add(glow)}
 resources.push({mesh,type:def.type,label:def.label,baseY:mesh.position.y,phase:Math.random()*6});
}
const inventory={crystal:0,herb:0,stone:0};
const campfires=[];
const huts=[];
const furnitureSets=[];

const gardenBeds=[];
const animals=[];
const animalTypes=[
 {kind:'deer',name:'Jeleň',color:0x9a7049,cost:2},
 {kind:'rabbit',name:'Zajac',color:0xc9b79b,cost:1},
 {kind:'wolf',name:'Vlk',color:0x747c80,cost:3},
 {kind:'horse',name:'Kôň',color:0x684a37,cost:4}
];
function makeAnimal(type,x,z,tamed=false){
 const d=animalTypes.find(v=>v.kind===type)||animalTypes[0],g=new THREE.Group();
 g.position.set(x,terrainHeight(x,z),z);
 const coat=new THREE.MeshStandardMaterial({color:d.color,roughness:.95});
 const dark=new THREE.MeshStandardMaterial({color:0x302a25,roughness:.9});
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.65,4,8),coat);
 body.rotation.z=Math.PI/2;body.position.y=.72;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),coat);head.position.set(0,.98,-.48);g.add(head);
 for(const [a,b] of [[-.18,-.22],[.18,-.22],[-.18,.22],[.18,.22]]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.045,.065,.52,6),dark);leg.position.set(a,.29,b);g.add(leg)}
 if(type==='deer'){for(const side of [-1,1]){const ant=new THREE.Mesh(new THREE.CylinderGeometry(.018,.035,.48,5),dark);ant.position.set(side*.13,1.35,-.48);ant.rotation.z=side*.22;g.add(ant)}}
 if(type==='rabbit'){for(const side of [-1,1]){const ear=new THREE.Mesh(new THREE.CapsuleGeometry(.05,.28,3,6),coat);ear.position.set(side*.1,1.27,-.48);g.add(ear)}}
 if(type==='horse'){const mane=new THREE.Mesh(new THREE.BoxGeometry(.2,.48,.42),dark);mane.position.set(0,1.13,-.32);g.add(mane)}
 scene.add(g);const a={type,x,z,group:g,tamed,phase:Math.random()*6};animals.push(a);return a;
}
for(let i=0;i<16;i++){const d=animalTypes[i%animalTypes.length],ang=Math.random()*Math.PI*2,r=15+Math.random()*90;makeAnimal(d.kind,Math.cos(ang)*r,Math.sin(ang)*r)}
function nearestAnimal(onlyTamed=false,type=null){let best=null,dist=5;for(const a of animals){if(onlyTamed&&!a.tamed)continue;if(type&&a.type!==type)continue;const d=Math.hypot(a.group.position.x-player.position.x,a.group.position.z-player.position.z);if(d<dist){best=a;dist=d}}return best}
function tameNearest(){const a=nearestAnimal(false);if(!a||a.tamed){message.textContent='Priblíž sa k divému zvieraťu.';return}const d=animalTypes.find(v=>v.kind===a.type);if(inventory.herb<d.cost){message.textContent=`Na skrotenie potrebuješ ${d.cost} bylín.`;return}inventory.herb-=d.cost;a.tamed=true;updateInventory();message.textContent=`${d.name} ti začal dôverovať!`;saveGame()}
function feedNearest(){const a=nearestAnimal(true);if(!a){message.textContent='Nie je tu tvoj skrotený spoločník.';return}if(inventory.herb<1){message.textContent='Na kŕmenie potrebuješ 1 bylinu.';return}inventory.herb--;updateInventory();message.textContent='Tvoj zvierací spoločník je spokojný.';saveGame()}
function mountNearest(){const a=nearestAnimal(true,'horse');if(!a){message.textContent='Najprv si skroť koňa a priblíž sa k nemu.';return}a.riding=!a.riding;message.textContent=a.riding?'Nasadla si na koňa!':'Zosadla si z koňa.';saveGame()}
function animalSaveData(){return animals.filter(a=>a.tamed).map(a=>({type:a.type,x:a.group.position.x,z:a.group.position.z}))}

function makeHut(x,z){
 const hut=new THREE.Group();hut.position.set(x,0,z);
 const wood=timberMaterial;
 const wall=new THREE.MeshStandardMaterial({color:0x806044,roughness:1});
 const roof=new THREE.MeshStandardMaterial({color:0x394b36,roughness:1});
 // Four wooden corner posts
 for(const [px,pz] of [[-1.35,-1.15],[1.35,-1.15],[-1.35,1.15],[1.35,1.15]]){
  const post=new THREE.Mesh(new THREE.BoxGeometry(.18,2.25,.18),wood);
  post.position.set(px,1.12,pz);post.castShadow=true;hut.add(post);
 }
 // Low timber walls with an open doorway at the front
 for(const [px,pz,sx,sz] of [[0,-1.15,2.7,.14],[-1.35,0,.14,2.3],[1.35,0,.14,2.3],[0,1.15,2.7,.14]]){
  const panel=new THREE.Mesh(new THREE.BoxGeometry(sx,1.25,sz),wall);
  panel.position.set(px,.72,pz);panel.castShadow=true;hut.add(panel);
 }
 const floor=new THREE.Mesh(new THREE.BoxGeometry(2.65,.12,2.25),wood);
 floor.position.y=.12;floor.receiveShadow=true;hut.add(floor);
 const roofMesh=new THREE.Mesh(new THREE.ConeGeometry(2.25,1.55,4),roof);
 roofMesh.position.y=2.65;roofMesh.rotation.y=Math.PI/4;roofMesh.scale.set(1,1,.78);roofMesh.castShadow=true;hut.add(roofMesh);
 const door=new THREE.Mesh(new THREE.BoxGeometry(.72,1.55,.12),wood);
 door.position.set(0,.82,-1.24);hut.add(door);
 scene.add(hut);huts.push({x,z,group:hut});
}
function buildHut(){
 if(inventory.stone<10||inventory.herb<8){message.textContent='Na lesný domček potrebuješ 10 kameňov a 8 bylín.';return}
 inventory.stone-=10;inventory.herb-=8;updateInventory();
 const x=player.position.x-Math.sin(yaw)*4,z=player.position.z-Math.cos(yaw)*4;
 makeHut(x,z);message.textContent='Tvoj prvý lesný domček je postavený!';saveGame();
}
$('#hutBtn').addEventListener('click',buildHut);
function buildFurnitureSet(x,z){
 const group=new THREE.Group();group.position.set(x,0,z);
 const wood=timberMaterial;
 const cloth=new THREE.MeshStandardMaterial({color:0x9b8060,roughness:1});
 // A small rustic table
 const top=new THREE.Mesh(new THREE.BoxGeometry(1.35,.14,.82),wood);top.position.set(0,.92,0);top.castShadow=true;group.add(top);
 for(const [a,b] of [[-.52,-.27],[.52,-.27],[-.52,.27],[.52,.27]]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.11,.88,.11),wood);leg.position.set(a,.45,b);leg.castShadow=true;group.add(leg)}
 // A bench beside the table
 const seat=new THREE.Mesh(new THREE.BoxGeometry(1.25,.16,.38),wood);seat.position.set(0,.52,1.05);seat.castShadow=true;group.add(seat);
 for(const a of [-.48,.48]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.12,.5,.12),wood);leg.position.set(a,.25,1.05);group.add(leg)}
 const back=new THREE.Mesh(new THREE.BoxGeometry(1.25,.48,.12),wood);back.position.set(0,.86,1.22);group.add(back);
 // A simple bedroll with a pillow
 const bed=new THREE.Mesh(new THREE.BoxGeometry(1.05,.22,1.75),cloth);bed.position.set(-1.75,.28,.05);bed.castShadow=true;group.add(bed);
 const pillow=new THREE.Mesh(new THREE.BoxGeometry(.72,.18,.38),new THREE.MeshStandardMaterial({color:0xd5c8a8}));pillow.position.set(-1.75,.48,-.55);group.add(pillow);
 scene.add(group);furnitureSets.push({x,z,group});
}
function buildFurniture(){
 if(inventory.stone<6||inventory.herb<4){message.textContent='Na nábytkovú súpravu potrebuješ 6 kameňov a 4 byliny.';return}
 inventory.stone-=6;inventory.herb-=4;updateInventory();
 const x=player.position.x-Math.sin(yaw)*4,z=player.position.z-Math.cos(yaw)*4;
 buildFurnitureSet(x,z);message.textContent='Pribudla ti drevená súprava: stôl, lavica a posteľ.';saveGame();
}
$('#furnitureBtn').addEventListener('click',buildFurniture);
function makeGardenBed(x,z,progress=0){
 const group=new THREE.Group();group.position.set(x,0,z);
 const soil=new THREE.Mesh(new THREE.BoxGeometry(2.5,.18,1.8),new THREE.MeshStandardMaterial({color:0x493728,roughness:1}));soil.position.y=.12;soil.receiveShadow=true;group.add(soil);
 const borderMat=timberMaterial;
 for(const [px,pz,sx,sz] of [[0,-.92,2.65,.13],[0,.92,2.65,.13],[-1.28,0,.13,1.9],[1.28,0,.13,1.9]]){const edge=new THREE.Mesh(new THREE.BoxGeometry(sx,.25,sz),borderMat);edge.position.set(px,.22,pz);edge.castShadow=true;group.add(edge)}
 const sprouts=[];
 for(let i=0;i<5;i++){const plant=new THREE.Group();plant.position.set(-.82+i*.41,.24,(i%2?-.28:.28));
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.025,.04,.32,6),new THREE.MeshStandardMaterial({color:0x52733d}));stem.position.y=.16;plant.add(stem);
  for(let j=0;j<3;j++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.13,7,5),new THREE.MeshStandardMaterial({color:0x6e9a4f,roughness:.9}));leaf.scale.set(1,.35,1.6);leaf.position.set((j-1)*.09,.22,(j%2?-.08:.08));leaf.rotation.z=(j-1)*.45;plant.add(leaf)}
  group.add(plant);sprouts.push(plant);
 }
 scene.add(group);gardenBeds.push({x,z,group,sprouts,progress,ready:progress>=1});
}
function buildGarden(){
 if(inventory.stone<4||inventory.herb<5){message.textContent='Na záhon potrebuješ 4 kamene a 5 bylín.';return}
 inventory.stone-=4;inventory.herb-=5;updateInventory();
 const x=player.position.x-Math.sin(yaw)*4,z=player.position.z-Math.cos(yaw)*4;
 makeGardenBed(x,z);message.textContent='Záhon je pripravený! Rastlinky dozrejú približne za minútu.';saveGame();
}
$('#gardenBtn').addEventListener('click',buildGarden);
$('#tameBtn').addEventListener('click',tameNearest);
$('#feedBtn').addEventListener('click',feedNearest);
$('#mountBtn').addEventListener('click',mountNearest);
function makeCampfire(x,z){
 const fire=new THREE.Group();fire.position.set(x,0,z);
 const stoneMat=new THREE.MeshStandardMaterial({color:0x77736a,roughness:1});
 for(let i=0;i<8;i++){const a=i*Math.PI/4;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.22,0),stoneMat);rock.position.set(Math.cos(a)*.72,.16,Math.sin(a)*.72);rock.scale.set(1,.7,1);rock.castShadow=true;fire.add(rock)}
 const woodMat=new THREE.MeshStandardMaterial({color:0x493326});
 for(let i=0;i<3;i++){const log=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,1.05,7),woodMat);log.rotation.z=Math.PI/2;log.rotation.y=i*Math.PI/3;log.position.y=.24;fire.add(log)}
 const flame=new THREE.Mesh(new THREE.ConeGeometry(.32,.95,9),new THREE.MeshBasicMaterial({color:0xff9b38,transparent:true,opacity:.88}));flame.position.y=.72;fire.add(flame);
 const glow=new THREE.PointLight(0xff8a35,2.1,13);glow.position.y=1.1;fire.add(glow);
 scene.add(fire);campfires.push({x,z,group:fire,flame,glow,phase:Math.random()*6});
}
function buildCampfire(){
 if(inventory.stone<5||inventory.crystal<3){message.textContent='Na magický táborák potrebuješ 5 kameňov a 3 kryštály.';return}
 inventory.stone-=5;inventory.crystal-=3;updateInventory();
 const x=player.position.x-Math.sin(yaw)*2.5,z=player.position.z-Math.cos(yaw)*2.5;
 makeCampfire(x,z);message.textContent='Postavila si magický táborák. Jeho svetlo zahreje les.';saveGame();
}
$('#buildBtn').addEventListener('click',buildCampfire);
function updateInventory(){ $('#crystals').textContent=inventory.crystal;$('#herbs').textContent=inventory.herb;$('#stones').textContent=inventory.stone; }
function saveGame(){const data={x:player.position.x,z:player.position.z,yaw,inventory,gameMinutes,campfires:campfires.map(f=>({x:f.x,z:f.z})),huts:huts.map(h=>({x:h.x,z:h.z})),furniture:furnitureSets.map(f=>({x:f.x,z:f.z})),gardens:gardenBeds.map(b=>({x:b.x,z:b.z,progress:b.progress})),animals:animalSaveData()};try{localStorage.setItem('eternia-save-v07',JSON.stringify(data));message.textContent='Postup uložený. Les si ťa zapamätá.'}catch(e){message.textContent='Ukladanie nie je v tomto režime dostupné.'}}
function loadGame(){try{const d=JSON.parse(localStorage.getItem('eternia-save-v07')||localStorage.getItem('eternia-save-v06')||'null');if(d){player.position.set(d.x||0,terrainHeight(d.x||0,d.z||0),d.z||0);yaw=d.yaw||0;Object.assign(inventory,d.inventory||{});gameMinutes=d.gameMinutes||480;(d.campfires||[]).forEach(f=>makeCampfire(f.x,f.z));(d.huts||[]).forEach(h=>makeHut(h.x,h.z));(d.furniture||[]).forEach(f=>buildFurnitureSet(f.x,f.z));(d.gardens||[]).forEach(b=>makeGardenBed(b.x,b.z,b.progress||0));(d.animals||[]).forEach(a=>makeAnimal(a.type,a.x,a.z,true));updateInventory();message.textContent='Tvoj predchádzajúci postup bol obnovený.'}}catch(e){}}
let gameMinutes=480;player.position.set(0,terrainHeight(0,0)+0.04,0);loadGame();updateInventory();
function collectNearest(){let nearest=null,dist=3.4;for(const r of resources){if(!r.mesh.visible)continue;let d=Math.hypot(r.mesh.position.x-player.position.x,r.mesh.position.z-player.position.z);if(d<dist){dist=d;nearest=r}}
 let ripe=null,ripeDist=3.4;for(const b of gardenBeds){if(!b.ready)continue;let d=Math.hypot(b.x-player.position.x,b.z-player.position.z);if(d<ripeDist){ripeDist=d;ripe=b}}
 if(ripe&&(!nearest||ripeDist<dist)){ripe.ready=false;ripe.progress=0;for(const plant of ripe.sprouts)plant.scale.setScalar(.45);inventory.herb+=4;updateInventory();message.textContent='Úroda zo záhona! Získala si 4 byliny.';saveGame();return}
 if(!nearest){message.textContent='V blízkosti nič na zbieranie nie je.';return}
 nearest.mesh.visible=false;inventory[nearest.type]++;updateInventory();message.textContent=`Získala si: ${nearest.label}!`;saveGame()}
$('#collectBtn').addEventListener('click',collectNearest);
$('#saveBtn').addEventListener('click',saveGame);
let firstPerson=false,yaw=0,pitch=0.16,moveX=0,moveY=0,walking=0;
function updateCamera(){
 if(firstPerson){
   camera.position.set(player.position.x,player.position.y+1.62,player.position.z);
   camera.rotation.order='YXZ';
   camera.rotation.set(pitch,yaw,0);
 }else{
   const distance=6.2;
   const horizontal=Math.cos(pitch)*distance;
   const off=new THREE.Vector3(Math.sin(yaw)*horizontal,Math.sin(pitch)*distance+1.0,Math.cos(yaw)*horizontal);
   camera.position.copy(player.position).add(off);
   camera.lookAt(player.position.x,player.position.y+1.25,player.position.z);
 }
}
$('#cameraBtn').addEventListener('click',()=>{firstPerson=!firstPerson;$('#cameraBtn').textContent='Kamera: '+(firstPerson?'1. osoba':'3. osoba');updateCamera()});
const joy=$('#joystick'),stick=$('#stick');let active=false,pointerId=null;
function joyMove(e){let r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),max=34,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max}moveX=dx/max;moveY=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`}
joy.addEventListener('pointerdown',e=>{active=true;pointerId=e.pointerId;joy.setPointerCapture(pointerId);joyMove(e)});joy.addEventListener('pointermove',e=>{if(active&&e.pointerId===pointerId)joyMove(e)});
function joyEnd(){active=false;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
// Camera look: drag anywhere on the world, not on the joystick or HUD buttons.
let lookPointer=null,lastLookX=0,lastLookY=0;
renderer.domElement.addEventListener('pointerdown',e=>{
 lookPointer=e.pointerId;lastLookX=e.clientX;lastLookY=e.clientY;
 renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove',e=>{
 if(lookPointer!==e.pointerId)return;
 const dx=e.clientX-lastLookX,dy=e.clientY-lastLookY;
 lastLookX=e.clientX;lastLookY=e.clientY;
 yaw-=dx*0.006;
 pitch=Math.max(-0.65,Math.min(0.75,pitch+dy*0.0045));
});
function endLook(e){if(lookPointer===e.pointerId)lookPointer=null}
renderer.domElement.addEventListener('pointerup',endLook);
renderer.domElement.addEventListener('pointercancel',endLook);


const clock=new THREE.Clock();let autosave=0;
function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.04);
 if(Math.abs(moveX)+Math.abs(moveY)>.08){let forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),dir=forward.multiplyScalar(-moveY).add(right.multiplyScalar(moveX)).normalize();player.position.addScaledVector(dir,7.2*dt);player.rotation.y=Math.atan2(dir.x,dir.z);walking+=dt*9;torso.position.y=1.05+Math.sin(walking)*.035}else torso.position.y=1.05;
 player.position.y=terrainHeight(player.position.x,player.position.z)+0.04;
 for(const r of resources)if(r.mesh.visible){r.mesh.position.y=r.baseY+Math.sin(performance.now()*.0018+r.phase)*.08;r.mesh.rotation.y+=dt*.45}
 for(const a of animals){const t=performance.now()*.001+a.phase;if(a.riding){a.group.position.x=player.position.x+Math.sin(yaw)*1.3;a.group.position.z=player.position.z+Math.cos(yaw)*1.3;a.group.position.y=terrainHeight(a.group.position.x,a.group.position.z)}else if(!a.tamed){a.group.position.x=a.x+Math.sin(t*.25)*.5;a.group.position.z=a.z+Math.cos(t*.22)*.5}}
 for(const f of fireflies){const t=performance.now()*.001*f.speed+f.phase;f.mesh.position.y=1.2+Math.sin(t)*.55;f.mesh.position.x+=Math.sin(t*.3)*.0015;f.mesh.material.opacity=.55+.4*(.5+.5*Math.sin(t*2));}
 for(const b of gardenBeds){if(!b.ready){b.progress=Math.min(1,b.progress+dt/58);const scale=.45+.55*b.progress;for(const plant of b.sprouts)plant.scale.setScalar(scale);if(b.progress>=1){b.ready=true;message.textContent='Záhon dozrel! Príď pozbierať úrodu.'}}}
 for(const f of campfires){const t=performance.now()*.006+f.phase;f.flame.scale.set(1+.12*Math.sin(t),.9+.22*Math.sin(t*1.7),1+.12*Math.cos(t));f.glow.intensity=1.7+.45*Math.sin(t*1.4)}
 gameMinutes=(gameMinutes+dt*1.8)%1440;let hour=Math.floor(gameMinutes/60),minute=Math.floor(gameMinutes%60);$('#clock').textContent=String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0');
 let daylight=Math.max(.16,Math.sin((gameMinutes/1440)*Math.PI*2-Math.PI/2)*.5+.5);sun.intensity=.35+daylight*2;scene.background.setHSL(.43,.16,.12+daylight*.48);scene.fog.color.copy(scene.background);$('#weather').textContent=daylight<.25?'Noc':daylight<.45?'Súmrak':'Jasno';
 updateCamera();renderer.render(scene,camera);autosave+=dt;if(autosave>20){saveGame();autosave=0}}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
setTimeout(()=>{let l=$('#loading');if(l){l.style.opacity='0';setTimeout(()=>l.remove(),900)}},1200);
addEventListener('pagehide',saveGame);
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
