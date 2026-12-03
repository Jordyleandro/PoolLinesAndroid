import * as THREE from 'three';

const SAVE_KEY = 'brainrot-thief-3d-save-v1';
let savedState = {};
try { savedState = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {}; } catch { savedState = {}; }
const collectedCoins = new Set(Array.isArray(savedState.collectedCoins) ? savedState.collectedCoins : []);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91d8f5);
scene.fog = new THREE.Fog(0x91d8f5, 28, 75);
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, .1, 140);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.querySelector('#game').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe8f7ff,0x557044,2));
const sun = new THREE.DirectionalLight(0xffffff,2.2); sun.position.set(-10,18,8); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);

const mat=(color,roughness=.8)=>new THREE.MeshStandardMaterial({color,roughness});
const grass=mat(0x72bd52), darkGrass=mat(0x4b963e), pathMat=mat(0xd6b77b), wood=mat(0x8b572e), roof=mat(0x6542a6), white=mat(0xffffff);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),grass); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
const path=new THREE.Mesh(new THREE.PlaneGeometry(8,70),pathMat); path.rotation.x=-Math.PI/2; path.position.set(0,.012,0); path.receiveShadow=true; scene.add(path);
function block(x,y,z,sx,sy,sz,material){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
// Bordes luminosos y marcas que dan profundidad al camino
const laneEdge=mat(0xf6d58a,.55), laneDash=mat(0xfff1c2,.65);
for (const x of [-4.05,4.05]) {
  const edge=new THREE.Mesh(new THREE.BoxGeometry(.09,.035,70),laneEdge);
  edge.position.set(x,.045,0); scene.add(edge);
}
for(let z=-32;z<35;z+=5){
  const dash=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,2.2),laneDash);
  dash.position.set(0,.05,z); scene.add(dash);
}
function tree(x,z){const trunk=block(x,.8,z,.45,1.6,.45,wood);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,1),mat(0x26834b));crown.position.set(x,2.1,z);crown.castShadow=true;scene.add(crown)}
for(let i=0;i<28;i++){const z=-30+i*2.3;tree(-8-(i%3)*1.5,z);tree(8+(i%4)*1.3,z)}
// Casas y bases
function house(x,z,color){block(x,1.1,z,5,2.2,4,mat(color));const r=new THREE.Mesh(new THREE.ConeGeometry(3.8,2.1,4),roof);r.position.set(x,3.1,z);r.rotation.y=Math.PI/4;r.castShadow=true;scene.add(r);block(x,0.9,z-2.04,1.1,1.8,.12,wood);block(x+1.5,.5,z-2.08,.65,.65,.15,mat(0x60a5fa))}
house(-13,-5,0x60a5fa);house(13,-5,0xf97316);
// Plataformas de las bases
function basePad(x,z,color){
 const pad=new THREE.Mesh(new THREE.BoxGeometry(7.2,.28,7),mat(color,.62));
 pad.position.set(x,.12,z); pad.castShadow=true; pad.receiveShadow=true; scene.add(pad);
 const rim=new THREE.Mesh(new THREE.BoxGeometry(7.45,.12,7.25),mat(0xffffff,.5));
 rim.position.set(x,.055,z); scene.add(rim); pad.position.y=.22; rim.position.y=.08;
}

