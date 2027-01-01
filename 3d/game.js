import * as T from './three.module.min.js';
const $=id=>document.getElementById(id),play=$('play');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),PI=Math.PI,rand=Math.random;
let seed=517;
function fixed(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(72,1,.025,90);
const gpu=new T.WebGLRenderer({canvas:play,antialias:true,powerPreference:'high-performance'});
gpu.shadowMap.enabled=true;
gpu.shadowMap.type=T.PCFSoftShadowMap;
gpu.shadowMap.autoUpdate=false;
gpu.setPixelRatio(Math.min(1.65,devicePixelRatio));
scene.background=new T.Color(0xcde3f1);
scene.fog=new T.FogExp2(0xd7ddda,.028);
const sky=new T.HemisphereLight(0xfff9ee,0xbdc4c7,1.65);scene.add(sky);
const sun=new T.DirectionalLight(0xffedd0,2.45);sun.position.set(-5,8,4);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.05,far:29});
sun.shadow.normalBias=.009;sun.shadow.bias=-.0002;
scene.add(sun);
function resize(){
 const w=play.clientWidth,h=play.clientHeight;
 gpu.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
}
addEventListener('resize',resize);resize();
function canvas(w,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 return c.getContext('2d',{willReadFrequently:true});
}
function texture(ctx,rx=1,ry=1){
 const tex=new T.CanvasTexture(ctx.canvas);tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(rx,ry);
 tex.anisotropy=Math.min(8,gpu.capabilities.getMaxAnisotropy());return tex;
}
const materials=new Map();
function mat(c){
 if(c?.isMaterial)return c;
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.8}));
 return materials.get(c);
}
const geo={cube:new T.BoxGeometry(),round:new T.SphereGeometry(1,12,8),pole:new T.CylinderGeometry(1,1,1,18),leaf:new T.IcosahedronGeometry(1,1)};
const groups=new Map(),hits=[],blocks=[];
function item(shape,c,x,y,z,w,h,d,ax=0,ay=0,az=0){
 const m=mat(c);
 if(!groups.has(m))groups.set(m,new Map());
 const set=groups.get(m);if(!set.has(shape))set.set(shape,[]);
 const matrix=new T.Matrix4().compose(v(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(ax,ay,az)),v(w,h,d));
 set.get(shape).push(matrix);
}
function bake(){
 for(const [material,set] of groups)for(const [shape,list] of set){
  const mesh=new T.InstancedMesh(geo[shape],material,list.length);
  list.forEach((q,i)=>mesh.setMatrixAt(i,q));
  mesh.castShadow=mesh.receiveShadow=true;
  scene.add(mesh);hits.push(mesh);
 }
 groups.clear();
}
const box=(...args)=>item('cube',...args);
const pole=(c,x,y,z,r,h)=>item('pole',c,x,y,z,r,h,r);
const orb=(c,x,y,z,r,s=r,t=r)=>item('round',c,x,y,z,r,s,t);
function picture(ctx,x,y,z,w,h,turn=0,glow=0){
 const map=texture(ctx),panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:glow}));
 panel.position.set(x,y,z);panel.rotation.y=turn;panel.receiveShadow=true;
 scene.add(panel);hits.push(panel);return panel;
}
function sign(a,b,title,subtitle=''){
 const c=canvas(1024,224);
 c.fillStyle=a;c.fillRect(0,0,1024,224);c.strokeStyle=b;c.lineWidth=3;c.strokeRect(10,10,1004,204);
 c.fillStyle=b;c.textAlign='center';c.textBaseline='middle';c.font='bold 122px Georgia,serif';
 c.fillText(title,512,subtitle?92:118,944);
 if(subtitle){c.font='bold 27px Helvetica,Arial';c.fillText(subtitle,512,180,950)}
 return c;
}
function slice(i){
 const c=canvas(512);c.drawImage(atlas,i%3*512+5,Math.floor(i/3)*512+5,502,502,0,0,512,512);return c;
}
function surface(ctx,rx=1,ry=1,tint=0xffffff){
 const map=texture(ctx,rx,ry);
 return new T.MeshStandardMaterial({map,color:tint,roughness:.87,bumpMap:map,bumpScale:.009});
}
const atlas=new Image();
const jade=0x163c32,green=0x225544,cream=0xf2deac,steel=0x475354,black=0x172624;
function buildStreet(){
 const brick=surface(slice(0),3,2),glass=surface(slice(1)),concrete=surface(slice(3),1,1,0xddddda);
 const pavement=surface(slice(4),15,5),upper=surface(slice(2),1,1),shutter=surface(slice(5),1,1);
 box(pavement,0,-.223,6,52,.18,12.5);
 for(const z of [4.97,5.13])box(0xe7b449,0,-.129,z,44,.004,.068);
 for(let j=-5;j<6;j++){
  box(0xf3e9d2,j*4,-.128,3.63,1.65,.006,.055);
  box(0xf3e9d2,j*4,-.128,7.89,1.65,.006,.055);
 }
 for(let i=0;i<10;i++)box(0xe7e4db,6.35,-.126,2.48+.68*i,2.48,.008,.34);
 box(0x665f50,0,-.11,1,46,.14,2.04);
 for(let side of [-1,1])for(let n=0;n<14;n++){
  box(concrete,side*(2.04+1.58*n),-.066,.96,1.572,.131,1.912);
 }
 box(concrete,0,-.066,.099,2.494,.131,.192);
 box(concrete,0,-.069,1.865,2.494,.13,.122);
 for(let i=-15;i<=15;i++)box(concrete,1.34*i,-.085,1.994,1.333,.162,.132);
 // Building fronts, fire escapes and the other side of the street.
 for(const facing of [1,-1])for(let i=-3;i<=3;i++){
  const x=i*6.4,z=facing===1?0:11.5;
  box(upper,x,7.28,z-facing*2.54,6.38,8.06,5.02);
  box(cream,x,3.28,z+facing*.05,6.4,.15,.4);
  box(brick,x,1.61,z-facing*2.5,6.4,3.22,4.94);
  if(!i&&facing===1)continue;
  box(i%2===0?glass:shutter,x,1.17,z,5.37,2.34,.08);
  box(i%2?0x354340:0x992b22,x,2.84,z+facing*.3,5.89,.4,.78);
  const names=['HARDWARE','LUNA CAFÉ','SHOE REPAIR','MARTIN’S','LAUNDRY','MERCADO','FRANK’S'];
  picture(sign(i%2?'#384744':'#912f22','#ffeac8',names[i+3]),x,2.84,z+facing*.7,4.22,.37,facing===1?0:PI);
  for(const dx of [-2.72,2.72])box(cream,x+dx,1.19,z+.03*facing,.1,2.37,.18);
 }
 box(concrete,0,-.08,10.31,44,.16,2.42);
 // Recessed glass, jambs, toe kicks and transom.
 for(const s of [-1,1]){
  const x=1.7*s;
  box(jade,x,1.18,.012,1.94,2.34,.09);
  box(glass,x,1.355,.064,1.77,1.67,.04);
  box(green,x,.48,.098,1.96,.076,.16);
  box(cream,x,1.86,.093,1.85,.029,.03);
  box(jade,x,1.36,.102,.045,1.7,.045);
  box(brick,2.96*s,1.55,.01,.51,3.09,.23);
  box(cream,2.96*s,.15,.11,.61,.3,.23);
  box(jade,.683*s,1.255,.03,.13,2.51,.23);
 }
 box(0x112820,0,1.2,.01,1.26,2.4,.12);
 box(green,0,1.16,.073,1.18,2.32,.079);
 box(glass,0,1.374,.115,1.01,1.56,.027);
 box(jade,0,.31,.113,1.01,.412,.032);
 box(0x8f825f,0,.06,.142,1.18,.088,.03);
 box(0x9a832e,-.478,1.035,.176,.043,.365,.068);
 box(steel,0,.019,.129,1.31,.038,.128);
 picture(sign('#13382d','#ffe7b8','147'),0,2.29,.15,.45,.17);
 picture(sign('#90261b','#ffe9c5','OPEN'),0,1.469,.139,.51,.198,.012,.25);
 // A striped green canvas awning and raised fascia.
 for(let n=0;n<23;n++){
  const x=(n-11)*.26;
  box(n%2?green:cream,x,2.7,.66,.261,.048,1.24,.32);
  box(n%2?green:cream,x,2.42,1.247,.261,.18,.04);
 }
 box(jade,0,2.92,.21,6.12,.96,.27);
 picture(sign('#123e32','#ffe9b5','ORTIZ  BODEGA','FRESH  PRODUCE     •     GROCERIES     •     DELI'),0,2.93,.355,5.93,.86,0,.15);
 // Produce racks leave the entire four-square-metre work area open.
 const apple=[0x8ea931,0xeb7c11,0xb03216,0xe5bf36,0x94b938,0xc53813];
 for(let s of [-1,1]){
  const x=s*1.967;
  blocks.push([x-.70,x+.70,.09,1.06]);
  for(let dx of [-.663,.663])for(let z of [.25,.975])box(jade,x+dx,.41,z,.073,.82,.068);
  for(let j=0;j<3;j++){
   const y=.284+j*.27,z=.877-j*.27,c=j%2?0xb47e45:0x9e6638;
   box(c,x,y,z,1.38,.235,.31);
   box(0x60412b,x,y+.007,z+.16,1.36,.03,.012);
   box(0xd4a366,x,y+.125,z+.16,1.4,.032,.024);
   for(let k=0;k<15;k++)for(let q=0;q<3;q++){
    const a=x+(k-7)*.087+fixed()*.013,h=y+.148+.024*fixed(),d=z+(q-1)*.086;
    orb(apple[j+(s>0?3:0)],a,h,d,.046,.046+fixed()*.01,.046);
    if((k+q)%3===0)orb(0x426120,a+.009,h+.045,d,.019,.008,.012);
   }
   picture(sign('#202f29','#f9edcd',['99¢','$1.25','$2'][j]),x,y+.03,z+.183,.255,.11);
  }
 }
 // Brass tap, pipe and couplings at the right pier.
 pole(0x8a5730,2.925,1.41,.24,.028,2.84);
 for(let y of [.32,.87,1.8,2.13])pole(0x91724e,2.925,y,.24,.041,.052);
 box(0x987446,2.925,.77,.352,.069,.082,.24);box(0xbd4331,2.925,.853,.388,.151,.035,.041);
 for(let i=0;i<6;i++)box(0x33362f,3.6+i*.038,-.127,2.18,.021,.01,.254);
 // Street lamps and irregular tree crowns cast shadows onto the walk.
 for(let j=-2;j<=2;j++){
  const a=4.97+j*8,z=8.92;
  pole(steel,a,2.07,z,.061,4.18);pole(steel,a,.47,z,.095,.94);
  box(steel,a,4.10,z-.57,.064,.066,1.15);box(0xe0dfcd,a,4.03,z-1.14,.28,.14,.48);
  pole(0x60412b,a-2,1.5,10,.21,3);
  for(let n=0;n<28;n++)item('leaf',[0x60853f,0x465f32,0x819645][n%3],a-2+fixed()*2.7-1.35,3.65+fixed()*1.8,10+fixed()*2.24-1.12,.92,.84,.95,fixed(),fixed());
 }
 for(let x of [-4.6,4.7]){
  blocks.push([x-.18,x+.18,1.41,1.85]);pole(0x972e1d,x,.33,1.65,.115,.66);
  for(let y of [.063,.52,.644])pole(0xc64829,x,y,1.65,.147,.052);
  orb(0xbe472c,x,.672,1.65,.123,.101,.123);
  box(0xa53521,x,.425,1.65,.4,.146,.13);
 }
 bake();gpu.shadowMap.needsUpdate=true;
}


