import * as THREE from 'three';

const SAVE_KEY = 'brainrot-thief-3d-save-v1';
let savedState = {};
try { savedState = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {}; } catch { savedState = {}; }
const collectedCoins = new Set(Array.isArray(savedState.collectedCoins) ? savedState.collectedCoins : []);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91d8f5);
scene.fog = new THREE.Fog(0x91d8f5, 28, 75);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .1, 120);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.querySelector('#game').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe8f7ff,0x557044,2));
const sun = new THREE.DirectionalLight(0xffffff,2.2); sun.position.set(-10,18,8); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);

const mat=(color,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
const grass=mat(0x72bd52), darkGrass=mat(0x4b963e), pathMat=mat(0xd6b77b), wood=mat(0x8b572e), roof=mat(0x6542a6), white=mat(0xffffff);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),grass); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
const path=new THREE.Mesh(new THREE.PlaneGeometry(8,70),pathMat); path.rotation.x=-Math.PI/2; path.position.set(0,.012,0); scene.add(path);
function block(x,y,z,sx,sy,sz,material){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function tree(x,z){const trunk=block(x,.8,z,.45,1.6,.45,wood);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,1),mat(0x26834b));crown.position.set(x,2.1,z);crown.castShadow=true;scene.add(crown)}
for(let i=0;i<28;i++){const z=-30+i*2.3;tree(-8-(i%3)*1.5,z);tree(8+(i%4)*1.3,z)}
// Casas y bases
function house(x,z,color){block(x,1.1,z,5,2.2,4,mat(color));const r=new THREE.Mesh(new THREE.ConeGeometry(3.8,2.1,4),roof);r.position.set(x,3.1,z);r.rotation.y=Math.PI/4;r.castShadow=true;scene.add(r);block(x,0.9,z-2.04,1.1,1.8,.12,wood);block(x+1.5,.5,z-2.08,.65,.65,.15,mat(0x60a5fa))}
house(-13,-5,0x60a5fa);house(13,-5,0xf97316);
for(let i=0;i<10;i++){const x=(i%2?1:-1)*(4.5+Math.random()*2);const z=-22+i*4.4;block(x,.15,z,1.4,.3,1.4,darkGrass)}
// Jugador low-poly
const player=new THREE.Group();scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.72,4,8),mat(0x2563eb));body.position.y=.9;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),mat(0xffd4a3));head.position.y=1.65;head.castShadow=true;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),mat(0x3b2418));hair.scale.y=.48;hair.position.set(0,1.88,0);player.add(hair);
player.position.set(0,0,8);

const creatures=[];
function creature(name,x,z,color,price){const g=new THREE.Group();g.position.set(x,0,z);const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.7,1),mat(color));core.position.y=.85;core.castShadow=true;g.add(core);const eyeMat=mat(0xffffff);for(const ex of [-.23,.23]){const e=new THREE.Mesh(new THREE.SphereGeometry(.11,8,8),eyeMat);e.position.set(ex,1.02,.55);g.add(e);const p=new THREE.Mesh(new THREE.SphereGeometry(.05,8,8),mat(0x111827));p.position.set(ex,1.02,.65);g.add(p)}const ring=new THREE.Mesh(new THREE.TorusGeometry(.85,.045,6,24),mat(0xfde047));ring.rotation.x=Math.PI/2;ring.position.y=.15;g.add(ring);scene.add(g);creatures.push({group:g,name,price,owned:false,ring});}
creature('TURBO BANANITO',-4,1,0xffdf37,50);
creature('CAPYBARA GALÁCTICO',4,-5,0x9b6a43,100);
creature('PATO NUCLEAR',-3,-12,0x65d8e8,150);
creature('CACTUS VELOZ',3,-19,0x43b85a,200);