basePad(-13,-5,0x4c9ce8); basePad(13,-5,0xf28b48);
// Zonas de base claramente visibles, con letreros y portales decorativos
function sign(x,z,label,color){
 const board=block(x,2.35,z,4.8,.9,.18,mat(color,.42));
 const postMat=mat(0x3b2b24);
 block(x-1.85,1.05,z,.16,2.1,.16,postMat); block(x+1.85,1.05,z,.16,2.1,.16,postMat);
 const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=128;
 const ctx=canvas.getContext('2d'); ctx.fillStyle='#101827'; ctx.fillRect(0,0,512,128);
 ctx.font='bold 54px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle='#ffffff'; ctx.fillText(label,256,65);
 const tex=new THREE.CanvasTexture(canvas); tex.colorSpace=THREE.SRGBColorSpace;
 const face=new THREE.Mesh(new THREE.PlaneGeometry(4.5,.72),new THREE.MeshBasicMaterial({map:tex,transparent:true}));
 face.position.set(x,2.35,z+.105); scene.add(face);
}
sign(-13,-8.7,'TU BASE',0x3b82f6); sign(13,-8.7,'BASE RIVAL',0xf97316);
// Arcos de energía y luces alrededor de las bases
function portal(x,z,color){
 const glow= new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:1.1,roughness:.3});
 for(const side of [-1,1]){
  const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,3.2,12),glow);
  pillar.position.set(x+side*2.15,1.7,z); scene.add(pillar);
 }
 const top=new THREE.Mesh(new THREE.BoxGeometry(4.5,.2,.25),glow); top.position.set(x,3.25,z); scene.add(top);
 const pad=new THREE.Mesh(new THREE.TorusGeometry(1.35,.07,10,40),glow);
 pad.rotation.x=Math.PI/2; pad.position.set(x,.22,z+1.3); scene.add(pad);
}
portal(-13,-10,0x38bdf8); portal(13,-10,0xfb923c);
// Faroles de jardín con luz visible
for(const [x,z] of [[-6,-7],[6,-7],[-6,-17],[6,-17],[-10,5],[10,5]]){
 block(x,1.35,z,.12,2.7,.12,mat(0x334155));
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),new THREE.MeshStandardMaterial({color:0xfff1a6,emissive:0xffcf55,emissiveIntensity:1.5}));
 lamp.position.set(x,2.8,z); scene.add(lamp);
}

for(let i=0;i<10;i++){const x=(i%2?1:-1)*(4.5+Math.random()*2);const z=-22+i*4.4;block(x,.15,z,1.4,.3,1.4,darkGrass)}

// CINTA TRANSPORTADORA central: las criaturas desfilan para que puedas comprarlas.
const beltMat=mat(0x263449,.48), beltTop=mat(0x111827,.35), beltRail=mat(0xfacc15,.4);
block(0,.12,-10,5.8,.28,31,beltMat);
block(0,.275,-10,5.35,.06,30,beltTop);
for(const x of [-2.82,2.82]){
 block(x,.48,-10,.18,.55,31,beltRail);
 for(const z of [-24,-17,-10,-3,4]){
  const roller=new THREE.Mesh(new THREE.CylinderGeometry(.23,.23,5.2,16),mat(0x64748b,.35));
  roller.rotation.z=Math.PI/2;roller.position.set(x<0?x+.12:x-.12,.34,z);scene.add(roller);
 }
}
const beltMarks=[];
for(let z=-24;z<=4;z+=2.2){
 const mark=new THREE.Mesh(new THREE.BoxGeometry(.18,.035,1.05),mat(0xf8fafc,.5));
 mark.position.set(0,.32,z);scene.add(mark);beltMarks.push(mark);
}

// Jugador low-poly
const player=new THREE.Group();scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.72,4,8),mat(0x2563eb));body.position.y=.9;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),mat(0xffd4a3));head.position.y=1.65;head.castShadow=true;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),mat(0x3b2418));hair.scale.y=.48;hair.position.set(0,1.88,0);player.add(hair);
// Brazos y piernas articulados para animar el movimiento.
const limbMat=mat(0x2563eb), skinMat=mat(0xffd4a3), shoeMat=mat(0x172554);
function makeLimb(x,y,length,material,width=.17){
 const pivot=new THREE.Group(); pivot.position.set(x,y,0); player.add(pivot);
 const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(width,length,.0,8),material);
 mesh.position.y=-length*.43; mesh.castShadow=true; pivot.add(mesh);
 return pivot;
}
const leftArm=makeLimb(-.48,1.35,.58,skinMat,.13);
const rightArm=makeLimb(.48,1.35,.58,skinMat,.13);
const leftLeg=makeLimb(-.2,.55,.58,limbMat,.16);
const rightLeg=makeLimb(.2,.55,.58,limbMat,.16);
for(const leg of [leftLeg,rightLeg]){
 const shoe=new THREE.Mesh(new THREE.BoxGeometry(.3,.16,.42),shoeMat);
 shoe.position.set(0,-.5,.08); shoe.castShadow=true; leg.add(shoe);
}
player.position.set(0,0,8);