// One centimetre in the material and one centimetre in the scene use the same scale.
const width=600,height=384,ppm=240,area=width*height;
const pavement=canvas(width,height),paint=pavement.createImageData(width,height);
const amount=new Float32Array(area),hardness=new Float32Array(area),damp=new Float32Array(area);
const dirty=new Uint8ClampedArray(area*3),bare=new Uint8ClampedArray(area*3);
const gumSpots=[[-.88,.49],[-.37,1.52],[.08,.78],[.80,.54],[.72,1.39]];
const gums=[],specks=[];
let slab,surfaceTex,done=0,highlight=false,oldHighlight=false,workChanged=true;
function stainMap(){
 const soil=canvas(width,height);
 soil.fillStyle='#604e36';soil.fillRect(0,0,width,height);
 const layer=canvas(width,height);
 for(let scale of [10,24,55,140,280]){
  const c=canvas(scale,Math.ceil(scale*.64));let patch=c.createImageData(c.canvas.width,c.canvas.height);
  for(let k=0;k<patch.data.length;k+=4){
   const a=fixed()*255;patch.data[k]=a;patch.data[k+1]=a;patch.data[k+2]=a;patch.data[k+3]=255;
  }
  c.putImageData(patch,0,0);soil.globalAlpha=scale===10?.55:.22;
  soil.drawImage(c.canvas,0,0,width,height);
 }
 soil.globalAlpha=1;
 for(let i=0;i<430;i++){
  const x=fixed()*width,y=fixed()*height,r=fixed()**4*16+1;
  soil.fillStyle=i%3?'#22160a68':'#3e350e72';soil.beginPath();soil.ellipse(x,y,r*.8,r,0,0,PI*2);soil.fill();
  if(r>7)for(let j=0;j<9;j++)soil.fillRect(x+fixed()*r*3-r*1.5,y+fixed()*r*3-r*1.5,1.8,1.8);
 }
 const grey=soil.getImageData(0,0,width,height).data;
 layer.drawImage(slice(3).canvas,0,0,width,height);
 const base=layer.getImageData(0,0,width,height).data;
 for(let i=0;i<area;i++){
  const x=i%width,y=Math.floor(i/width),edge=Math.min(x,width-x,y,height-y);
  const seam=Math.min(Math.abs(x-width/2),Math.abs(y-height/2),edge);
  const grime=clamp(grey[i*4]/255+.23*(fixed()-.5)-.23*Math.exp(-edge/26),.07,.85);
  const s=seam<1?.38:seam===1?.73:seam===2?1.10:1;
  hardness[i]=.46+grime*.82;
  for(let k=0;k<3;k++){
   const c=base[i*4+k]*s;
   bare[3*i+k]=c*(k===2?1.08:1.03);
   dirty[3*i+k]=c*(.10+grime*.51)*[1.05,1.03,.84][k]+fixed()*11;
  }
  paint.data[4*i+3]=255;
 }
 surfaceTex=texture(pavement);surfaceTex.minFilter=T.LinearFilter;surfaceTex.generateMipmaps=false;
 const groundMat=new T.MeshStandardMaterial({map:surfaceTex,bumpMap:texture(slice(3)),bumpScale:.015,roughness:.8});
 slab=new T.Mesh(new T.PlaneGeometry(2.5,1.6),groundMat);
 slab.rotation.x=-PI/2;slab.position.set(0,.001,1);slab.receiveShadow=true;scene.add(slab);
 hits.unshift(slab);
 for(const [x,z] of gumSpots){
  const piece=new T.Mesh(new T.SphereGeometry(1,18,9),new T.MeshStandardMaterial({color:0xbb6c65,roughness:.65}));
  piece.scale.set(.058,.012,.043);piece.rotation.y=fixed()*PI;
  piece.position.set(x,.006,z);piece.receiveShadow=true;piece.castShadow=true;scene.add(piece);gums.push(piece);
 }
}
function repaint(now){
 if(!workChanged&&highlight===oldHighlight)return;
 const out=paint.data;
 let drying=false;
 for(let i=0;i<area;i++){
  const t=amount[i],k=i*4,j=i*3;
  if(highlight&&t<1){
   out[k]=255;out[k+1]=28;out[k+2]=100;continue;
  }
  const wet=clamp((damp[i]-now)*.56);
  if(wet>0)drying=true;
  const wash=t*t*(3-2*t);
  for(let q=0;q<3;q++){
   const a=dirty[j+q]+(bare[j+q]-dirty[j+q])*wash;
   out[k+q]=a*(1-wet*.21)+wet*(q===2?13:2);
  }
 }
 for(const p of gums)p.material.emissive.setHex(highlight?0xffcc17:0x000000);
 pavement.putImageData(paint,0,0);surfaceTex.needsUpdate=true;workChanged=drying;oldHighlight=highlight;
}
let lastHit=null;
function wash(hit,dt,now){
 const a=lastHit||hit,b=hit;
 const u=(a.x+1.25)*ppm,o=(a.z-.2)*ppm,end=(b.x+1.25)*ppm,bot=(b.z-.2)*ppm;
 const dx=end-u,dz=bot-o,len2=dx*dx+dz*dz;
 const radius=.15*ppm,frames=Math.max(1,Math.sqrt(len2)/radius);
 const left=Math.max(0,Math.floor(Math.min(u,end)-radius)),top=Math.max(0,Math.floor(Math.min(o,bot)-radius));
 const right=Math.min(width,Math.ceil(Math.max(u,end)+radius)),bottom=Math.min(height,Math.ceil(Math.max(o,bot)+radius));
 const bx=(player.x+1.25)*ppm,bz=(player.z-.2)*ppm;
 let lifted=0;
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
  const i=y*width+x,t=len2>0?clamp(((x-u)*dx+(y-o)*dz)/len2):0;
  const f=1-((x-u-dx*t)**2+(y-o-dz*t)**2)/(radius*radius);
  if(f<=0)continue;
  const range=Math.hypot(x-bx,y-bz)/ppm;
  if(range>=1.5)continue;
  damp[i]=now+1.8;
  const pressure=clamp(1.5-range),max=pressure===1?1:.78*pressure;
  const before=amount[i];
  if(before>=max)continue;
  const val=Math.min(max,before+dt*17*hardness[i]*clamp(f*2)*pressure/frames);
  amount[i]=val>.95&&max===1?1:val;
  const delta=amount[i]-before;lifted+=delta;done+=delta;
 }
 lastHit=hit.clone();workChanged=true;
 return lifted;
}
function scrape(hit){
 for(const g of gums){
  if(!g.visible||Math.hypot(g.position.x-player.x,g.position.z-player.z)>.5||g.position.distanceTo(hit)>.128)continue;
  g.visible=false;gpu.shadowMap.needsUpdate=true;
  if(!gums.some(p=>p.visible))swapTool();
  return true;
 }
 return false;
}
function remainingGum(){return gums.reduce((sum,p)=>sum+Number(p.visible),0)}
function updateJob(){
 const n=remainingGum();
 if(done!==area&&area-done<area*.00028){
  amount.fill(1);done=area;workChanged=true;
 }
 const pct=Math.floor(92*done/area+8*(5-n)/5);
 $('progress').style.transform='scaleX('+pct/100+')';
 $('pct').textContent=pct+'%';
 $('gum').textContent=n===0?'Gum removed':n===1?'1 piece of gum':n+' pieces of gum';
 if(done===area&&!n&&!finished){finished=true;showDialog(true)}
}


