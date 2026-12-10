import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const loading = document.querySelector('#loading');
const message = document.querySelector('#message');
const cameraBtn = document.querySelector('#cameraBtn');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7ad);
scene.fog = new THREE.FogExp2(0x9bb7ad, 0.012);

const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, 0.1, 450);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdcebdc, 0x344a3c, 1.8));
const sun = new THREE.DirectionalLight(0xffe6bd, 2.2);
sun.position.set(-35,65,25); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024);
scene.add(sun);

const groundGeo = new THREE.PlaneGeometry(420,420,70,70);
groundGeo.rotateX(-Math.PI/2);
const pos = groundGeo.attributes.position;
for(let i=0;i<pos.count;i++){
  const x=pos.getX(i), z=pos.getZ(i);
  pos.setY(i, Math.sin(x*.035)*1.5 + Math.cos(z*.04)*1.2 + Math.sin((x+z)*.025)*.8);
}
groundGeo.computeVertexNormals();
const ground = new THREE.Mesh(groundGeo,new THREE.MeshStandardMaterial({color:0x536d4c,roughness:1}));
ground.receiveShadow=true; scene.add(ground);

const player = new THREE.Group(); scene.add(player);
const bodyMat = new THREE.MeshStandardMaterial({color:0x647b72,roughness:.8});
const skinMat = new THREE.MeshStandardMaterial({color:0xc99c78,roughness:.9});
const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.34,.72,4,8),bodyMat); torso.position.y=1.05; torso.castShadow=true; player.add(torso);
const head = new THREE.Mesh(new THREE.SphereGeometry(.25,16,12),skinMat); head.position.y=1.72; head.castShadow=true; player.add(head);
const hair = new THREE.Mesh(new THREE.SphereGeometry(.265,16,10,0,Math.PI*2,0,Math.PI*.62),new THREE.MeshStandardMaterial({color:0x342b28})); hair.position.y=1.78; player.add(hair);
const legMat = new THREE.MeshStandardMaterial({color:0x403f35});
for(const x of [-.16,.16]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.48,3,7),legMat);leg.position.set(x,.35,0);leg.castShadow=true;player.add(leg)}

function tree(x,z,s=1){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,4,7),new THREE.MeshStandardMaterial({color:0x594333,roughness:1}));
 trunk.position.y=2;trunk.castShadow=true;g.add(trunk);
 for(let i=0;i<4;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry(2.15-i*.24,3.2,8),new THREE.MeshStandardMaterial({color:[0x294c3b,0x345b43,0x3c6749][i%3],roughness:1}));crown.position.y=4+i*.75;crown.castShadow=true;g.add(crown)}
 scene.add(g);
}
for(let i=0;i<125;i++){const a=Math.random()*Math.PI*2,r=12+Math.random()*165;tree(Math.cos(a)*r,Math.sin(a)*r,.65+Math.random()*.8)}
// scattered stones and luminous plants
for(let i=0;i<75;i++){
 const a=Math.random()*Math.PI*2,r=5+Math.random()*150,x=Math.cos(a)*r,z=Math.sin(a)*r;
 const stone=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+Math.random()*.65,0),new THREE.MeshStandardMaterial({color:0x68756b,roughness:1}));
 stone.position.set(x,.25,z);stone.rotation.set(Math.random(),Math.random(),Math.random());stone.castShadow=true;scene.add(stone);
}
for(let i=0;i<42;i++){
 const a=Math.random()*Math.PI*2,r=5+Math.random()*100,x=Math.cos(a)*r,z=Math.sin(a)*r;
 const bloom=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),new THREE.MeshBasicMaterial({color:0xb8e6a1}));
 bloom.position.set(x,.65,z);scene.add(bloom);
 const light=new THREE.PointLight(0x9bdc9a,.55,4);light.position.copy(bloom.position);scene.add(light);
}

let firstPerson=false, yaw=0, moveX=0, moveY=0, walking=0;
function updateCamera(){
 if(firstPerson){camera.position.set(player.position.x,player.position.y+1.62,player.position.z);camera.rotation.set(0,yaw,0)}
 else {const offset=new THREE.Vector3(Math.sin(yaw)*6,3.1,Math.cos(yaw)*6);camera.position.copy(player.position).add(offset);camera.position.y+=1.2;camera.lookAt(player.position.x,player.position.y+1.1,player.position.z)}
}
cameraBtn.addEventListener('click',()=>{firstPerson=!firstPerson;cameraBtn.textContent='Kamera: '+(firstPerson?'1. osoba':'3. osoba');updateCamera()});

const joy=document.querySelector('#joystick'),stick=document.querySelector('#stick');
let active=false, pointerId=null;
function joyMove(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=34,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max}moveX=dx/max;moveY=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`}
joy.addEventListener('pointerdown',e=>{active=true;pointerId=e.pointerId;joy.setPointerCapture(pointerId);joyMove(e)});
joy.addEventListener('pointermove',e=>{if(active&&e.pointerId===pointerId)joyMove(e)});
function joyEnd(){active=false;moveX=0;moveY=0;stick.style.transform='translate(0,0)'}
joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 const speed=7.2;
 if(Math.abs(moveX)+Math.abs(moveY)>.08){
   const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
   const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
   const dir=forward.multiplyScalar(-moveY).add(right.multiplyScalar(moveX)).normalize();
   player.position.addScaledVector(dir,speed*dt);
   player.rotation.y=Math.atan2(dir.x,dir.z);
   walking+=dt*9; torso.position.y=1.05+Math.sin(walking)*.035;
   message.textContent='Les dýcha. Objavuj jeho tajomstvá…';
 } else {torso.position.y=1.05;message.textContent='Dotkni sa joysticku a vykroč do lesa.'}
 updateCamera();
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
setTimeout(()=>{loading.style.opacity='0';setTimeout(()=>loading.remove(),900)},1200);

if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