const creatures=[];
const creatureMaterials = {
  yellow: mat(0xffd52a), yellowLight: mat(0xffed75), brown: mat(0x75401e),
  cream: mat(0xe8c69a), creamLight: mat(0xf5dfbd), dark: mat(0x20202a),
  cyan: mat(0x3bd7e8), blue: mat(0x2563eb), orange: mat(0xff842b),
  white: mat(0xffffff), green: mat(0x239b52), greenLight: mat(0x4cc76a),
  pink: mat(0xff6fb5), red: mat(0xd94b43), gold: mat(0xffdf55)
};
function addPart(parent, geometry, material, position, scale, rotation) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  if (scale) mesh.scale.set(...scale);
  if (rotation) mesh.rotation.set(...rotation);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function addEyes(parent, y, z, spacing=.2, size=.105) {
  for (const x of [-spacing, spacing]) {
    addPart(parent,new THREE.SphereGeometry(size,12,10),creatureMaterials.white,[x,y,z]);
    addPart(parent,new THREE.SphereGeometry(size*.48,10,8),creatureMaterials.dark,[x,y,z+size*.72]);
    addPart(parent,new THREE.SphereGeometry(size*.18,8,8),creatureMaterials.white,[x-size*.2,y+size*.22,z+size]);
  }
}
function makeBanana(g) {
  addPart(g,new THREE.CapsuleGeometry(.42,.92,8,14),creatureMaterials.yellow,[0,1.02,0],[.78,1.05,.72],[0,0,-.22]);
  addPart(g,new THREE.ConeGeometry(.18,.42,10),creatureMaterials.brown,[-.2,1.94,.02],[1,1,1],[0,0,-.38]);
  addPart(g,new THREE.ConeGeometry(.15,.28,10),creatureMaterials.brown,[.18,.18,0],[1,1,1],[0,0,Math.PI+.3]);
  addPart(g,new THREE.CapsuleGeometry(.11,.45,4,8),creatureMaterials.yellowLight,[-.35,.52,.08],[.8,1,.7],[0,0,-.5]);
  addPart(g,new THREE.CapsuleGeometry(.11,.45,4,8),creatureMaterials.yellowLight,[.35,.52,.08],[.8,1,.7],[0,0,.5]);
  addEyes(g,1.25,.48,.17,.105);
  addPart(g,new THREE.BoxGeometry(.18,.055,.04),creatureMaterials.dark,[0,.99,.57]);
  for (const x of [-.25,.25]) addPart(g,new THREE.BoxGeometry(.22,.16,.34),creatureMaterials.blue,[x,.16,.08]);
  addPart(g,new THREE.TorusGeometry(.24,.045,8,18),creatureMaterials.orange,[0,1.75,-.08],[1,1,1],[Math.PI/2,0,0]);
}
function makeCapybara(g) {
  addPart(g,new THREE.SphereGeometry(.62,16,12),creatureMaterials.cream,[0,.78,0],[1.2,.82,1]);
  addPart(g,new THREE.SphereGeometry(.43,16,12),creatureMaterials.creamLight,[0,1.35,.25],[.92,.9,.86]);
  for (const x of [-.28,.28]) addPart(g,new THREE.SphereGeometry(.13,10,8),creatureMaterials.cream,[x,1.68,.2],[1,.75,.8]);
  addPart(g,new THREE.SphereGeometry(.28,12,10),creatureMaterials.cream,[0,1.18,.58],[1,.72,.75]);
  addPart(g,new THREE.SphereGeometry(.105,10,8),creatureMaterials.dark,[0,1.24,.79]);
  addEyes(g,1.47,.58,.19,.085);
  addPart(g,new THREE.SphereGeometry(.12,10,8),creatureMaterials.pink,[0,1.08,.77],[1,.45,.6]);
  for (const x of [-.35,.35]) addPart(g,new THREE.CylinderGeometry(.09,.12,.35,8),creatureMaterials.cream,[x,.22,.02]);
  const halo=addPart(g,new THREE.TorusGeometry(.82,.055,8,32),creatureMaterials.cyan,[0,1.9,0],[1,1,1],[Math.PI/2,0,0]);
  halo.userData.spin=true;
  addPart(g,new THREE.SphereGeometry(.13,10,8),creatureMaterials.gold,[.72,2.02,0]);
  addPart(g,new THREE.SphereGeometry(.1,10,8),creatureMaterials.white,[-.68,1.98,0]);
}
function makeDuck(g) {
  addPart(g,new THREE.SphereGeometry(.57,16,12),creatureMaterials.cyan,[0,.75,0],[1,.95,.9]);
  addPart(g,new THREE.SphereGeometry(.39,14,12),creatureMaterials.cyan,[0,1.42,.12]);
  addPart(g,new THREE.BoxGeometry(.48,.2,.35),creatureMaterials.orange,[0,1.25,.52]);
  addEyes(g,1.5,.45,.18,.09);
  for (const x of [-.55,.55]) addPart(g,new THREE.SphereGeometry(.28,12,10),creatureMaterials.blue,[x,.8,0],[1.2,.4,.75],[0,0,x<0?-.25:.25]);
  addPart(g,new THREE.CylinderGeometry(.25,.32,.48,12),creatureMaterials.red,[0,.85,-.58],[1,1,1],[Math.PI/2,0,0]);
  addPart(g,new THREE.SphereGeometry(.17,10,8),creatureMaterials.gold,[0,1.13,-.84]);
  for (const x of [-.23,.23]) addPart(g,new THREE.BoxGeometry(.16,.12,.24),creatureMaterials.orange,[x,.15,.08]);
  addPart(g,new THREE.TorusGeometry(.75,.04,8,24),creatureMaterials.gold,[0,.12,0],[1,1,1],[Math.PI/2,0,0]);
}
function makeCactus(g) {
  addPart(g,new THREE.CylinderGeometry(.42,.5,1.45,12),creatureMaterials.green,[0,.95,0]);
  addPart(g,new THREE.SphereGeometry(.42,12,10),creatureMaterials.green,[0,1.66,0],[1,.55,1]);
  for (const side of [-1,1]) {
    addPart(g,new THREE.CylinderGeometry(.14,.17,.58,10),creatureMaterials.green,[side*.53,.94,0],[1,1,1],[0,0,side*.72]);
    addPart(g,new THREE.CylinderGeometry(.13,.15,.38,10),creatureMaterials.green,[side*.72,1.18,0],[1,1,1],[0,0,side*.15]);
  }
  addEyes(g,1.45,.39,.18,.09);
  addPart(g,new THREE.BoxGeometry(.2,.045,.035),creatureMaterials.dark,[0,1.19,.48]);
  for (let i=0;i<9;i++) {
    const a=i*Math.PI*2/9;
    addPart(g,new THREE.ConeGeometry(.035,.16,5),creatureMaterials.cream,[Math.cos(a)*.43, .85+(i%3)*.35, Math.sin(a)*.43],[1,1,1],[Math.cos(a)*.8,0,Math.sin(a)*.8]);
  }
  addPart(g,new THREE.SphereGeometry(.22,10,8),creatureMaterials.pink,[0,1.98,0]);
  for (let i=0;i<5;i++) {
    const a=i*Math.PI*2/5;
    addPart(g,new THREE.SphereGeometry(.12,8,8),creatureMaterials.pink,[Math.cos(a)*.2,1.98+Math.sin(a)*.2,0]);
  }
  addPart(g,new THREE.SphereGeometry(.09,8,8),creatureMaterials.gold,[0,1.98,.12]);
}
function creature(name,x,z,color,price,type) {
  const g=new THREE.Group();
  g.position.set(x,0,z);
  if(type==='banana') makeBanana(g);
  if(type==='capy') makeCapybara(g);
  if(type==='duck') makeDuck(g);
  if(type==='cactus') makeCactus(g);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.85,.045,8,28),mat(color));
  ring.rotation.x=Math.PI/2;
  ring.position.y=.12;
  g.add(ring);
  scene.add(g);
  // Cartel flotante de nombre y precio, siempre sobre la criatura.
  const labelCanvas=document.createElement('canvas');
  labelCanvas.width=640; labelCanvas.height=160;
  const ctx=labelCanvas.getContext('2d');
  ctx.fillStyle='rgba(12,20,35,.94)';
  ctx.beginPath(); ctx.roundRect(8,8,624,144,28); ctx.fill();
  ctx.strokeStyle='#facc15'; ctx.lineWidth=7; ctx.stroke();
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.font='bold 34px Arial'; ctx.fillStyle='#ffffff'; ctx.fillText(name,320,55,580);
  ctx.font='bold 38px Arial'; ctx.fillStyle='#fde047'; ctx.fillText('🪙 '+price,320,111);
  const labelTexture=new THREE.CanvasTexture(labelCanvas);
  labelTexture.colorSpace=THREE.SRGBColorSpace;
  const label=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTexture,transparent:true,depthWrite:false}));
  label.scale.set(3.25,.82,1); label.position.set(0,2.85,0); scene.add(label);
  creatures.push({group:g,name,price,income:Math.max(1,Math.round(price/50)),owned:false,ring,label,laneZ:z,laneSpeed:.85+Math.random()*.22,type});
}
creature('BANANITO TURBO',0,-22,0xffdf37,50,'banana');
creature('CAPYBARA CÓSMICO',0,-15,0x3bd7e8,100,'capy');
creature('PATO REACTOR',0,-8,0x65d8e8,150,'duck');
creature('CACTUS VELOZ',0,-1,0xff6fb5,200,'cactus');