// Build the pressure gun in camera space, with the muzzle aligned to the actual hit.
const hand=new T.Group(),gun=new T.Group(),scraper=new T.Group();
cam.add(hand);hand.add(gun,scraper);scene.add(cam);
function fitted(parent,geometry,c,x,y,z){
 const obj=new T.Mesh(geometry,mat(c));parent.add(obj);obj.position.set(x,y,z);return obj;
}
const brass=new T.MeshStandardMaterial({color:0xc79039,metalness:.5,roughness:.32});
const iron=new T.MeshStandardMaterial({color:0x93a7a9,metalness:.45,roughness:.25});
function buildTools(){
 const rubber=0x222a2c,amber=0xf7b638;
 function tube(at,end,r,color,r2=r,n=28){
  const part=fitted(gun,new T.CylinderGeometry(r2,r,end-at,n),color,0,0,-(at+end)/2);
  part.rotation.x=-PI/2;
 }
 tube(-.08,.066,.059,rubber,.046);
 tube(.058,.19,.043,amber,.033,12);
 tube(.185,.245,.035,rubber,.021,12);
 for(let i=0;i<6;i++)tube(.08+i*.016,.085+i*.016,.046-i*.0012,rubber);
 tube(.24,.39,.015,iron);
 tube(.38,.412,.021,brass,.021,6);
 tube(.402,.451,.018,0x252b2c);
 for(let i=0;i<4;i++)tube(.405+i*.011,.409+i*.011,.019,rubber);
 tube(.45,.47,.017,brass,.012);
 tube(.468,.481,.012,amber,.014);
 tube(.48,.484,.010,black);
 fitted(scraper,new T.BoxGeometry(.068,.034,.235),0x282a28,0,0,-.07);
 fitted(scraper,new T.BoxGeometry(.075,.036,.035),amber,0,0,-.173);
 fitted(scraper,new T.BoxGeometry(.172,.012,.126),iron,0,0,-.243);
 fitted(scraper,new T.BoxGeometry(.175,.003,.013),0xe3ebed,0,0,-.312);
}
const particleCount=330,positions=new Float32Array(particleCount*3),sizes=new Float32Array(particleCount),opacity=new Float32Array(particleCount);
const mistGeo=new T.BufferGeometry();
for(const [label,array,count] of [['position',positions,3],['size',sizes,1],['alpha',opacity,1]])mistGeo.setAttribute(label,new T.BufferAttribute(array,count).setUsage(T.DynamicDrawUsage));
const mist=new T.Points(mistGeo,new T.ShaderMaterial({
 vertexShader:`attribute float size;attribute float alpha;varying float a;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p;gl_PointSize=clamp(size/(-p.z),1.,110.);a=alpha;}`,
 fragmentShader:`varying float a;void main(){vec2 p=gl_PointCoord*2.-1.;float d=max(0.,1.-dot(p,p));gl_FragColor=vec4(.85,.95,1.,d*d*a);}`,
 transparent:true,depthWrite:false,blending:T.AdditiveBlending
}));
mist.frustumCulled=false;scene.add(mist);
const jets=new T.BufferGeometry(),lines=new Float32Array(84*6);
jets.setAttribute('position',new T.BufferAttribute(lines,3).setUsage(T.DynamicDrawUsage));
const stream=new T.LineSegments(jets,new T.LineBasicMaterial({color:0xbce9ff,transparent:true,opacity:.40,depthWrite:false,blending:T.AdditiveBlending}));
stream.frustumCulled=false;scene.add(stream);
function toolPose(distance,spray,time){
 gun.visible=!scraping;scraper.visible=scraping;
 const aspect=clamp(cam.aspect,.65,1.35);
 hand.position.set(.155*aspect+(spray?.0012*Math.sin(time*52):0),-.141,-.235);
 hand.quaternion.setFromUnitVectors(v(0,0,-1),v(0,0,-Math.max(.9,distance)).sub(hand.position).normalize());
 if(scraping){
  hand.position.set(.124,-.12,-.28);
  hand.rotation.set(.15,.27,.32);
 }
}
function sprayFX(hit,dt){
 const origin=gun.localToWorld(v(0,0,-.484));
 const axis=hit.point.clone().sub(origin),side=v(1,0,0).applyQuaternion(cam.quaternion);
 const up=axis.clone().cross(side).normalize();
 for(let i=0;i<84;i++){
  const t=rand()**1.8,e=Math.min(1,t+.09+rand()*.45),a=rand()*PI*2,r=rand()**1.5*.135;
  const flow=axis.clone().addScaledVector(side,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r);
  origin.clone().addScaledVector(flow,t).toArray(lines,i*6);
  origin.clone().addScaledVector(flow,e).toArray(lines,i*6+3);
 }
 for(let i=0;i<14;i++){
  const vel=v(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(2.8);
  vel.addScaledVector(hit.normal,1.7+rand()*1.4);
  specks.push({pos:hit.point.clone(),vel,life:.12+rand()*.25,puff:i<3});
 }
 if(specks.length>particleCount)specks.splice(0,specks.length-particleCount);
 jets.attributes.position.needsUpdate=true;
}
function particles(dt){
 let count=0;
 for(let i=specks.length-1;i>=0;i--){
  const p=specks[i];p.life-=dt;
  if(p.life<=0||p.pos.y<-.16){specks.splice(i,1);continue}
  p.vel.y-=dt*9.81;p.pos.addScaledVector(p.vel,p.puff?dt*.3:dt);
  p.pos.toArray(positions,count*3);sizes[count]=p.puff?98:6;
  opacity[count++]=p.life*(p.puff?.5:3);
 }
 for(let a of Object.values(mistGeo.attributes))a.needsUpdate=true;
 mistGeo.setDrawRange(0,count);
}

// Filtered airflow, surface splash and a low electric motor. No audio files.
let ac,master,air,impact,pump,filter,enabled=true,lastAudio=0;
function soundInit(){
 if(!enabled)return;
 try{
  if(ac){if(ac.state==='suspended')ac.resume();return}
  ac=new (window.AudioContext||window.webkitAudioContext)();
  master=ac.createGain();master.gain.value=.55;master.connect(ac.destination);
  function channel(){let a=ac.createGain();a.gain.value=0;a.connect(master);return a}
  air=channel();impact=channel();pump=channel();
  const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  const b=buf.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=rand()*2-1;
  function hiss(type,f,q,target){
   const s=ac.createBufferSource(),a=ac.createBiquadFilter();s.buffer=buf;s.loop=true;
   a.type=type;a.frequency.value=f;a.Q.value=q;s.connect(a);a.connect(target);s.start();return a;
  }
  filter=hiss('lowpass',2900,.32,air);
  hiss('bandpass',620,.8,impact);hiss('bandpass',4700,.65,air);
  for(const hz of [103,205,308]){
   const o=ac.createOscillator();o.frequency.value=hz;
   const amp=ac.createGain();amp.gain.value=hz===103?.69:.17;
   o.connect(amp);amp.connect(pump);o.start();
  }
 }catch{ac=null}
}
function level(a,n,t){a.gain.setTargetAtTime(n,ac.currentTime,t)}
function sound(on,dirt,speed){
 if(!ac||!master)return;
 if(on&&ac.currentTime-lastAudio<.045)return;
 lastAudio=ac.currentTime;
 level(air,on?.34:0,on?.025:.047);
 level(impact,on?.43+.28*dirt+.13*rand():0,.055);
 level(pump,on?.09:0,on?.07:.12);
 if(on)filter.frequency.setTargetAtTime(2700+500*dirt+speed*.31+rand()*270,ac.currentTime,.08);
}
$('audio').onclick=()=>{
 enabled=!enabled;$('audio').setAttribute('aria-pressed',String(enabled));
 $('audio').title=enabled?'Mute sound':'Enable sound';
 $('audio').querySelector('span').textContent=enabled?'On':'Off';if(enabled)soundInit();
 if(master)level(master,enabled?.55:0,.03);
 play.focus({preventScroll:true});
};



const player={x:0,z:2.7,yaw:0,pitch:-.5};
const keys=new Set(),ray=new T.Raycaster(),direction=v();
let started=false,finished=false,down=false,mp=false,fp=false,turning=false,focus=false,mouseRequested=false;
let scraping=false,filling=false,tank=12,velocity=0,stride=0,usingWater=false,previous=0;
let previousLook=-.48,drag=null,savedNote='',noteUntil=0;
function say(msg,seconds=1.7){
 savedNote=msg;noteUntil=performance.now()/1000+seconds;
}
function view(){
 if(finished)return;
 down=!down;
 if(down){previousLook=player.pitch;player.pitch=-PI/2}
 else player.pitch=previousLook;
 lastHit=null;$('view').classList.toggle('on',down);
 $('view').firstElementChild.textContent=down?'Look ahead':'Look down';
}
function aim(dx,dy){
 if(down||finished||$('modal').open)return;
 player.yaw-=dx*.00225;player.pitch=clamp(player.pitch-dy*.00225,-PI/2,1.34);
}
function swapTool(){
 if(finished||filling)return;
 scraping=!scraping;lastHit=null;
 $('swap').classList.toggle('on',scraping);
 $('swap').firstElementChild.textContent=scraping?'Washer':'Scraper';
 $('action').textContent=scraping?'Scrape':'Spray';
 $('tool').textContent=scraping?'Hand scraper':'Round nozzle';
}
function refill(){
 if(finished||filling||tank>=12)return;
 filling=true;lastHit=null;mp=false;keys.delete('Space');
}
function move(dt){
 const side=+keys.has('KeyD')-keys.has('KeyA'),forward=+keys.has('KeyW')-keys.has('KeyS');
 if(!down)aim(655*dt*(+keys.has('ArrowRight')-keys.has('ArrowLeft')),540*dt*(+keys.has('ArrowDown')-keys.has('ArrowUp')));
 const step=dt*1.65/Math.max(1,Math.hypot(side,forward));
 const ca=Math.cos(player.yaw),sa=Math.sin(player.yaw);
 const clear=(x,z)=>!blocks.some(([a,b,c,d])=>x>a-.07&&x<b+.07&&z>c-.07&&z<d+.07);
 const x=clamp(player.x+(ca*side-sa*forward)*step,-6.75,6.75);
 const z=clamp(player.z-(ca*forward+sa*side)*step,.245,5.95);
 if(clear(x,player.z))player.x=x;
 if(clear(player.x,z))player.z=z;
 velocity+=(Number(!!(side||forward))-velocity)*Math.min(1,dt*12);stride+=dt*velocity*10;
 cam.position.set(player.x,1.54-clamp((player.z-1.97)*6)*.132+Math.sin(stride)*velocity*.012,player.z);
 cam.rotation.set(player.pitch,player.yaw,0,'YXZ');cam.updateMatrixWorld();
}
function reset(){
 Object.assign(player,{x:0,z:2.8,yaw:0,pitch:-.52});
 finished=false;down=false;scraping=false;filling=false;tank=12;lastHit=null;
 amount.fill(0);damp.fill(0);done=0;workChanged=true;specks.length=0;
 keys.clear();mp=highlight=focus=false;noteUntil=0;velocity=stride=0;
 $('action').textContent='Spray';
 for(let p of gums)p.visible=true;
 $('view').classList.remove('on');$('swap').classList.remove('on');
 $('view').firstElementChild.textContent='Look down';$('swap').firstElementChild.textContent='Scraper';
 $('tool').textContent='Round nozzle';
 gpu.shadowMap.needsUpdate=true;
 updateJob();
}
function clearInput(){
 keys.clear();mp=highlight=turning=false;drag=null;lastHit=null;usingWater=false;stream.visible=false;sound(false,0,0);
}
function showDialog(complete){
 clearInput();
 if(document.pointerLockElement===play)document.exitPointerLock();
 const modal=$('modal');
 modal.querySelector('h2').textContent=complete?'Sidewalk complete':'Restart this job?';
 modal.querySelector('p').textContent=complete?'4 m² washed  ·  $100 earned  ·  +1 prestige':'This will reset the sidewalk and your backpack.';
 $('confirm').textContent=complete?'Wash again':'Restart';$('cancel').hidden=complete;
 modal.showModal();
}
$('confirm').onclick=()=>{$('modal').close();reset();play.focus()};
$('cancel').onclick=()=>{$('modal').close();play.focus()};
$('modal').oncancel=e=>{if(finished)e.preventDefault()};
$('restart').onclick=()=>showDialog(false);
$('refill').onclick=refill;$('swap').onclick=swapTool;$('view').onclick=view;
$('inspect').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);highlight=true};
$('inspect').onlostpointercapture=()=>highlight=false;
document.addEventListener('pointerlockchange',()=>{
 fp=document.pointerLockElement===play;
 if(!fp)clearInput();
});
function fallback(){say('Drag with the right mouse button to look around.',3)}
document.addEventListener('pointerlockerror',fallback);
play.oncontextmenu=e=>e.preventDefault();
play.onpointerdown=e=>{
 if(!started||finished)return;
 play.focus({preventScroll:true});soundInit();focus=true;
 if(e.button===2||e.pointerType==='touch'){
  turning=true;drag=[e.clientX,e.clientY];play.setPointerCapture(e.pointerId);
  if(e.pointerType!=='touch')return;
 }else if(e.button===0&&!fp){
  try{play.requestPointerLock()?.catch(fallback)}catch{fallback()}
 }
 if(e.button===0)mp=true;
};
document.addEventListener('pointermove',e=>{
 if(fp)aim(e.movementX,e.movementY);
 else if(turning&&drag){aim(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY]}
});
function release(e){if(e.button===0||e.type==='pointercancel')mp=false;turning=false;drag=null}
document.addEventListener('pointerup',release);document.addEventListener('mouseup',release);document.addEventListener('pointercancel',release);
document.addEventListener('keydown',e=>{
 if(!started||e.ctrlKey||e.metaKey||e.altKey||finished||$('modal').open)return;
 if(!['KeyW','KeyA','KeyS','KeyD','Space','KeyV','KeyH','KeyR','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return;
 e.preventDefault();if(e.repeat)return;focus=true;keys.add(e.code);
 if(e.code==='Space')soundInit();
 if(e.code==='KeyV')view();
 if(e.code==='KeyH')highlight=true;
 if(e.code==='KeyE')swapTool();
 if(e.code==='KeyR')refill();
});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyH')highlight=false});
addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',clearInput);
function contact(){
 cam.getWorldDirection(direction);
 ray.set(cam.position,direction);ray.far=5;
 const q=down?ray.intersectObject(slab,false)[0]||ray.intersectObjects(hits,false)[0]:ray.intersectObjects(hits,false)[0];
 if(!q)return null;
 const normal=q.object===slab?v(0,1,0):q.face.normal.clone();
 if(q.object!==slab){
  const m=new T.Matrix4();
  if(q.object.isInstancedMesh)q.object.getMatrixAt(q.instanceId,m);
  normal.transformDirection(m.premultiply(q.object.matrixWorld));
 }
 // A round spray can overlap a slab even when its centre crosses the edge.
 const target=q.object===slab||Math.abs(q.point.y)<.008&&normal.y>.99&&
   Math.hypot(Math.max(0,Math.abs(q.point.x)-1.25),Math.max(0,Math.abs(q.point.z-1)-.8))<.15;
 return {target,point:q.point,distance:q.distance,normal,
  range:Math.hypot(player.x-q.point.x,player.z-q.point.z)};
}
function update(dt,time){
 move(dt);
 const input=mp||keys.has('Space');
 const hit=contact(),onWalk=hit?.target,dist=hit?.range??Infinity;
 const close=dist<=.5,inRange=dist<1.5;
 const spray=input&&!filling&&!scraping&&tank>0&&!!hit;
 let lifted=0,notice='';
 if(input&&!filling){
  if(!onWalk)notice='Aim at the sidewalk outside Ortiz';
  else if(!inRange||scraping&&!close)notice='Walk closer · V to look down';
  else if(!close)notice='Partial wash · Move closer for a full clean';
 }
 if(spray){
  const t=Math.min(tank,dt);
  tank=Math.max(0,tank-t);
  if(onWalk&&inRange)lifted=wash(hit.point,t,time);
 }
 if(!spray||!onWalk||!inRange)lastHit=null;
 if(input&&scraping&&onWalk&&close&&scrape(hit.point))say('Gum removed',.65);
 if(filling){
  tank=clamp(tank+dt*7.5,0,12);
  if(tank>=12)filling=false;
 }
 if(spray||usingWater)sound(spray,clamp(lifted/260),0);
 usingWater=spray;
 toolPose(hit?.distance||4,spray,time);
 stream.visible=spray;
 if(spray)sprayFX(hit,dt);
 particles(dt);
 if(input)updateJob();
 repaint(time);
 $('water').style.transform='scaleX('+tank/12+')';
 $('remaining').textContent=Math.ceil(tank/12*100)+'%';
 $('refill').disabled=filling||tank>=12;
 $('kind').textContent=filling?'Refilling':'Backpack';
 $('center').hidden=!focus||highlight;
 if(filling)notice='Refilling backpack…';
 else if(!tank&&!scraping)notice='Backpack empty · R to refill';
 else if(!focus)notice='Walk forward with W  ·  V to look down';
 else if(!notice&&time<noteUntil)notice=savedNote;
 else if(!notice&&done===area&&remainingGum())notice='Press E for the scraper · Hold over gum';
 if(highlight)notice='';
 if($('status').textContent!==notice)$('status').textContent=notice;
}
let lastView='';
function frame(ms){
 const dt=clamp((ms-previous)/1000,0,.06);previous=ms;
 if(!$('modal').open&&!finished){
  const active=mp||keys.size||usingWater||filling||velocity>.001||workChanged||specks.length||highlight!==oldHighlight;
  const viewKey=[player.yaw,player.pitch,play.width,play.height,scraping,focus].join(',');
  if(active||viewKey!==lastView){
   update(dt,ms/1000);gpu.render(scene,cam);lastView=active?'':viewKey;
  }else if(savedNote&&ms/1000>=noteUntil){
   savedNote='';update(0,ms/1000);
  }
 }
 requestAnimationFrame(frame);
}
async function start(){
 atlas.src='./street.webp';await atlas.decode();
 buildStreet();stainMap();buildTools();reset();started=true;play.focus({preventScroll:true});requestAnimationFrame(frame);
}
start().catch(error=>{$('status').textContent='Street could not load. Open in a browser with WebGL enabled.';console.error(error)});