let balance = Number.isFinite(savedState.balance) ? Math.max(0, savedState.balance) : 0;
let owned = 0;
const savedCreatures = new Set(Array.isArray(savedState.ownedCreatures) ? savedState.ownedCreatures : []);
const basePositions = [[-13.7,-5],[-12.5,-5],[-11.3,-5],[-13.7,-3.8]];
creatures.forEach((c, i) => {
  if (savedCreatures.has(c.name)) {
    c.owned = true;
    c.group.position.set(basePositions[owned][0], .2, basePositions[owned][1]);
    c.group.scale.setScalar(.58);
    owned++;
  }
});
const coinPositions = [
  [-3,.8,4],[3,.8,2],[-5,.8,-4],[5,.8,-8],[-2,.8,-10],[2,.8,-15],
  [-6,.8,-18],[6,.8,-21],[0,.8,-24],[-4,.8,-27],[4,.8,-29],[-7,.8,-12],
  [7,.8,-4],[-1,.8, -2],[1,.8,7],[-5,.8,10],[5,.8,12],[0,.8,-18]
];
const coins = [];
const coinGeo = new THREE.TorusGeometry(.28,.09,8,18);
coinPositions.forEach((pos, i) => {
  if (collectedCoins.has(i)) return;
  const c = new THREE.Mesh(coinGeo,mat(0xffd43b,.3));
  c.position.set(...pos);
  c.userData.coinId = i;
  c.castShadow = true;
  scene.add(c);
  coins.push(c);
});
const keys={};const joy={forward:false,back:false,left:false,right:false};let vertical=0,onGround=true;
const coinLabel=document.querySelector('#coins'),toast=document.querySelector('#toast'),objective=document.querySelector('#objective');
coinLabel.textContent = balance;
objective.textContent = 'Criaturas en tu base: ' + owned + '/4';
function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      balance,
      ownedCreatures: creatures.filter(c => c.owned).map(c => c.name),
      collectedCoins: [...collectedCoins],
      savedAt: Date.now()
    }));
  } catch (error) {
    console.warn('No se pudo guardar el progreso local:', error);
  }
}
function say(t){toast.textContent=t;toast.style.opacity='1';clearTimeout(say.timer);say.timer=setTimeout(()=>toast.style.opacity='0',2600)}
function interact(){let nearest=null,d=2.4;for(const c of creatures){if(c.owned)continue;const dist=player.position.distanceTo(c.group.position);if(dist<d){d=dist;nearest=c}}if(nearest){if(balance>=nearest.price){balance-=nearest.price;nearest.owned=true;owned++;nearest.group.position.set(-13+(owned%3)*1.25,.2,-5+Math.floor(owned/3)*1.2);nearest.group.scale.setScalar(.58);coinLabel.textContent=balance;saveGame();say('¡'+nearest.name+' ahora es tuyo!');objective.textContent='Criaturas en tu base: '+owned+'/4'}else say('Necesitas '+nearest.price+' monedas para comprar '+nearest.name)}else say('Acércate a una criatura para interactuar.')}
window.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')interact();if(e.code==='Space'&&onGround){vertical=7;onGround=false}});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('[data-move]').forEach(b=>{const k=b.dataset.move;b.addEventListener('pointerdown',e=>{e.preventDefault();joy[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>joy[k]=false))});
document.querySelector('#jump').addEventListener('pointerdown',()=>{if(onGround){vertical=7;onGround=false}});
document.querySelector('#interact').addEventListener('pointerdown',interact);
document.querySelector('#adminBtn').onclick=()=>document.querySelector('#adminPanel').classList.remove('hidden');
document.querySelector('#closeAdmin').onclick=()=>document.querySelector('#adminPanel').classList.add('hidden');
let last=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;
 let z=(keys.w||keys.arrowup||joy.forward?1:0)-(keys.s||keys.arrowdown||joy.back?1:0);let x=(keys.d||keys.arrowright||joy.right?1:0)-(keys.a||keys.arrowleft||joy.left?1:0);
 const dir=new THREE.Vector3(x,0,z);if(dir.lengthSq()>0){dir.normalize();player.position.addScaledVector(dir,7*dt);player.rotation.y=Math.atan2(dir.x,dir.z)}
 player.position.x=THREE.MathUtils.clamp(player.position.x,-18,18);player.position.z=THREE.MathUtils.clamp(player.position.z,-30,18);
 vertical-=18*dt;player.position.y+=vertical*dt;if(player.position.y<=0){player.position.y=0;vertical=0;onGround=true}
 for(const c of creatures){if(!c.owned){c.group.position.y=.06+Math.sin(now*.002+c.group.position.x)*.12;c.group.rotation.y+=dt*.5;c.ring.rotation.z+=dt*.7}}
 for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.rotation.y+=dt*2;c.position.y=.8+Math.sin(now*.003+i)*.13;if(player.position.distanceTo(c.position)<1.25){scene.remove(c);coins.splice(i,1);collectedCoins.add(c.userData.coinId);balance+=10;coinLabel.textContent=balance;saveGame();say('+10 monedas')}}
 const target=new THREE.Vector3(player.position.x,player.position.y+1.5,player.position.z+5.8);camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(player.position.x,player.position.y+1,player.position.z-1);
 renderer.render(scene,camera)}
requestAnimationFrame(animate);
addEventListener('pagehide', saveGame);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
document.querySelector('#loading').remove();
say('¡Mundo listo! Recoge monedas y consigue criaturas.');