const rivalCrew=[];
[0,1].forEach((idx)=>{
 const source=creatures[idx];
 const copy=source.group.clone(true);
 copy.position.set(13+(idx===0?-.85:.85),.42,-5+(idx===0?-.7:.7));
 copy.scale.setScalar(.58);
 scene.add(copy);
 rivalCrew.push({group:copy,name:source.name,stolen:false});
});


let balance = Number.isFinite(savedState.balance) ? Math.max(0, savedState.balance) : 0;
let owned = 0;
let incomeClock=0;
let totalIncome=0;
const incomeLabel=document.querySelector('#income');
const savedCreatures = new Set(Array.isArray(savedState.ownedCreatures) ? savedState.ownedCreatures : []);
const basePositions = [[-13.7,-5],[-12.5,-5],[-11.3,-5],[-13.7,-3.8]];
creatures.forEach((c, i) => {
  if (savedCreatures.has(c.name)) {
    c.owned = true;
    c.group.position.set(basePositions[owned][0], .2, basePositions[owned][1]);
    c.group.scale.setScalar(.58);
    c.label.visible=false;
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
const keys={};const joy={forward:false,back:false,left:false,right:false,sprint:false};let vertical=0,onGround=true;
const coinLabel=document.querySelector('#coins'),toast=document.querySelector('#toast'),objective=document.querySelector('#objective');
const nearby=document.querySelector('#nearby'),interactButton=document.querySelector('#interact');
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
function getNearbyCreature(maxDistance=3.4){let nearest=null,d=maxDistance;for(const c of creatures){if(c.owned)continue;const dist=player.position.distanceTo(c.group.position);if(dist<d){d=dist;nearest=c}}return nearest;}
function interact(){const rival=rivalCrew.find(r=>!r.stolen&&player.position.distanceTo(r.group.position)<3.1);if(rival){rival.stolen=true;rival.group.position.set(-13.8+((owned)%3)*1.35,.42,-5+Math.floor((owned)/3)*1.25);rival.group.scale.setScalar(.58);owned++;balance+=25;coinLabel.textContent=balance;objective.textContent='Criaturas en tu base: '+owned+'/4';saveGame();say('¡Robaste '+rival.name+' de la base rival! +25 monedas');return;}const nearest=getNearbyCreature(3.1);if(nearest){if(balance>=nearest.price){balance-=nearest.price;nearest.owned=true;nearest.label.visible=false;owned++;nearest.group.position.set(-13.8+((owned-1)%3)*1.35,.42,-5+Math.floor((owned-1)/3)*1.25);nearest.group.scale.setScalar(.58);coinLabel.textContent=balance;saveGame();say('¡'+nearest.name+' ahora es tuyo!');objective.textContent='Criaturas en tu base: '+owned+'/4'}else say('Necesitas '+nearest.price+' monedas para comprar '+nearest.name)}else say('Acércate a una criatura para interactuar.')}
window.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')interact();if(e.code==='Space'&&onGround){vertical=7;onGround=false}});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
// Controles táctiles Android: capturar el puntero y soltar desde cualquier zona.
const moveButtons = document.querySelectorAll('[data-move]');
moveButtons.forEach(button => {
  const direction = button.dataset.move;
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    joy[direction] = true;
    try { button.setPointerCapture(event.pointerId); } catch {}
  });
  button.addEventListener('contextmenu', event => event.preventDefault());
});
function releaseMovement(event) {
  moveButtons.forEach(button => {
    if (button.hasPointerCapture?.(event.pointerId)) {
      try { button.releasePointerCapture(event.pointerId); } catch {}
    }
  });
  ['forward','back','left','right'].forEach(direction => { joy[direction] = false; });
}
window.addEventListener('pointerup', releaseMovement);
window.addEventListener('pointercancel', releaseMovement);
window.addEventListener('blur', () => {
  Object.keys(joy).forEach(direction => { joy[direction] = false; });
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) Object.keys(joy).forEach(direction => { joy[direction] = false; });
});
document.querySelector('#jump').addEventListener('pointerdown',()=>{if(onGround){vertical=7;onGround=false}});
document.querySelector('#interact').addEventListener('pointerdown',interact);
const sprintButton=document.querySelector('#sprint');
sprintButton.addEventListener('click',()=>{
 joy.sprint=!joy.sprint;
 sprintButton.classList.toggle('active',joy.sprint);
 sprintButton.textContent=joy.sprint?'CORRIENDO':'CORRER';
});
document.querySelector('#adminBtn').onclick=()=>document.querySelector('#adminPanel').classList.remove('hidden');
document.querySelector('#closeAdmin').onclick=()=>document.querySelector('#adminPanel').classList.add('hidden');
let last=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;
 let z=(keys.s||keys.arrowdown||joy.back?1:0)-(keys.w||keys.arrowup||joy.forward?1:0);let x=(keys.d||keys.arrowright||joy.right?1:0)-(keys.a||keys.arrowleft||joy.left?1:0);
 const dir=new THREE.Vector3(x,0,z);
 const moving=dir.lengthSq()>0;
 const sprinting=!!(keys.shift||joy.sprint);
 if(moving){
  dir.normalize();
  player.position.addScaledVector(dir,(sprinting?11:7)*dt);
  player.rotation.y=Math.atan2(dir.x,dir.z);
 }
 const walkSwing=moving?Math.sin(now * (sprinting ? .018 : .012)):0;
 leftArm.rotation.x=walkSwing*.72;
 rightArm.rotation.x=-walkSwing*.72;
 leftLeg.rotation.x=-walkSwing*.62;
 rightLeg.rotation.x=walkSwing*.62;
 body.position.y=.9+(moving?Math.abs(walkSwing)*.045:0);
 head.position.y=1.65+(moving?Math.abs(walkSwing)*.025:0);
 player.position.x=THREE.MathUtils.clamp(player.position.x,-18,18);player.position.z=THREE.MathUtils.clamp(player.position.z,-30,18);
 vertical-=18*dt;player.position.y+=vertical*dt;if(player.position.y<=0){player.position.y=0;vertical=0;onGround=true}
 for(const c of creatures){if(!c.owned){
 c.laneZ+=c.laneSpeed*dt;
 if(c.laneZ>5)c.laneZ=-25;
 c.group.position.x=Math.sin(now*.001+c.price)*.12;
 c.group.position.z=c.laneZ;
 c.label.position.set(c.group.position.x,3.18+Math.sin(now*.002+c.price)*.10,c.group.position.z);
 c.label.visible=true;
 c.group.position.y=.34+Math.sin(now*.002+c.price)*.10;
 c.group.rotation.y=Math.sin(now*.001)*.08;
 c.ring.rotation.z+=dt*.7;
 c.group.children.forEach(part=>{if(part.userData.spin)part.rotation.z+=dt*1.1;});
}}
 for(const mark of beltMarks){mark.position.z+=dt*2.2;if(mark.position.z>5)mark.position.z=-25;}
 incomeClock+=dt;
 if(incomeClock>=1){const whole=Math.floor(incomeClock);incomeClock-=whole;const rate=creatures.filter(c=>c.owned).reduce((sum,c)=>sum+c.income,0);const earned=rate*whole;balance+=earned;totalIncome+=earned;coinLabel.textContent=balance;if(incomeLabel)incomeLabel.textContent='+'+rate+' / s';if(earned>0)saveGame();}
 for(let i=coins.length-1;i>=0;i--){const c=coins[i];c.rotation.y+=dt*2;c.position.y=.8+Math.sin(now*.003+i)*.13;if(player.position.distanceTo(c.position)<1.25){scene.remove(c);coins.splice(i,1);collectedCoins.add(c.userData.coinId);balance+=10;coinLabel.textContent=balance;saveGame();say('+10 monedas')}}
 const nearbyCreature=getNearbyCreature();
 if(nearbyCreature){nearby.textContent=nearbyCreature.name+' · '+nearbyCreature.price+' MONEDAS · CINTA';nearby.classList.add('visible');interactButton.textContent='COMPRAR';}
 else{nearby.classList.remove('visible');interactButton.textContent='USAR';}
 const target=new THREE.Vector3(player.position.x,player.position.y+2.1,player.position.z+7.2);camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(player.position.x,player.position.y+1,player.position.z-1);
 renderer.render(scene,camera)}
requestAnimationFrame(animate);
addEventListener('pagehide', saveGame);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
document.querySelector('#loading').remove();
say('¡Mundo listo! Recoge monedas y consigue criaturas.');
