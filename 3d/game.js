import {randomRun,lettering,rowCuts,spiralRoute,spotFinder} from './robot.js?v=0.1.27';
import {openScores} from './leaderboard.js?v=0.1.27';
import {customerReview,starText,openReviews,averageRating} from './reviews.js?v=0.1.27';
import {scatterDebris} from './debris.js?v=0.1.27';
import {floorBand} from './campaign.js?v=0.1.27';
import {terrain,pose,cleaners,foamColors,stainHint,rinseRate,foamAt,drawDirt,brickSize} from './surface.js?v=0.1.27';
import {landmark} from './locations.js?v=0.1.27';
import {jobs,cedar,lakeside,stall,drive,alley} from './contracts.js?v=0.1.27';
const site=jobs[Number(new URLSearchParams(location.search).get('job'))-1]||jobs[0];
const id=site.id;
const [xmin,xmax,zmin,zmax]=site.bounds;
const large=id>10,high=!!site.elevated;
const span=Math.max(xmax-xmin,zmax-zmin);
const floorAt=(x,z)=>large?(site.bands.length>1?floorBand(site,x,z)?.y||0:0):id===10?(site.bands.find(b=>Math.abs(x)<=b.outer[1][0]&&z>=b.outer[0][1]&&z<=b.outer[2][1])?.y||0):0;
const limits=id===1?[-6.75,6.75,stall.sill,5.95]:[xmin-1.7,xmax+1.7,zmin-1.5,zmax+1.9];
import * as T from './three.module.min.js';
const $=id=>document.getElementById(id),play=$('play');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),PI=Math.PI,rand=Math.random;
let seed=517;
function fixed(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(72,1,large?.045:.025,large?Math.max(160,span*5):90);
const gpu=new T.WebGLRenderer({canvas:play,antialias:true,powerPreference:'high-performance'});
gpu.shadowMap.enabled=true;
gpu.shadowMap.type=T.PCFSoftShadowMap;
gpu.shadowMap.autoUpdate=false;
gpu.setPixelRatio(Math.min(1.65,devicePixelRatio));
scene.background=new T.Color(0xcde3f1);
scene.fog=new T.FogExp2(0xd7ddda,id===1?.028:.044);
const sky=new T.HemisphereLight(0xfff9ee,0xbdc4c7,1.65);scene.add(sky);
const sun=new T.DirectionalLight(0xffedd0,2.45);sun.position.set(-5,8,4);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.05,far:29});
sun.shadow.normalBias=.009;sun.shadow.bias=-.0002;
scene.add(sun);
if(large){
 scene.fog.density=Math.min(.021,.72/span);
 const radius=Math.max(12,span*.86);
 sun.position.set(-radius,1.8*radius,1.3*radius);
 Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,far:radius*6});
 sun.shadow.camera.updateProjectionMatrix();
}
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
  scene.add(mesh);
  if(shape!=='leaf'&&shape!=='petal')hits.push(mesh);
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
 const {outer,inner,front,sill,curb}=stall;
 box(0x665f50,0,-.11,curb/2,46,.14,curb+.29);
 for(let side of [-1,1])for(let n=0;n<14;n++){
  box(concrete,side*(outer+.79+1.58*n),-.066,curb/2,1.572,.131,curb);
 }
 box(steel,0,-.025,sill/2,2*inner,.063,sill);
 for(let i=-15;i<=15;i++)box(0xaba799,1.34*i,-.077,curb+.069,1.335,.154,.138);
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
 box(0x9a832e,-.478,1.035,.158,.043,.365,.068);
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
 // Solid stall bases define the doorway recess. Wash all the way around them.
 const apple=[0x8ea931,0xeb7c11,0xb03216,0xe5bf36,0x94b938,0xc53813];
 for(let s of [-1,1]){
  const x=s*(inner+outer)/2;
  box(jade,x,.067,front/2,outer-inner,.16,front);
  blocks.push([x-(outer-inner)/2,x+(outer-inner)/2,0,front]);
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


// Shared street furniture is instanced once for the active block.
function buildLocation(){
 const grass=slice(4);
 grass.globalAlpha=.5;
 for(let i=0;i<32000;i++){
  grass.fillStyle=['#496633','#64833c','#829442','#a5aa66','#253c17'][i%5];
  grass.fillRect(fixed()*512,fixed()*512,1+fixed()*2,3+fixed()*5);
 }
 const lawn=surface(grass,21,21,0xd9e7a1),road=surface(slice(4),5,3,0xaaa9a6);
 const wood=surface(slice(3),1,2,0x996642),brick=surface(slice(0),2,2);
 const roof=surface(slice(4),2,2,0x717574),concrete=surface(slice(3),3,2,0xdbd8cd);
 const shopGlass=surface(slice(1)),shutter=surface(slice(5)),upper=surface(slice(2));
 const gardening=[2,3,5,7,8,9].includes(id);
 const bone=0xeedfc5,coal=0x27312f;
 const leafy=[0x2e502c,0x3e6939,0x668539,0x7b983d,0x91a340];
 if(id===5)leafy.splice(1,4,0x926130,0xb0712e,0xba7924,0x9a3925);
 geo.petal=new T.IcosahedronGeometry(1,0);
 function block(x,z,w,d){blocks.push([x-w/2,x+w/2,z-d/2,z+d/2])}
 function wall(c,x,z,w,d,h,base=0){
  box(c,x,base+h/2,z,w,h,d);block(x,z,w,d);
 }
 function label(str,x,y,z,w,h,bg='#183b33',fg='#fff1c9'){
  picture(sign(bg,fg,str),x,y,z,w,h,0,.12);
 }
 function slant(c,p,q,w,h=w){
  const a=v(...p),b=v(...q),dir=b.clone().sub(a),centre=a.lerp(b,.5);
  const r=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(v(1,0,0),dir.clone().normalize()));
  box(c,centre.x,centre.y,centre.z,dir.length(),h,w,r.x,r.y,r.z);
 }
 function tree(x,z,k=1){
  pole(0x674631,x,1.44*k,z,.116*k,2.96*k);
  if(x>limits[0]&&x<limits[1]&&z>limits[2]&&z<limits[3])block(x,z,.26*k,.26*k);
  for(let j=0;j<5;j++){
   const t=j*2.4;
   slant(0x674631,[x,1.65*k,z],[x+Math.cos(t)*k,3*k,z+Math.sin(t)*k],.105*k);
  }
  for(let j=0;j<42;j++){
   const a=j*2.4,r=Math.sqrt(fixed())*1.75*k,y=2.88+fixed()*1.58-.27*r;
   item('leaf',leafy[1+Math.floor(fixed()*4)],x+r*Math.sin(a),y*k,z+r*Math.cos(a),.59*k,.76*k,.66*k,fixed(),fixed());
  }
 }
 function bush(x,z,size,bloom=0){
  for(let i=0;i<11;i++){
   const t=i*2.4,a=x+size*.55*Math.sin(t),b=z+size*.55*Math.cos(t),h=size*(.31+.35*fixed());
   item('leaf',leafy[Math.floor(fixed()*4)],a,h,b,size*.48,size*.54,size*.44,t,.32);
   if(bloom)for(let q=0;q<6;q++){
    item('petal',bloom,a+size*(fixed()-.5)*.78,h+size*(.44+fixed()*.19),b+size*(fixed()-.5)*.74,.04,.046,.04,t);
   }
  }
 }
 function fence(start,end,z,h=1.32){
  for(let x=start;x<=end;x+=.148)box(wood,x,h/2,z,.143,h+fixed()*.011,.045);
  for(let y of [.19,h-.2])box(0x704a30,(start+end)/2,y,z+.057,end-start,.088,.08);
  block((start+end)/2,z,end-start,.12);
 }
 function windowPane(x,z,y,w=1.12,trim=green){
  box(bone,x,y,z+.026,w+.12,1.33,.1);
  box(0x465961,x,y,z+.09,w,1.21,.053);
  for(const dx of [-1,1]){
   box(trim,x+dx*(.5*w+.185),y,z+.04,.25,1.31,.074);
   for(let j=0;j<10;j++)box(0x142b2a,x+dx*(.5*w+.185),y-.55+j*.12,z+.085,.23,.018,.034);
  }
  for(const a of [-.21,.21])box(bone,x,y+a,z+.124,w,.029,.029);
  box(bone,x,y,z+.124,.038,1.21,.03);box(bone,x,y-.655,z+.086,w+.25,.067,.2);
 }
 function home(x,z,w=6,d=4,paint=0xb6bcaf,entry=true){
  wall(paint,x,z-d/2,w,d,2.78);
  for(let y=.2;y<2.76;y+=.172)box(paint,x,y,z+.011,w,.032,.06,.28);
  for(const s of [-1,1]){
   box(bone,x+s*(w/2-.06),1.36,z+.027,.126,2.73,.095);
   box(roof,x,3.15,z-d/2+s*(d/4+.07),w+.43,.148,(d/2+.24)*1.07,.36*s);
  }
  box(bone,x,2.74,z+.173,w+.44,.168,.142);
  box(brick,x-w*.32,3.68,z-d*.64,.51,1.22,.55);
  if(entry){
   box(bone,x,1.076,z+.029,1.13,2.15,.09);box(0x823e2c,x,1.03,z+.094,.95,2.06,.12);
   box(0x526772,x,1.563,z+.168,.68,.65,.026);
   box(0xb47755,x,.575,z+.163,.69,.73,.023);orb(0xcca253,x+.334,.935,z+.19,.047);
   label(String(100+id*13),x+.81,1.48,z+.11,.35,.132);
  }
  if(w>4)for(const s of [-1,1])windowPane(x+w*.318*s,z,1.49);
 }
 function shade(x,z,w,c,y=2.55){
  box(c,x,y,z+.56,w,.084,1.06,.33);
  box(c,x,y-.228,z+1.055,w,.16,.056);
  for(const s of [-1,1])slant(steel,[x+s*w*.45,y-.55,z+.027],[x+s*w*.45,y-.19,z+1.026],.028);
 }
 function shop(x,z,w,title,c,col,y=0){
  wall(brick,x,z-2.62,w,5.24,3.65+y,-.005);
  box(title==='SPIN CYCLE'||title==='THE CORNER CHAIR'?0x385058:shopGlass,x,y+1.15,z+.062,w-.34,2.31,.123);
  for(let j=-2;j<=2;j++)box(coal,x+j*(w-.32)/4,y+1.17,z+.14,.063,2.34,.09);
  for(let y0 of [.11,.71,2.1,2.31])box(coal,x,y+y0,z+.162,w-.33,.065,.055);
  box(cream,x,y+3.56,z+.034,w,.12,.33);
  label(title,x,y+3.095,z+.105,w-.37,.595,col);
  shade(x,z,w-.23,c,y+2.62);
 }
 function planter(x,z,s=.52){
  pole(0x98533d,x,.21,z,s*.68,.425);pole(0xbd6e4c,x,.414,z,s*.75,.08);
  bush(x,z,s,0xfad755);block(x,z,s*1.6,s*1.6);
 }
 function lamp(x,z){
  pole(steel,x,1.85,z,.048,3.7);pole(steel,x,.31,z,.102,.62);
  box(steel,x,3.67,z-.45,.086,.074,.97);box(bone,x,3.61,z-.88,.26,.13,.42);
  block(x,z,.22,.22);
 }
 function bollard(x,z){
  pole(0xeaa92d,x,.424,z,.077,.857);pole(coal,x,.714,z,.078,.091);pole(steel,x,.03,z,.113,.06);block(x,z,.17,.17);
 }
 function garage(x,z,w=3.2){
  box(steel,x,1.31,z+.08,w+.17,2.66,.103);
  box(shutter,x,1.29,z+.144,w,2.58,.053);
  box(coal,x,.055,z+.17,w,.1,.055);box(steel,x,.78,z+.19,.37,.055,.067);
 }
 function parkRoad(z,opening=0){
  box(road,0,-.081,z+3.21,42,.15,6.43);
  for(let i=-5;i<=5;i++)box(0xe3c767,i*4,-.005,z+3.21,2,.002,.063);
  for(const s of [-1,1])box(0xa39c8b,s*(19+opening)/2,-.022,z-.1,19-opening,.044,.20);
 }
 function car(x,z,c){
  wall(c,x,z,1.75,3.94,.59,.28);box(0x324454,x,1.06,z+.14,1.565,.58,2.37);
  box(c,x,1.375,z+.14,1.581,.109,2.388);
  for(const s of [-1,1]){
   for(const e of [-1,1]){
    item('pole',0x242427,x+s*.827,.312,z+e*1.26,.313,.219,.313,0,0,PI/2);
    item('pole',0xa6a7a2,x+s*.948,.313,z+e*1.26,.173,.026,.173,0,0,PI/2);
    box(c,x+s*.76,1.1,z+.14+e*1.15,.082,.52,.08);
   }
   box(0xffeed7,x+s*.59,.657,z-1.977,.415,.155,.026);
  }
  box(coal,x,.52,z-1.972,.76,.18,.064);
 }
 if(large){
  landmark({T,scene,site,span,box,pole,orb,geo,item,block,wall,slant,tree,bush,label,shop,garage,home,car,lamp,
   planter,bollard,shade,upper,shutter,brick,wood,concrete,steel,road,lawn,roof,green,coal,bone,limits,fixed,pose});
  bake();gpu.shadowMap.needsUpdate=true;return;
 }
 // The surrounding terrain sits just below the work surface.
 const terrain=gardening?lawn:surface(slice(4),24,24,0x9c9994);
 box(terrain,0,-.116,3,80,.21,80);
 if(id!==8){
  for(let n=-2;n<=2;n++){
   if(gardening)home(n*8.6,-11,7.7,4,n%2?0xd5c8a8:0xa1b6b5);
   else box(upper,n*7.1,4.1,-13,7.03,8.2,4.2);
   box(gardening?brick:upper,n*8.1,3.2,20,7.9,6.4,4);
   tree(n*7+1,15,1.05);
  }
  for(const sign of [-1,1])for(let n=-2;n<=3;n++)tree(sign*(10.7+fixed()*2),n*4.5,1.10);
 }

 if(id===2){
  limits[2]=.002;
  home(0,-.31,6.2,4,0xbfba96);
  for(const s of [-1,1]){
   for(let n=0;n<12;n++){
    const z=.17+n*.415,x=cedar(z)+s*(1.25+fixed()*.15);
    bush(x,z,.26+.14*fixed(),[0xffeccc,0xc64e65,0xeeb533,0xeee2fb,0][n%5]);
    if(n%3===0)item('leaf',0x858278,x+s*.4,.09,z,.3,.22,.282);
   }
   for(let n=0;n<=34;n++)box(wood,s*3.4,.64,n*.18,.055,1.27,.168);
   tree(s*3.08,s===1?3.75:1.18,.87);
  }
  box(0x827765,0,-.04,-.155,1.60,.096,.31);
  box(concrete,0,-.05,zmax+.56,18,.096,1.12);parkRoad(zmax+1.32);
  // The two planting beds trace the same sinuous edge as the garden path.
  for(const s of [-1,1])for(let n=0;n<48;n++){
   const z=n*5/48,a=cedar(z),b=cedar(z+5/48);
   slant(0x8d6840,[a+s*.846,.009,z],[b+s*.846,.009,z+5/48],.055,.029);
  }
 }
 if(id===3){
  limits[2]=.002;
  home(-3.46,-.4,4.03,4.6,0xb3bbbc);
  wall(0xcaaf8d,0,-2.43,3.78,4.37,2.91);
  garage(0,-.245,drive.jamb*2);
  box(coal,0,.029,-.041,drive.jamb*2,.066,.082);
  for(const s of [-1,1])box(bone,s*(drive.jamb+.17),1.39,-.134,.34,2.81,.268);
  for(let i=0;i<5;i++){
   box(0xd6d1c4,0,.27+i*.50,-.05,3.04,.488,.055);
   for(let j=-1;j<=1;j++)box(i===4?0x3b4c56:0xe6e2d3,j*.99,.27+i*.50,-.017,.865,.30,.025);
  }
  box(roof,0,3.128,-.96,4.15,.156,2.27,.365);box(bone,0,2.725,.11,4.13,.151,.144);
  for(const s of [-1,1]){
   bush(2.23*s,.55,.58,0xe8ccb4);bush(2.36*s,1.43,.54);
   // Grass meets both sides of the drive all the way down to the curb cut.
   box(wood,s*3.21,.21,1.53,.078,.42,3.4);
   tree(s*4.1,1.89,.86);
  }
  parkRoad(drive.street,drive.apron);home(6.75,-.41);car(5.17,drive.street+2.14,0x7d3a30);
  pole(0x4c423a,-2.34,.57,2.58,.055,1.14);box(steel,-2.34,1.13,2.58,.28,.235,.49);
  box(0xb33024,-2.17,1.259,2.58,.041,.21,.08);block(-2.34,2.58,.36,.51);
 }
 if(id===4){
  const {wall:side,end,pallet:[a,b,p],bin:[c,d,q]}=alley;
  wall(brick,0,-2.28,11,4.1,4.33);garage(0,-.224,3.033);
  box(brick,0,3.49,-.1,side*2,1.68,.2);
  for(const s of [-1,1])box(steel,s*(side-.112),1.325,-.1,.224,2.65,.2);
  box(steel,0,.027,-.075,side*2,.065,.15);
  label('MILL ROAD   /   SERVICE',0,3.34,.025,3.15,.50,'#343937');
  for(const s of [-1,1]){
   wall(brick,s*(side+2.4),end/2,4.8,end,4.18);
   box(0x4d4942,s*side,4.18,end/2,.19,.186,end);
   for(let n=0;n<3;n++){
    const z=n*1.96+1;
    box(steel,s*(side-.055),2.74,z,.147,1.19,1.44);
    for(let k=0;k<5;k++)box(0x89a1a8,s*(side-.135),2.765,z-.559+k*.28,.034,.932,.245);
   }
   bollard(s*(side+.21),end+.16);
  }
  const px=-(p+side)/2;
  wall(0x6f5843,px,(a+b)/2,side-p,b-a,.14);
  for(let j=0;j<4;j++){
   const y=.14+j*.155;
   for(let k=0;k<6;k++)box(wood,px,y+.135,a+.13+k*.163,.73,.04,.14);
   for(let k=-1;k<=1;k++)box(wood,px+k*.25,y+.062,(a+b)/2,.084,.115,.975);
  }
  const bx=(q+side)/2;
  wall(0x305468,bx,(c+d)/2,side-q,d-c,1.08);
  box(coal,bx,1.115,(c+d)/2,side-q,.103,d-c);
  for(let k=0;k<9;k++)box(steel,bx,1.178,c+.174+.169*k,.8,.035,.042);
  parkRoad(end+.2,side);
  box(steel,0,-.012,end+.1,2*side,.024,.2);
  for(let k=0;k<50;k++)box(0x323634,(k-24.5)*side/25,.001,end+.1,.034,.003,.15);
 }
 if(id===5){
  home(4.73,.92,6.62,4,0xd2bf98);
  parkRoad(8.63);
  box(road,-4.76,-.038,-.9,6.3,.06,19.1);
  box(concrete,-1.56,-.025,1.85,.118,.043,12.98);
  for(let n=0;n<9;n++){
   box(bone,-1.17,-.002,9.03+.596*n,.933,.003,.272);
   box(bone,-1.95-.59*n,-.002,5.07,.27,.003,1.1);
  }
  tree(3.01,4.32,1.24);tree(6.62,2.96);fence(1.43,6.95,1.68,.88);
  for(let k=0;k<8;k++)bush(1.576+.68*k,2.07,.35,0xffd357);
  pole(steel,-1.32,1.53,6.55,.041,3.1);
  block(-1.32,6.55,.1,.1);label('WILLOW CRES',-1.31,2.78,6.615,1.32,.235);
  label('CEDAR  LN',-1.31,2.48,6.615,1.12,.22);
  car(-4.03,.4,0x345573);
  // Both ends of the corner meet residential driveway crossings.
  for(const [x,z,w,d] of [[1.42,-1.6,6.2,3.2],[xmax+1.6,5.07,3.2,6.73]]){
   box(road,x,-.042,z,w,.081,d);
  }
 }
 if(id===6){
  limits[2]=.002;
  const signs=[['BOOKS',0x265546,'#204436'],['SPIN CYCLE',0x276380,'#194563'],['DELI',0xc36c28,'#a54a20']];
  const bay=(xmax-xmin)/3;
  for(let j=0;j<3;j++)shop((j-1)*bay,-.26,bay,...signs[j]);
  box(coal,0,.021,-.13,xmax-xmin,.046,.26);
  for(const s of [-1,1])box(upper,13.2*s,3.54,0,3,7.06,12.1);
  // Portholes and machine fronts show through the laundry windows.
  for(let k=-1;k<=1;k+=2)for(let row=0;row<2;row++){
   box(0xdddcd5,k*1.24,.53+row*.79,-.056,.707,.745,.077);
   for(let q=0;q<2;q++)item('pole',q?0x283b47:0xa7a9a3,k*1.24,.49+row*.79,-.016+q*.009,q?.223:.292,.014,q?.223:.292,PI/2);
  }
  box(0xaa9d88,0,-.053,zmax+.095,xmax-xmin,.111,.19);
  for(const s of [-1,1])box(brick,s*(xmax+.15),.116,zmax/2,.30,.24,zmax);
  for(let k=-3;k<=3;k++)box(bone,k*2.51,-.008,4.845,.062,.002,4.69);
  car(1.255,5.02,0x993c34);car(-1.255,5.19,0xe6e5dd);car(6.275,4.95,0x456176);
  lamp(5.9,2.32);planter(-5.93,1.42);planter(6.17,1.18);
 }
 if(id===7){
  // The two foundation blocks occupy the full L-shaped opening.
  box(0x867769,0,.05,1,5,.14,3);
  box(0x867769,-1.5,.05,-1.5,2,.14,2);
  home(0,2.31,4.72,2.80,0xb4baa2);
  wall(0x95a393,-1.51,-1.369,1.66,1.97,2.75);
  box(roof,-1.514,2.86,-1.52,1.907,.163,2.1,.13);
  for(const s of [-1,1]){
   for(let j=0;j<3;j++)box(0x506473,s*2.376,1.54,.14+j*.76,.066,1.17,.546);
   tree(s*4.56,s*2.3,1.1);
   for(let j=0;j<7;j++)bush(s*4.16,-3.2+j*.78,.409,j%2?0xc34c57:0xfcedc3);
  }
  fence(-7,7,-4.35);parkRoad(zmax+.2);
  for(let j=0;j<4;j++)bush(.04+j*.668,-2.25,.44,0xd591bd);
  box(0x465961,.87,1.397,-.499,.92,1.05,.019);

 }

 if(id===8){
  // The edge of the lake, the far shore and wooded hills.
  const water=canvas(512);water.fillStyle='#438295';water.fillRect(0,0,512,512);
  for(let i=0;i<7000;i++){
   water.fillStyle=i%2?'#bbe4ec4b':'#214a622b';
   water.fillRect(fixed()*512,fixed()*512,2+fixed()*26,fixed()*1.69);
  }
  box(surface(water,3,5),-17.21,-.064,5,27.4,.12,49);
  limits[0]=-3.27;
  for(let j=-4;j<10;j++){
   tree(5.01+fixed()*2,j*2.51,1+fixed()*.51);
   tree(-23+fixed()*4,j*3.18,1.55);
   item('leaf',0x597668,-18+fixed()*4,.1,j*3.27,4.72,2.1+fixed()*2.5,5);
   if(j<0||j>6)tree(-1.8+fixed()*3,j*3.18,1.24);
  }
  for(let j=0;j<64;j++){
   const z=j*.263-2,x=-3.38+fixed()*.12;
   item('leaf',0x8a887e,x,.045,z,.2,.09+fixed()*.13,.238);
   if(j%3===0)bush(x+.23,z,.245);
  }
  for(let j=0;j<4;j++)tree(3.4,j*4.85,.97);
  for(let j=0;j<15;j++)tree(-12+j*1.47,-8-fixed()*3,1.5);
  // Timber bench and a wayfinding marker.
  for(let n=0;n<4;n++){
   box(wood,1.82+n*.14,.489,9.85,.128,.082,1.93);
   box(wood,2.27,.63+n*.126,9.85,.079,.111,1.93);
  }
  for(const z of [9.17,10.53]){
   pole(steel,1.83,.24,z,.05,.49);pole(steel,2.25,.517,z,.047,1.02);
  }
  block(2.038,9.85,.62,1.945);
  pole(wood,1.39,.93,11.86,.067,1.86);block(1.39,11.86,.15,.15);
  label('LAKE  TRAIL',1.39,1.64,11.95,1.12,.325);
  label('SPOKE & SADDLE',1.39,1.31,11.95,1.28,.271,'#844c27');
  for(const s of [-1,1]){
   const z=s<0?zmin:zmax;
   for(let n=0;n<25;n++)box(wood,0,-.028,z+s*(n+.5)*.2,2.16,.055,.196);
   for(const side of [-1,1])box(steel,side*1.045,.049,z+s*2.5,.087,.098,5);
  }
 }
 if(id===9){
  const yellow=0xf0a425;
  box(road,0,-.04,zmin-1.43,10,.071,2.86);
  // Serving truck with a raised hatch, cab, menu board and service counter.
  wall(yellow,-.43,-4.154,4.24,1.992,2.373,.396);
  box(bone,-.433,2.807,-4.154,4.37,.132,2.078);
  box(steel,-1.23,2.963,-4.12,.775,.259,.713);
  box(yellow,2.443,1.028,-4.154,1.5,1.99,1.917);
  box(coal,2.47,1.735,-3.177,1.14,.67,.078);
  box(steel,2.43,1.154,-3.16,.269,.056,.078);
  for(const x of [-1.738,2.548])for(let j=0;j<2;j++)
   item('pole',j?0xbfc4c2:0x24292c,x,.426,-3.078+.03*(1-j),j?.206:.442,.27,j?.206:.442,PI/2);
  box(coal,-.405,1.595,-3.15,2.43,1.05,.045);
  box(steel,-.405,1.049,-2.98,2.58,.092,.473);
  box(bone,-.405,2.211,-2.823,2.69,.074,.818,.216);
  label('TACO STOP',-.356,2.54,-3.132,2.873,.472,'#ab3525');
  for(const [j,s] of ['TACOS   $3','BURRITOS  $5','LIMEADE  $2'].entries())
   label(s,1.237,1.946-.206*j,-3.122,.762,.197,'#224338');
  for(let i=0;i<6;i++)pole([0xb53327,0x53913f,0xeac04b][i%3],-1.47+.185*i,1.219,-2.957,.058,.246);
  block(2.46,-4,1.51,1.9);
  for(let s of [-1,1]){
   tree(5*s,-1,1.18);tree(4*s,5.523);bush(2.02*s,3.55,.614,0xe5e3dc);
   for(let j=0;j<2;j++){
    const x=s*(j?3.064:3.89),z=j?2.14:-.89;
    pole(steel,x,.781,z,.652,.07);pole(steel,x,1.16,z,.052,2.32);
    for(const delta of [-.585,.585])pole(wood,x,.439,z+delta,.224,.115);
    item('pole',j?0xb53824:0xd7942d,x,2.244,z,.052,.494,.052);
    for(let k=0;k<8;k++){
     const t=k*PI/4;
     item('cube',k%2?0xb33424:0xe47638,x+.45*Math.sin(t),2.231,z+.45*Math.cos(t),.746,.068,1.19,.30*Math.cos(t),0,-.30*Math.sin(t));
    }
    block(x,z,1.33,1.63);
   }
  }
  for(let i=0;i<16;i++){
   const cord=n=>[-4+n*.5,3.55-Math.sin(n*PI/16)*.591,-1.42];
   slant(coal,cord(i),cord(i+1),.013);const [x,y,z]=cord(i);orb(0xffe295,x,y-.047,z,.055);
  }
  for(const x of [-4,4])pole(steel,x,1.775,-1.42,.04,3.55);
  box(concrete,0,-.054,zmax+.932,12,.1,1.864);
 }
 if(id===10){
  shop(0,-.365,5.35,'THE CORNER CHAIR',0x812c26,'#5d221e',.60);
  box(0x6f614e,0,.305,-.183,5,.61,.366);
  shop(-5.3,-.365,5.25,'GROCER',0x315355,'#203536');
  shop(5.3,-.365,5.25,'HARDWARE',0x274934,'#21432d');
  box(upper,0,7.414,-2.956,16.2,6.413,5.44);
  for(let i=-1;i<=1;i+=2){
   const x=i*1.695;
   box(0x161f23,x,1.736,-.213,.743,1.207,.09);
   box(0x859697,x,1.735,-.146,.65,1.105,.048);
   pole(steel,x,.883,-.122,.046,.41);
   box(0x982e25,x,1.076,-.20,.7,.19,.39);
   box(0x8e281e,x,1.376,-.15,.636,.568,.194);
   box(0xc1b69e,x,1.702,-.15,.49,.129,.169);
  }
  label('OPEN',0,2.045,-.143,.54,.193,'#922722');
  for(const x of [-2.198,2.198]){
   for(let j=0;j<17;j++)pole([0xb93425,bone,0x254f78,bone][j%4],x,1.598+j*.065,-.11,.088,.065);
   orb(bone,x,2.769,-.11,.125);orb(steel,x,1.508,-.11,.116);
  }
  for(const b of site.bands){
   const [[l,a],[r],[,d]]=b.outer;
   box(concrete,0,(b.y-.065)/2,(a+d)/2,r-l,b.y+.064,d-a);
   if(b.y)box(0xa18d6a,0,b.y-.022,d+.001,r-l,.036,.006);
  }
  limits[2]=.006;
  for(const s of [-1,1]){
   lamp(4.06*s,4.403);planter(3.922*s,1.36,.713);
   box(brick,s*(xmax+5),-.066,zmax-.75,10,.128,1.5);
  }
  parkRoad(zmax+.2);
 }
 bake();gpu.shadowMap.needsUpdate=true;
}

// One plan in world metres drives the mesh, previews, cleaning and remaining dirt.
const ppm=large?(site.area<500?64:32):id===1?240:id<5?160:112;
let sections,debris;
// Tiled masks can include a partially covered last row or column. Let the
// mask decide which edge pixels are washable, including in saved games.
const pixelExtent=large?Math.ceil:Math.round;
const width=pixelExtent((xmax-xmin)*ppm),height=pixelExtent((zmax-zmin)*ppm),count=large?0:width*height;
let area=0;
const pavement=large?null:canvas(width,height),paint=pavement?.createImageData(width,height);
const amount=new Float32Array(count),hardness=new Float32Array(count),damp=new Float32Array(count);
const treatment=large?null:new Uint8Array(count);
const foamPixels=foamColors.map(c=>c.clone().convertLinearToSRGB().toArray().map(channel=>channel*255));
const foam=large?null:new Uint8Array(count);
let deposits=null,primarySoil;
const dirty=new Uint8ClampedArray(count*3),bare=new Uint8ClampedArray(count*3);
const gumSpots=site.gum,gums=[],specks=[];
let slab,surfaceTex,done=0,highlight=false,lastVision=0,workChanged=true;
const dirtVision=()=>highlight?2:gear.specs?1:0;
function plan(ctx,job,fill,outline){
 for(const band of job.bands){
  ctx.beginPath();
  for(const loop of [band.outer,...band.holes]){
   ctx.moveTo(...loop[0]);for(const p of loop.slice(1))ctx.lineTo(...p);ctx.closePath();
  }
  ctx.fillStyle=fill;ctx.fill('evenodd');
  if(outline){ctx.strokeStyle=outline;ctx.stroke()}
 }
}
function workMesh(material){
 const xyz=[],uv=[];
 for(const {outer,holes,y} of site.bands){
  const trace=loop=>loop.map(([x,z])=>new T.Vector2(x,-z));
  const outline=new T.Shape(trace(outer));
  for(const border of holes)outline.holes.push(new T.Path(trace(border)));
  const geo=new T.ShapeGeometry(outline),vertices=geo.attributes.position;
  for(const n of geo.index.array){
   const x=vertices.getX(n),z=-vertices.getY(n);
   xyz.push(x,y+.001,z);uv.push((x-xmin)/(xmax-xmin),1-(z-zmin)/(zmax-zmin));
  }
  geo.dispose();
 }
 const face=new T.BufferGeometry();
 face.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 face.setAttribute('uv',new T.Float32BufferAttribute(uv,2));face.computeVertexNormals();
 return new T.Mesh(face,material);
}
const brick=large?brickSize:[.245,.128];
function inBrickJoint(x,y){
 // The tiled ground texture flips vertically. Odd rows shift half a brick.
 const row=(large?-1:1)*(y+.5)/(ppm*brick[1]);
 const col=(x+.5)/(ppm*brick[0])+(Math.floor(row)&1)*.5;
 const halfJoint=Math.max(.006,.5/ppm);
 return Math.abs(row-Math.round(row))*brick[1]<=halfJoint||
  Math.abs(col-Math.round(col))*brick[0]<=halfJoint;
}
function paving(layer){
 const w=width,h=height,mat=site.material;
 const tile=slice(mat==='asphalt'?4:3).canvas;
 if(id===1){layer.drawImage(tile,0,0,w,h);return}
 const [dx,dz]=({stone:[.45,.30],tile:[.48,.48],brick,steps:[.76,.5],paving:[1,1]})[mat]||[1.48,1.48];
 const a=(id===3?drive.jamb:dx)*ppm,b=(id===3?drive.street/3:dz)*ppm;
 for(let j=0;j<h;j+=ppm*2)for(let i=0;i<w;i+=ppm*2)layer.drawImage(tile,i,j,ppm*2,ppm*2);
 if(mat==='asphalt'){
  layer.save();layer.scale(ppm,ppm);layer.translate(-xmin,-zmin);
  for(const offset of [-.935,.935,0]){
   layer.strokeStyle=offset?'#e9e6d5':'#ffba29';layer.lineWidth=offset?.04:.072;
   layer.setLineDash(offset?[]:[.65,.62]);layer.beginPath();
   for(let z=0;z<13.02;z+=.02)layer.lineTo(lakeside(z)+offset,z);
   layer.stroke();
  }
  layer.restore();return;
 }
 for(let r=0;r*b<h;r++){
  const drift=(mat==='brick'||mat==='stone')&&r%2?a/2:0;
  for(let i=id===3?w/2-2*a:-drift;i<w;i+=a){
   const j=r*b;
   layer.fillStyle=mat==='brick'?['#8c3820a6','#ac502aa6','#974125a6','#693325ab'][Math.floor(fixed()*4)]:
    mat==='tile'?'#fff8e566':fixed()<.5?'#ffedb42a':'#69482a1a';
   layer.fillRect(i,j,a,b);layer.lineWidth=mat==='brick'?1.45:1.15;
   layer.strokeStyle=mat==='brick'?'#e3c6a7':'#483c2d8f';layer.strokeRect(i,j,a,b);
   layer.strokeStyle='#ffffff56';layer.lineWidth=.8;layer.strokeRect(i+1,j+1,a-2,b-2);
  }
 }
 if(id===10)for(const band of site.bands){
  layer.fillStyle='#5c544d';layer.fillRect(0,band.outer[2][1]*ppm-5,width,2);
 }
}
function stainMap(){
 if(large){
  area=site.area*ppm*ppm;
  sections=terrain(site,ppm,canvas,slice,plan);slab=sections.mesh;primarySoil=sections.primary;
 }else{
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
 const marks=canvas(width,height);
 ({deposits,primary:primarySoil}=drawDirt(site,marks,ppm));
 const ink=marks.getImageData(0,0,width,height).data;
 const grey=soil.getImageData(0,0,width,height).data;
 layer.save();layer.scale(width/(xmax-xmin),height/(zmax-zmin));layer.translate(-xmin,-zmin);
 plan(layer,site,'white');layer.restore();
 const mask=layer.getImageData(0,0,width,height).data;
 paving(layer);
 const base=layer.getImageData(0,0,width,height).data;
 const tint=[[1.05,1.03,.84],[.79,1.16,.52],[.95,.98,1.04],[.8,.83,.86],[.98,1.01,.63],[1.13,1.22,1.32],[1.1,.91,.57],[.57,.61,.65],[1.18,.72,.43],[.99,.91,.85]][id-1];
 for(let i=0;i<count;i++){
  const x=i%width,y=Math.floor(i/width),edge=Math.min(x,width-x,y,height-y);
  const seam=id===1?Math.min(Math.abs(x-width/2),Math.abs(y-(stall.front-zmin)*ppm),edge):Infinity;
  const grime=clamp(grey[i*4]/255+.23*(fixed()-.5)-.23*Math.exp(-edge/26),.07,.85);
  const s=seam<1?.38:seam===1?.73:seam===2?1.10:1;
  if(mask[i*4+3]>=128){hardness[i]=.46+grime*.82;area++}
  for(let k=0;k<3;k++){
   const c=base[i*4+k]*s;
   bare[3*i+k]=c*(k===2?1.08:1.03);
   const dust=c*(.16+grime*.55)*tint[k]+fixed()*11+(id===8?4:0);
   const stain=ink[4*i+k]*(.68+.46*grime);
   dirty[3*i+k]=dust+(stain-dust)*ink[4*i+3]/255;
  }
  paint.data[4*i+3]=255;
 }
 surfaceTex=texture(pavement);surfaceTex.minFilter=T.LinearFilter;surfaceTex.generateMipmaps=false;
 surfaceTex.wrapS=surfaceTex.wrapT=T.ClampToEdgeWrapping;
 const groundMat=new T.MeshStandardMaterial({map:surfaceTex,bumpMap:texture(slice(3),width/(ppm*2),height/(ppm*2)),bumpScale:.015,roughness:.8});
 slab=workMesh(groundMat);
 }
 slab.receiveShadow=true;scene.add(slab);
 hits.unshift(slab);
 debris=scatterDebris(site,scene);
 for(const [x,z] of gumSpots){
  const piece=new T.Mesh(new T.SphereGeometry(1,18,9),new T.MeshStandardMaterial({color:0xbb6c65,roughness:.65}));
  piece.scale.set(.058,.012,.043);piece.rotation.y=fixed()*PI;
  piece.position.set(x,floorAt(x,z)+.006,z);piece.receiveShadow=true;piece.castShadow=true;scene.add(piece);gums.push(piece);
 }
}
let wetUntil=0;
function repaint(now){
 // The specs keep the surface texture visible. H still opens full inspection.
 const vision=dirtVision();
 if(lastVision!==vision)for(const p of gums)p.material.emissive.setHex(vision?0xffcc17:0);
 if(large){
  sections.show(now,vision);workChanged=now<wetUntil;
  lastVision=vision;return;
 }
 if(!workChanged&&vision===lastVision)return;
 const out=paint.data;
 let drying=false;
 for(let i=0;i<count;i++){
  // Filtering at a cut edge must not blend dirt from outside the job.
  const t=hardness[i]?amount[i]:1,k=i*4,j=i*3;
  if(highlight&&hardness[i]&&t<1){
   out[k]=255;out[k+1]=28;out[k+2]=100;continue;
  }
  const wet=clamp((damp[i]-now)*.56);
  if(wet>0)drying=true;
  const wash=t*t*(3-2*t);
  const depth=foam&&foam[i]>1?foam[i]/255:0;
  const suds=Math.min(1,depth*1.38),dye=depth?foamPixels[treatment[i]]:null;
  const tint=vision===1&&t<1?(.32+.3*t)*(1-.8*suds):0;
  for(let q=0;q<3;q++){
   const a=dirty[j+q]+(bare[j+q]-dirty[j+q])*wash;
   const shade=a*(1-wet*.21)+wet*(q===2?13:2);
   const froth=dye?dye[q]+(255-dye[q])*.33*depth:0;
   const base=shade+suds*(froth-shade);
   out[k+q]=base+tint*((q===0?255:q===1?28:100)-base);
  }
 }
 pavement.putImageData(paint,0,0);surfaceTex.needsUpdate=true;workChanged=drying;lastVision=vision;
}
let lastHit=null;
const foamReach=3;
function treatedAt(x,y){
 if(x<0||x>=width||y<0||y>=height)return false;
 return large?sections.treatedAt(x,y):!!foam[y*width+x];
}
function treatedTarget(point){
 return treatedAt(Math.floor((point.x-xmin)*ppm),Math.floor((point.z-zmin)*ppm));
}
function wash(hit,dt,now,robot=null,stroke=null,dispense=false){
 const brush=robot?(robot.pen||robot.radius):0;
 // A narrow writing pass cuts a continuous, clean stroke even at low frame rates.
 const foamPass=dispense||!brush&&soaping,instant=!dispense&&(!!stroke||!brush&&magick);
 const {fine,pinpoint}=brush?patterns[0]:patterns[mode];
 const joints=pinpoint&&site.material==='brick'&&!foamPass;
 const offset=pinpoint||robot?.pen ? .5 : 0;
 const product=dispense?cleaners.detergent.code:cleaners[ledger.cleaner].code;
 const a=stroke||(!brush&&lastHit&&lastHit.distanceTo(hit)<.52?lastHit:hit),b=hit;
 const u=(a.x-xmin)*ppm,o=(a.z-zmin)*ppm,end=(b.x-xmin)*ppm,bot=(b.z-zmin)*ppm;
 // Transform the sweep into nozzle space so a fan rotates with the player.
 const rx=(brush||nozzleWidth())*ppm,rz=(brush||nozzleDepth())*ppm,radius=Math.max(rx,rz);
 const c=Math.cos(player.yaw),s=Math.sin(player.yaw);
 const dx=((end-u)*c-(bot-o)*s)/rx,dz=((end-u)*s+(bot-o)*c)/rz;
 const len2=dx*dx+dz*dz,frames=Math.max(1,Math.sqrt(len2));
 const reach=fullReach(),force=brush?16.5:streamPower()*20.7;
 if(debris?.remaining&&!foamPass){
  const range=brush?0:Math.hypot(hit.x-player.x,hit.z-player.z,flight.lift);
  if(range<=1.5||instant)debris.rinse(hit,brush?hit:player,dt,rx/ppm,rz/ppm,c,s,brush?1:streamPower(),instant);
 }
 const left=Math.max(0,Math.floor(Math.min(u,end)-radius)),top=Math.max(0,Math.floor(Math.min(o,bot)-radius));
 const right=Math.min(width,Math.ceil(Math.max(u,end)+radius)),bottom=Math.min(height,Math.ceil(Math.max(o,bot)+radius));
 const bx=(player.x-xmin)*ppm,bz=(player.z-zmin)*ppm;
 let lifted=0,sprayX=0,sprayY=0,spots=0;
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
  const i=y*width+x;if(!large&&!hardness[i])continue;
  const across=((x+offset-u)*c-(y+offset-o)*s)/rx,along=((x+offset-u)*s+(y+offset-o)*c)/rz;
  const t=len2>0?clamp((across*dx+along*dz)/len2):0;
  const f=1-(across-dx*t)**2-(along-dz*t)**2;
  if(f<=0)continue;
  if((id===10||site.bands.length>1)&&Math.abs(floorAt(xmin+(x+.5)/ppm,zmin+(y+.5)/ppm)-hit.y)>.06)continue;
  const range=brush?0:Math.hypot(x-bx,y-bz,high?0:flight.lift*ppm)/ppm;
  if(range>foamReach)continue;
  // Test each pixel, so a wide fan can rinse a treated strip without
  // extending the reach of plain water on the dirt beside it.
  const assisted=instant||foamPass||(range>reach&&treatedAt(x,y));
  if(!assisted&&range>=1.5)continue;
  const pressure=assisted?1-.5*clamp((range-reach)/(foamReach-reach)):clamp((1.5-range)/(1.5-reach));
  const max=assisted||range<=reach?1:.78*pressure;
  // Mist spreads its pressure gently. The pinpoint jet scours the mortar.
  const falloff=fine ? .42*f : clamp(f*2);
  const energy=dispense?2:dt*force*falloff*pressure/frames*(joints&&inBrickJoint(x,y)?2:1);
  const foamFalloff=dispense?1:foamPass?f:0;
  let lift=instant?1:0;
  const stubborn=robot&&stainHint(large?sections.visibleMark(x,y):deposits[i])?.effort>1;
  if(dispense){
   if(!stubborn||(!large&&amount[i]>=1)||treatedAt(x,y))continue;
   sprayX+=x;sprayY+=y;spots++;
  }else if(stubborn){
   // Count entry into the brush footprint, not frames spent under it.
   // This applies to lettering too, even though its normal stroke is instant.
   const last=robot.lastWash;
   const softened=treatedAt(x,y);
   if(!softened&&last&&(x+offset-last.x)**2+(y+offset-last.z)**2<rx*rx)continue;
   lift=softened?1:.6;
  }
  if(large){
   const step=sections.cleanAt(x,y,energy,max,now,foamFalloff,lift,product);
   lifted+=step;done+=step;wetUntil=now+1.88;continue;
  }
  const before=amount[i];
  if(lift){
   foam[i]=0;amount[i]=Math.min(1,before+lift);
   lifted+=amount[i]-before;done+=amount[i]-before;continue;
  }
  if(foam)foam[i]=foamAt(x,y,foamFalloff,foam[i],energy);
  if(foamPass){if(foam[i])treatment[i]=product;continue}
  damp[i]=now+1.8;
  if(before>=max)continue;
  const rate=rinseRate(deposits[i],foam[i],treatment[i]);
  const val=Math.min(max,before+energy*hardness[i]*rate);
  amount[i]=val>.95&&max===1?1:val;
  const delta=amount[i]-before;lifted+=delta;done+=delta;
 }
 if(dispense){
  if(spots)robotSpray(robot,xmin+sprayX/spots/ppm,zmin+sprayY/spots/ppm);
 }else if(robot)robot.lastWash={x:end,z:bot};
 else lastHit=hit.clone();
 workChanged=true;
 return lifted;
}
function scrape(hit,robot=null){
 let removed=false;
 for(const g of gums){
  if(!g.visible)continue;
  if(robot){
   // The blade spans the washing head and cannot reach onto a different step.
   if(Math.abs(g.position.y-hit.y)>.06||g.position.distanceTo(hit)>robot.radius+.04)continue;
  }else if(Math.hypot(g.position.x-player.x,g.position.z-player.z)>.5||g.position.distanceTo(hit)>.128)continue;
  g.visible=false;removed=true;
  if(!robot)break;
 }
 if(removed){
  gpu.shadowMap.needsUpdate=true;
  if(!robot&&!remainingGum())swapTool();
 }
 return removed;
}
function remainingGum(){return gums.reduce((sum,p)=>sum+Number(p.visible),0)}
// Only advance past fully washed pixels. The area total can round to 100%
// with a speck still present, so inspection and scoring use this same test.
let dirtIndex=0;
function firstDirt(){
 if(large)return sections.firstDirt();
 while(dirtIndex<count&&(!hardness[dirtIndex]||amount[dirtIndex]>=1))dirtIndex++;
 if(dirtIndex===count)return null;
 return {x:xmin+(dirtIndex%width+.5)/ppm,z:zmin+(Math.floor(dirtIndex/width)+.5)/ppm};
}

// Build the pressure gun in camera space, with the muzzle aligned to the actual hit.
const hand=new T.Group(),gun=new T.Group(),scraper=new T.Group(),blower=new T.Group();
cam.add(hand);hand.add(gun,scraper,blower);scene.add(cam);
function fitted(parent,geometry,c,x,y,z){
 const obj=new T.Mesh(geometry,mat(c));parent.add(obj);obj.position.set(x,y,z);return obj;
}
const brass=new T.MeshStandardMaterial({color:0xc79039,metalness:.5,roughness:.32});
const iron=new T.MeshStandardMaterial({color:0x93a7a9,metalness:.45,roughness:.25});
let pressureSleeve,selector,foamCannon;
const reservoir=new T.MeshStandardMaterial({roughness:.28,emissiveIntensity:.16});
const nozzleTip=[];
function buildTools(){
 const rubber=0x222a2c,amber=0xf7b638;
 function tube(at,end,r,color,r2=r,n=28){
  const part=fitted(gun,new T.CylinderGeometry(r2,r,end-at,n),color,0,0,-(at+end)/2);
  part.rotation.x=-PI/2;return part;
 }
 tube(-.08,.066,.059,rubber,.046);
 tube(.058,.19,.043,amber,.033,12);
 tube(.185,.245,.035,rubber,.021,12);
 for(let i=0;i<6;i++)tube(.08+i*.016,.085+i*.016,.046-i*.0012,rubber);
 tube(.24,.39,.015,iron);
 tube(.38,.412,.021,brass,.021,6);
 tube(.402,.451,.018,0x252b2c);
 for(let i=0;i<4;i++)tube(.405+i*.011,.409+i*.011,.019,rubber);
 nozzleTip.push(tube(.45,.47,.017,brass,.012),tube(.468,.481,.012,amber,.014),tube(.48,.484,.010,black));
 pressureSleeve=tube(.212,.336,.033,iron,.023,12);
 selector=tube(.416,.452,.025,new T.MeshStandardMaterial({color:amber,roughness:.47}),.023,12);
 // The collar and reservoir show the selected cleaner.
 foamCannon=new T.Group();gun.add(foamCannon);
 const collar=fitted(foamCannon,new T.CylinderGeometry(.028,.034,.065,16),reservoir,0,0,-.447);
 collar.rotation.x=PI/2;
 fitted(foamCannon,new T.CylinderGeometry(.022,.025,.044,14),rubber,0,-.042,-.426);
 fitted(foamCannon,new T.CylinderGeometry(.031,.049,.033,18),0xe3ffed,0,-.078,-.426);
 fitted(foamCannon,new T.CylinderGeometry(.049,.047,.108,18),reservoir,0,-.148,-.426);
 for(const y of [-.101,-.191])fitted(foamCannon,new T.CylinderGeometry(.05,.05,.009,18),0xeafff6,0,y,-.426);
 // Short ribbed housing and a broad, flat air outlet.
 const orange=0xe87916;
 fitted(blower,new T.BoxGeometry(.136,.112,.17),orange,0,-.005,-.055);
 fitted(blower,new T.BoxGeometry(.03,.026,.14),rubber,0,.073,-.045);
 for(const z of [-.106,.014])fitted(blower,new T.BoxGeometry(.03,.055,.025),orange,0,.052,z);
 for(const side of [-1,1]){
  fitted(blower,new T.CylinderGeometry(.063,.063,.018,24),rubber,.068*side,0,-.058).rotation.z=PI/2;
  for(let i=-2;i<=2;i++)fitted(blower,new T.BoxGeometry(.006,.005,.087),0x566064,.079*side,.016*i,-.058);
 }
 const chute=fitted(blower,new T.CylinderGeometry(.035,.057,.32,24),0x303638,0,0,-.30);
 chute.rotation.x=-PI/2;
 for(let i=0;i<4;i++)fitted(blower,new T.CylinderGeometry(.058,.058,.009,24),rubber,0,0,-.153-i*.016).rotation.x=-PI/2;
 fitted(blower,new T.BoxGeometry(.109,.049,.082),rubber,0,0,-.48);
 fitted(blower,new T.BoxGeometry(.114,.055,.014),orange,0,0,-.516);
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
const jets=new T.BufferGeometry(),lines=new Float32Array(240*6);
jets.setAttribute('position',new T.BufferAttribute(lines,3).setUsage(T.DynamicDrawUsage));
const stream=new T.LineSegments(jets,new T.LineBasicMaterial({color:0xbce9ff,transparent:true,opacity:.40,depthWrite:false,blending:T.AdditiveBlending}));
stream.frustumCulled=false;scene.add(stream);
// A flowing plume of rounded, opaque clumps. Individual clumps expand
// as they leave the foamer instead of flashing along a straight water jet.
const frothGeo=new T.BufferGeometry(),flecks=new Float32Array(168*3);
const spread=Array.from({length:168},()=>[rand()*2*PI,Math.sqrt(rand())]);
frothGeo.setAttribute('position',new T.BufferAttribute(flecks,3).setUsage(T.DynamicDrawUsage));
const frothJet=new T.Points(frothGeo,new T.ShaderMaterial({
 uniforms:{foamTint:{value:new T.Color()}},
 vertexShader:`varying float scale;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*p;
  scale=fract(float(gl_VertexID)*.618034);
  gl_PointSize=clamp((12.+scale*22.)/(-p.z),2.,82.);
 }`,
 fragmentShader:`varying float scale;
 uniform vec3 foamTint;
 void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float d=dot(p,p);
  if(d>=1.)discard;
  float light=clamp(.66-.31*p.y-.28*p.x-.42*d+scale*.2,0.,1.);
  vec3 c=mix(foamTint*.72,mix(foamTint,vec3(1.),.45),light);
  float sparkle=1.-smoothstep(.04,.24,length(p+vec2(.22,.37)));
  gl_FragColor=vec4(c+.15*sparkle,(1.-smoothstep(.5,1.,d))*.93);
 }`,
 transparent:true,depthWrite:false
}));
frothJet.frustumCulled=false;frothJet.visible=false;scene.add(frothJet);
function toolPose(distance,spray,time){
 gun.visible=!scraping&&!blowing;scraper.visible=scraping;blower.visible=blowing;
 const aspect=clamp(cam.aspect,.65,1.35)/cam.zoom;
 hand.scale.setScalar(1/Math.sqrt(cam.zoom));
 hand.position.set(.155*aspect+(spray?.0012*Math.sin(time*52):0),-.141/cam.zoom,-.235);
 hand.quaternion.setFromUnitVectors(v(0,0,-1),v(0,0,-Math.max(.9,distance)).sub(hand.position).normalize());
 if(blowing){
  hand.position.x*=1.14;hand.position.y-=.025;
  hand.rotation.z=-.23;
 }
 if(scraping){
  hand.position.set(.124/cam.zoom,-.12/cam.zoom,-.28);
  hand.rotation.set(.15,.27,.32);
 }
}
const fringeRay=new T.Raycaster();
function sprayFX(hit,dt,time){
 const origin=gun.localToWorld(v(0,0,-.484));
 const axis=hit.point.clone().sub(origin),side=v(1,0,0).applyQuaternion(cam.quaternion);
 const up=hit.target&&!high?v(Math.sin(player.yaw),0,Math.cos(player.yaw)):axis.clone().cross(side).normalize();
 const width=nozzleWidth(),depth=nozzleDepth();
 const {fine,pinpoint}=patterns[mode];
 if(soaping){
  const travel=time*5.2/Math.max(.7,axis.length());
  const p=v();
  for(let j=0;j<spread.length;j++){
   const f=(j/spread.length+travel)%1,angle=spread[j][0]+time*.82;
   const radius=spread[j][1]*f;
   p.copy(origin).addScaledVector(axis,f).addScaledVector(side,width*radius*Math.cos(angle))
    .addScaledVector(up,depth*radius*Math.sin(angle));
   p.y+=.18*f*(1-f);
   p.toArray(flecks,j*3);
  }
  frothGeo.attributes.position.needsUpdate=true;
 }
 // Keep the edges of upgraded sprays visible all the way to the surface.
 const rays=fine?240:pinpoint?16:Math.min(240,84+Math.round(110*Math.max(0,width-.15)));
 jets.setDrawRange(0,2*rays);
 for(let i=0;i<rays;i++){
  if(soaping&&(i>=16||!walker?.root.visible||walker.complained))break;
  const rim=!fine&&!pinpoint&&i>=rays-24;
  const t=fine?rand():rand()**1.8;
  const e=fine?Math.min(1,t+.013+rand()*.027):rim||pinpoint?1:Math.min(1,t+.09+rand()*.45);
  // Sample the actual spray cone as well as the centreline, including a wide fan.
  const fringe=dt>0&&i<16&&walker?.root.visible&&!walker.complained;
  const a=fringe?i*PI/4:rim?(i+rand()*.4)*PI/12:rand()*PI*2;
  const r=fringe?(i<8?.86:.36):rim?.94+rand()*.06:Math.sqrt(rand());
  const flow=axis.clone().addScaledVector(side,Math.cos(a)*r*width).addScaledVector(up,Math.sin(a)*r*depth);
  if(fringe){
   fringeRay.far=flow.length();
   fringeRay.set(origin,flow.clone().normalize());
   const person=fringeRay.intersectObject(walker.body,true)[0];
   if(person){
    fringeRay.far=person.distance;
    if(!fringeRay.intersectObjects(hits,false).length)upsetWalker('splash');
   }
  }
  if(soaping)continue;
  origin.clone().addScaledVector(flow,t).toArray(lines,i*6);
  origin.clone().addScaledVector(flow,e).toArray(lines,i*6+3);
 }
 const scatter=soaping?1.45:(fine||pinpoint) ? .8 : 2.8;
 for(let i=0;i<(soaping?7:pinpoint?4:14);i++){
  const vel=v(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(scatter);
  vel.addScaledVector(hit.normal,soaping||fine ? .38+rand()*.74:1.7+rand()*1.4);
  const a=rand()*PI*2,r=fine?Math.sqrt(rand()):rand()*.85;
  const pos=hit.point.clone().addScaledVector(side,width*r*Math.cos(a)).addScaledVector(up,depth*r*Math.sin(a));
  specks.push({pos,vel,life:.12+rand()*.25,puff:!pinpoint&&i<3,suds:soaping});
 }
 if(specks.length>particleCount)specks.splice(0,specks.length-particleCount);
 if(!soaping)jets.attributes.position.needsUpdate=true;
}
function particles(dt){
 let count=0;
 for(let i=specks.length-1;i>=0;i--){
  const p=specks[i];p.life-=dt;
  if(p.life<=0||p.pos.y<-.16){specks.splice(i,1);continue}
  p.vel.y-=dt*9.81;p.pos.addScaledVector(p.vel,p.puff?dt*.3:dt);
  p.pos.toArray(positions,count*3);sizes[count]=p.suds?27:p.puff?98:6;
  opacity[count++]=p.life*(p.suds?2.5:p.puff?.5:3);
 }
 for(let a of Object.values(mistGeo.attributes))a.needsUpdate=true;
 mistGeo.setDrawRange(0,count);
}

// The music is mixed quietly in the export, independently of the tool effects.
const track=$('soundtrack'),musicButton=$('music');
const musicKey='pwt.3d.music',timeKey='pwt.3d.musicTime';
let musicOn=true,musicStarted=false;
try{
 musicOn=localStorage.getItem(musicKey)!=='off';
 const time=Number(sessionStorage.getItem(timeKey));
 if(time>0)track.addEventListener('loadedmetadata',()=>{track.currentTime=time%track.duration},{once:true});
}catch{}
function musicUI(){
 musicButton.setAttribute('aria-pressed',String(musicOn));
 musicButton.querySelector('span').textContent=musicOn?'On':'Off';
 musicButton.title=musicOn?'Mute music':'Play music';
}
function startMusic(e){
 if(!musicOn||document.hidden||!track.paused||musicButton.contains(e?.target))return;
 musicStarted=true;
 track.play().catch(error=>{
  if(error.name==='AbortError')return;
  musicStarted=false;
  if(track.error){musicOn=false;musicUI();musicButton.title='Music unavailable'}
 });
}
musicButton.onclick=()=>{
 musicOn=!musicOn;
 try{localStorage.setItem(musicKey,musicOn?'on':'off')}catch{}
 if(musicOn)startMusic();else track.pause();
 musicUI();play.focus({preventScroll:true});
};
musicUI();
document.addEventListener('pointerdown',startMusic);
document.addEventListener('keydown',e=>{if(!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey)startMusic(e)});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)track.pause();
 else if(musicStarted)startMusic();
});
addEventListener('pagehide',()=>{
 if(track.readyState)try{sessionStorage.setItem(timeKey,String(track.currentTime))}catch{}
 track.pause();
});

// Filtered airflow, surface splash and a low electric motor.
let ac,master,air,impact,pump,filter,fizz,fan,fanTone,enabled=true,lastAudio=0,voice='';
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
  fan=channel();
  fanTone=hiss('bandpass',340,3.1,fan);
  hiss('lowpass',830,.6,fan);
  hiss('bandpass',620,.8,impact);hiss('bandpass',4700,.65,air);
  // A separate, soft foam-cannon sound. Filtered air breaks into uneven
  // bursts with tiny rising pops as bubbles burst. No per-frame audio nodes.
  fizz=channel();
  const rate=ac.sampleRate,bufFoam=ac.createBuffer(1,rate*4,rate);
  const data=bufFoam.getChannelData(0);
  let low=0,body=0;
  for(let i=0;i<data.length;i++){
   const t=i/rate;
   low+=.12*(rand()*2-1-low);body+=.016*(low-body);
   const pulse=.65+.22*Math.sin(51*t+2*Math.sin(13*t))+.13*Math.sin(89*t);
   data[i]=(low-body)*pulse;
  }
  for(let i=0;i<data.length;i+=Math.floor(rate*(.012+rand()*.055))){
   const hz=146+rand()**2*590,len=.026+rand()*.052,volume=.21+rand()*.42;
   for(let j=0;j<len*rate;j++){
    const t=j/rate,k=t/len;
    data[(i+j)%data.length]+=volume*Math.sin(PI*k)*Math.exp(-3*k)*Math.sin(2*PI*hz*t*(1+.4*k));
   }
  }
  const foamNoise=ac.createBufferSource();foamNoise.buffer=bufFoam;foamNoise.loop=true;
  const diffuser=ac.createBiquadFilter();diffuser.type='lowpass';diffuser.frequency.value=1580;
  foamNoise.connect(diffuser);diffuser.connect(fizz);foamNoise.start();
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
 const next=on?(blowing?'fan':soaping?'foam':'water'):'';
 if(next===voice&&on&&ac.currentTime-lastAudio<.045)return;
 voice=next;lastAudio=ac.currentTime;
 const water=voice==='water',bubbling=voice==='foam';
 level(fan,voice==='fan'?.67:0,voice==='fan'?.11:.15);
 fanTone.frequency.setTargetAtTime(voice==='fan'?1180:340,ac.currentTime,.18);
 level(air,water ? .34:0,water ? .025:.04);
 level(impact,water ? .43+.28*dirt+.13*rand():0,.04);
 level(pump,water ? .09:bubbling ? .035:voice==='fan'?.17:0,on ? .07:.1);
 level(fizz,bubbling ? 1.27:0,bubbling ? .025:.054);
 if(water)filter.frequency.setTargetAtTime(2700+500*dirt+speed*.31+rand()*270,ac.currentTime,.08);
}
$('audio').onclick=()=>{
 enabled=!enabled;$('audio').setAttribute('aria-pressed',String(enabled));
 $('audio').title=enabled?'Mute effects':'Enable effects';
 $('audio').querySelector('span').textContent=enabled?'On':'Off';if(enabled)soundInit();
 if(master)level(master,enabled?.55:0,.03);
 play.focus({preventScroll:true});
};



const board=$('board'),modal=$('modal');
const quoteFor=job=>Math.round(job.area*2500);
const padded=num=>String(num).padStart(2,'0');
const targetURL=j=>{
 const link=new URL(location.href);
 link.hash='';link.searchParams.set('job',j.id);return link.href;
};
// The starter stays open even after a prestige loss. Scores are in hundredths.
// Use the same one-decimal average the player sees. No reviews yet counts as zero.
const reviewScore=()=>Number(averageRating(ledger.reviews))||0;
function requirements(job,score=reviewScore()){
 const terms=[];
 if(job.id!==1)terms.push([job.points+' prestige',ledger.prestige>=job.points*100]);
 const stars=job.points>=300?4.5:job.points>=100?4:job.points>=50?3.5:0;
 if(stars)terms.push([stars.toFixed(1)+' ★',score>=stars]);
 if(job.elevated)terms.push(['Jet pack',!needsPack(job)]);
 return terms;
}
const eligible=job=>!!job&&requirements(job).every(([,met])=>met);
function setupBoard(){
 $('title').textContent=$('siteName').textContent=site.name;
 document.title='Pressure Washing Tycoon · '+site.name;
 play.setAttribute('aria-label',site.name+(touchControls?'. Walk with the joystick. Drag here to look around. Hold the tool button to wash or scrape.':'. Click to look around or use the arrow keys.'));
 $('number').textContent='Job '+padded(id)+'   /   '+site.area.toLocaleString('en-US')+' m²';
 $('surface').textContent=site.surface;
 $('quote').textContent=money(quoteFor(site));$('swap').disabled=!site.gum.length;
 for(const j of jobs){
  const a=document.createElement('a'),thumb=canvas(232,152);
  const [l,r,t,b]=j.bounds;
  const rotate=b-t>r-l;
  thumb.translate(116,76);
  if(rotate)thumb.rotate(-PI/2);
  const factor=Math.min(15.3,209/Math.max(b-t,r-l),130/Math.min(b-t,r-l));
  thumb.scale(factor,factor);thumb.translate(-(r+l)/2,-(b+t)/2);
  thumb.lineWidth=1.3/factor;plan(thumb,j,'#edbd62','#ffe3ab');
  a.href=targetURL(j);a.dataset.id=j.id;
  if(j===site){
   a.setAttribute('aria-current','page');
   a.onclick=e=>{
    e.preventDefault();
    if(!eligible(j))return;
    if(!finished)return closeBoard();
    board.close();reset();play.focus();
   };
  }
  const copy=document.createElement('div');
  for(const [tag,value] of [['b',padded(j.id)+' · '+j.name],['span',j.surface+(j.loose?' · '+j.loose:'')],['em',j.area.toLocaleString('en-US')+' m²  ·  '+money(quoteFor(j))+'  ·  +'+j.points+' prestige']]){
   const line=document.createElement(tag);line.textContent=value;copy.append(line);
  }
  copy.append(document.createElement('strong'));
  const preview=document.createElement('div'),rating=document.createElement('span');
  preview.className='jobPreview';
  rating.className='jobRating';
  rating.setAttribute('role','img');
  preview.append(thumb.canvas,rating);
  a.append(preview,copy);$('offers').append(a);
 }
}
// Store only the job and the incident, with the same hundredths of prestige
// used by the invoice. Opening a receipt or the history never charges again.
const pedestrianCost=25;
const complaintReason={
 splash:'“You soaked me!”',
 noise:'“That leaf blower is too loud!”', // Receipts and history from earlier versions.
 blower:'“Watch where you point that blower!”'
};
function reportCard(report,history=false){
 const job=jobs[(report.job??id)-1],customer=report.kind==='work';
 const card=document.createElement('article'),heading=document.createElement('h4');
 card.className='report'+(customer?'':' person');
 heading.textContent=customer?'Customer Complaint':'Pedestrian Complaint'+(report.count>1?'s × '+report.count:'');
 const loss=document.createElement('strong');
 loss.textContent='−'+points(report.loss)+' prestige';
 heading.append(loss);
 const message=document.createElement('span');
 const who=history?(customer?job.client+' · ':'')+job.name+' · ':'';
 message.textContent=who+(customer?report.reason:complaintReason[report.kind]);
 card.append(heading,message);
 return card;
}
function setHistory(open){
 $('history').hidden=!open;
 $('offers').hidden=$('warning').hidden=open;
 $('complaints').setAttribute('aria-expanded',String(open));
 $('historyAction').textContent=open?'‹ Show jobs':'View history ›';
 if(!open)return;
 const list=$('historyList');
 list.replaceChildren();
 if(!ledger.complaints.length)list.textContent='No complaints filed.';
 for(let i=ledger.complaints.length-1;i>=0;i--)list.append(reportCard(ledger.complaints[i],true));
 $('history').scrollTop=0;
}
$('complaints').onclick=()=>setHistory($('history').hidden);
function complaintTotals(){
 const customers=ledger.complaints.filter(report=>report.kind==='work').length;
 $('customerTotal').textContent='Customer · '+customers;
 $('pedestrianTotal').textContent='Pedestrian · '+(ledger.complaints.length-customers);
 $('complaints').classList.toggle('hasReports',!!ledger.complaints.length);
}
function invoiceIssues(){
 const list=$('invoiceIssues');
 list.replaceChildren();
 list.hidden=!(receipt.customer||receipt.blowerUsed||receipt.blowerHits||receipt.splashes);
 if(list.hidden)return;
 const base=document.createElement('div');
 base.className='line';
 base.textContent=(receipt.customer?'Full job prestige':'Cleaning prestige')+'  +'+points(receipt.customer?site.points*100:receipt.change);
 list.append(base);
 if(receipt.customer)list.append(reportCard(receipt.customer));
 if(receipt.blowerUsed)list.append(reportCard({kind:'noise',loss:pedestrianCost}));
 if(receipt.blowerHits)list.append(reportCard({kind:'blower',count:receipt.blowerHits,loss:receipt.blowerHits*pedestrianCost}));
 if(receipt.splashes)list.append(reportCard({kind:'splash',count:receipt.splashes,loss:receipt.splashes*pedestrianCost}));
}
function filePedestrianComplaint(kind){
 const counts=kind==='blower'?ledger.blowerHits:ledger.splashes;
 counts[id]=(counts[id]||0)+1;
 ledger.complaints.push({job:id,kind,loss:pedestrianCost});
 ledger.prestige-=pedestrianCost;
 saveLedger();
 complaint=3;
 complaintNotice='Pedestrian Complaint · '+complaintReason[kind]+' · −'+points(pedestrianCost)+' prestige';
}
function fileCustomerComplaint(soil){
 const missed=[];
 if(soil>0)missed.push('dirt');
 if(remainingGum())missed.push('gum');
 if(debris?.remaining)missed.push(site.loose.toLowerCase());
 const last=missed.pop(),items=missed.length?missed.join(', ')+' and '+last:last;
 // The quality deduction in assess already covers this loss.
 receipt.customer={job:id,kind:'work',reason:'“You left '+items+' behind.”',loss:site.points*100-receipt.change};
 ledger.complaints.push(receipt.customer);
}

const bestStreak=()=>Math.max(0,...Object.values(ledger.achievements));
function updateAvailability(){
 complaintTotals();
 $('awardTotal').textContent=Object.keys(ledger.achievements).length+' / '+jobs.length;
 $('currentStreak').textContent=ledger.streak;
 $('bestStreak').textContent=bestStreak();
 $('boardPrestige').textContent='Your prestige · '+points(ledger.prestige);
 const score=reviewScore();
 const ratings=new Map(ledger.reviews.map(r=>[r.job,r.stars]));
 for(const a of $('offers').querySelectorAll('a')){
  const job=jobs[Number(a.dataset.id)-1],terms=requirements(job,score);
  const stars=ratings.get(job.id),rating=a.querySelector('.jobRating');
  rating.textContent=stars?starText(stars):'Not rated';
  rating.classList.toggle('rated',!!stars);
  rating.title=stars?'Your latest rating · '+stars+' out of 5 stars':'No customer review yet';
  rating.setAttribute('aria-label',rating.title);
  const locked=terms.some(([,met])=>!met);
  const label=terms.map(([text,met])=>text+(locked&&met?' ✓':'')).join(' · ');
  a.querySelector('strong').textContent=job.id===1?'Starter · Always open':(locked?'Requires ':'Unlocked · ')+label;
  a.classList.toggle('locked',locked);
  if(locked){a.removeAttribute('href');a.setAttribute('aria-disabled','true')}
  else{a.href=targetURL(job);a.removeAttribute('aria-disabled')}
  const name=a.querySelector('b'),level=ledger.achievements[job.id];
  name.textContent=padded(job.id)+' · '+job.name;
  if(level){
   const medal=document.createElement('span');
   medal.className='medal';medal.textContent='★ Perfect · Level '+level;
   name.append(medal);
  }else if(ledger.completed.includes(job.id))name.append(' ✓');
 }
}
function openBoard(){
 readLedger();updateAvailability();setHistory(false);
 clearInput();if(document.pointerLockElement===play)document.exitPointerLock();
 if(modal.open)modal.close();
 $('warning').textContent=!finished&&(done>0||remainingGum()<gums.length||(debris&&debris.remaining<debris.count))?'Switching jobs clears your progress on this job.':'Gold shows the area to wash. Missed dirt costs prestige and can cost you the entire payment.';
 $('warning').textContent+=' A new invoice replaces that job’s review and any reply. Only the latest rating counts.';
 board.showModal();
 $('offers').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
}
function closeBoard(){board.close();if(finished)showDialog(true);else play.focus()}
$('browse').onclick=$('list').onclick=openBoard;
$('back').onclick=closeBoard;
board.oncancel=e=>{e.preventDefault();closeBoard()};
$('again').onclick=()=>{
 if(finished){readLedger();if(!eligible(site)){openBoard();return}}
 modal.close();reset();play.focus();
};
// Keep the marker legible even when a single dirty pixel is smaller than
// a screen pixel. The same ring sits above the player arrow on the map.
const dirtTarget=$('dirtTarget');
{
 const ctx=dirtTarget.getContext('2d');
 ctx.beginPath();ctx.arc(48,48,34,0,2*PI);
 for(const [color,line] of [['#271326',17],['white',12],['#ff256a',7]]){
  ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke();
 }
 ctx.beginPath();ctx.arc(48,48,6,0,2*PI);
 ctx.lineWidth=4;ctx.strokeStyle='white';ctx.stroke();ctx.fillStyle='#ff256a';ctx.fill();
}
function overview(){
 const spot=dirtVision()&&done>=area*.99?firstDirt():null;
 dirtTarget.hidden=true;
 if(spot){
  const {x,z}=spot,p=v(...pose(site,x,z,floorAt(x,z)+.003)).project(renderedCamera);
  if(Math.abs(p.x)<=1&&Math.abs(p.y)<=1&&Math.abs(p.z)<=1){
   dirtTarget.style.left=(1+p.x)*50+'%';dirtTarget.style.top=(1-p.y)*50+'%';
   dirtTarget.hidden=false;
  }
 }
 const map=$('overview');map.hidden=!highlight;if(!highlight)return;
 const ctx=map.getContext('2d');
 ctx.clearRect(0,0,488,348);ctx.save();
 const scale=Math.min(414/(xmax-xmin),274/(zmax-zmin));
 ctx.translate(244,174);ctx.scale(scale,scale);ctx.translate(-(xmax+xmin)/2,-(zmin+zmax)/2);
 ctx.lineWidth=2/scale;plan(ctx,site,'#56766a','#d0ddd5');
 ctx.fillStyle='#ff4175';
 const dot=Math.max(.01,4/scale);
 if(large)sections.overview(ctx);
 else for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=y*width+x;if(hardness[i]&&amount[i]<1){
   ctx.fillRect(xmin+x/ppm,zmin+y/ppm,dot,dot);x+=Math.max(0,Math.floor(dot*ppm*.64)-1);
  }
 }
 debris?.map(ctx,scale);
 ctx.fillStyle='#ffda60';
 for(const g of gums)if(g.visible){
  ctx.beginPath();ctx.arc(g.position.x,g.position.z,7/scale,0,2*PI);ctx.fill();
 }
 for(const [index,bot] of bots.entries()){
  ctx.fillStyle=robotColor(index);ctx.strokeStyle='#10221e';ctx.lineWidth=2/scale;
  ctx.beginPath();ctx.arc(bot.x,bot.z,6/scale,0,2*PI);ctx.fill();ctx.stroke();
 }
 ctx.save();
 ctx.translate(clamp(player.x,xmin-20/scale,xmax+20/scale),clamp(player.z,zmin-20/scale,zmax+20/scale));
 ctx.rotate(-player.yaw);ctx.scale(1/scale,1/scale);ctx.fillStyle='#fff';ctx.strokeStyle='#10221e';ctx.lineWidth=3;
 ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(13,13);ctx.lineTo(0,8);ctx.lineTo(-13,13);ctx.closePath();
 ctx.fill();ctx.stroke();ctx.restore();
 if(spot)ctx.drawImage(dirtTarget,spot.x-24/scale,spot.z-24/scale,48/scale,48/scale);
 ctx.restore();
}


// The 3D business ledger stays in this browser.
// Integer cents and hundredths of a prestige point keep repeated invoices stable.
const bookKey='pwt.3d.accounts.1';
const money=n=>'$'+(n/100).toLocaleString('en-US',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2});
const points=n=>String(n/100);
let ledger={cash:0,prestige:0},receipt=null,stored=true;
// Native dialogs sit above the game, so give each one the same fixed readout.
const ratingBadge=document.querySelector('#bill .careerRating');
for(const dialog of document.querySelectorAll('dialog'))dialog.append(ratingBadge.cloneNode(true));
const ratingBadges=document.querySelectorAll('.careerRating'),reviewBoard=$('reviewBoard');
for(const badge of ratingBadges){
 if(reviewBoard.contains(badge)){
  badge.disabled=true;
  badge.removeAttribute('title');
 }else badge.onclick=showCustomerReviews;
}
function balances(){
 const score=averageRating(ledger.reviews);
 for(const badge of ratingBadges){
  badge.querySelector('b').textContent=score;
  const rating=score==='—'?'No customer ratings yet':'Average customer rating '+score+' out of 5';
  badge.setAttribute('aria-label',badge.disabled?rating:'Open customer reviews. '+rating);
 }
 $('cash').textContent=money(ledger.cash);
 $('prestige').textContent=points(ledger.prestige);
}
function readLedger(){
 flushProducts();
 try{
  const record=JSON.parse(localStorage.getItem(bookKey));
  if(Number.isSafeInteger(record?.cash)&&Number.isSafeInteger(record?.prestige))ledger=record;
 }catch{stored=false}
 loadGear();balances();
}
function assess(remaining){
 const charge=quoteFor(site);
 const paid=Math.round(charge*clamp((.25-remaining)/.20));
 const full=site.points*100;
 const change=remaining>0?Math.min(full-1,Math.round(full*(1-2*clamp(remaining/.20)))):full;
 return {charge,paid,change};
}
function recordAchievement(){
 // Penalties have already changed the balance. Apply them only to the net
 // shown on the receipt and the decision about this job's achievement.
 receipt.splashes=ledger.splashes[id]||0;
 delete ledger.splashes[id];
 receipt.blowerHits=ledger.blowerHits[id]||0;
 delete ledger.blowerHits[id];
 receipt.net=receipt.change-pedestrianCost*(receipt.splashes+receipt.blowerHits);
 receipt.previousStreak=ledger.streak;
 receipt.previousLevel=ledger.achievements[id]||0;
 if(receipt.net===site.points*100){
  ledger.streak++;
  ledger.achievements[id]=Math.max(receipt.previousLevel,ledger.streak);
 }else ledger.streak=0;
 receipt.streak=ledger.streak;
}
function invoice(){
 if(!started||finished||modal.open||board.open||shop.open)return;
 // Keep the original weighting for sites that require the scraper.
 const soil=firstDirt()?Math.max(Number.EPSILON,clamp(1-done/area)):0;
 let left=gums.length?.92*soil+.08*remainingGum()/gums.length:soil;
 // Loose pieces count as missed dirt. Moving them never washes the surface.
 if(debris)left+=.08*(1-left)*debris.remaining/debris.count;
 finished=true;
 receipt=assess(left);
 readLedger();
 if(left>.05+Number.EPSILON)fileCustomerComplaint(soil);
 recordAchievement();
 const review=customerReview(site,receipt,left,ledger.reviews);
 ledger.reviews=ledger.reviews.filter(r=>r.job!==id);
 ledger.tipsEarned+=review.tip;
 receipt.reviewIndex=ledger.reviews.length;
 ledger.reviews.push(review);
 if(receipt.paid&&!ledger.completed.includes(site.id))ledger.completed.push(site.id);
 ledger.cash+=receipt.paid+review.tip;ledger.prestige+=receipt.change;
 saveLedger();showDialog(true);
}
function showReceipt(){
 const {charge,paid,change}=receipt;
 modal.querySelector('h2').textContent=paid===0?'Payment declined':paid===charge?'Paid in full':'Partial payment';
 modal.querySelector('p').textContent='Invoice sent to '+site.client+'. '+(paid===0?'Too much dirt was left behind.':paid<charge?'The client deducted for missed dirt.':change<site.points*100?'Missed dirt reduced your prestige.':'');
 invoiceIssues();
 $('charge').textContent=money(charge);$('paid').textContent=money(paid);
 const review=ledger.reviews[receipt.reviewIndex];
 $('tipLine').hidden=!review?.tip;
 $('receiptReview').hidden=!review;
 if(review){
  $('tip').textContent='+'+money(review.tip);
  $('receiptStars').textContent=starText(review.stars);
  $('receiptStars').setAttribute('aria-label',review.stars+' out of 5 stars');
  $('receiptQuote').textContent=review.body;
 }
 const net=receipt.net??change;
 $('change').textContent=(net>0?'+':'')+points(net);
 $('change').style.color=net<0?'#ff9b86':'';
 const award=$('awardResult'),{streak,previousStreak,previousLevel}=receipt;
 award.hidden=streak===undefined;
 if(!award.hidden){
  award.classList.toggle('won',streak>0);
  $('awardTitle').textContent=streak?(previousLevel===0?'Achievement earned':streak>previousLevel?'Achievement upgraded':'Perfect job'):
   previousStreak?'Perfect streak ended':'No perfect score';
  $('awardDetails').textContent=streak?
   site.name+' · Level '+Math.max(previousLevel,streak)+' · '+streak+' in a row':
   (previousStreak?'Previous streak '+previousStreak+' · Best '+bestStreak():'Earn full prestige with no penalties to start a streak.');
 }
 $('summary').textContent='Balance '+money(ledger.cash)+'  ·  Prestige '+points(ledger.prestige)+(stored?'':' · Could not save in this browser.');
}
$('invoice').onclick=invoice;

function saveReply(index,review,text){
 readLedger();
 const target=ledger.reviews[index];
 if(!target||target.job!==review.job||target.body!==review.body||target.reply!==review.reply)return false;
 const previous=target.reply;
 target.reply=text;
 saveLedger();
 if(!stored)target.reply=previous;
 return stored;
}
function showCustomerReviews(){
 if(!started||reviewBoard.open)return;
 clearInput();
 if(document.pointerLockElement===play)document.exitPointerLock();
 openReviews(ledger,jobs,money,saveReply);
}
$('boardReviews').onclick=showCustomerReviews;
reviewBoard.onclose=()=>{
 if(!document.querySelector('dialog[open]'))play.focus({preventScroll:true});
};
$('receiptReview').onclick=()=>openReviews(ledger,jobs,money,saveReply,receipt.reviewIndex);


const leaderboard=$('leaderboard');
function showScores(){
 if(!started||leaderboard.open)return;
 clearInput();
 if(document.pointerLockElement===play)document.exitPointerLock();
 openScores(ledger,points);
}
for(const button of document.querySelectorAll('[data-scores]'))button.onclick=showScores;
leaderboard.onclose=reviewBoard.onclose;

// Named snapshots are separate from the automatic 3D business ledger.
// IndexedDB can keep the original dirt and foam arrays without rounding them.
const saves=$('saves'),pendingKey='pwt.3d.resume',saveList=$('savedList'),saveName=$('saveName');
function slot(action,name,data){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('pwt.3d.saves',1);
  open.onupgradeneeded=()=>open.result.createObjectStore('games');
  open.onerror=()=>reject(open.error);
  open.onsuccess=()=>{
   const db=open.result;
   const tx=db.transaction('games',action==='put'?'readwrite':'readonly');
   const games=tx.objectStore('games');
   const req=action==='put'?games.put(data,name):action==='get'?games.get(name):games.getAllKeys();
   tx.oncomplete=()=>{db.close();resolve(req.result)};
   tx.onabort=()=>{db.close();reject(tx.error)};
  };
 });
}
function snapshot(){
 return {id,ledger,player,flight,mode,connected,tank,filling,soaping,magick,scraping,blowing,loose:debris?.snapshot(),down,previousLook,
  zoom:cam.zoom,receipt,done,robots:bots.map(robotSave),selectedRobot,gum:gums.map(p=>p.visible),amount,foam,treatment,tiles:sections?.snapshot()};
}
const savedRows=$('savedRows');
function selectSave(){
 for(const button of savedRows.querySelectorAll('[aria-pressed]')){
  button.setAttribute('aria-pressed',String(button.value===saveName.value.trim()));
 }
}
async function listSaves(){
 const names=await slot('list');
 savedRows.replaceChildren();
 if(!names.length)savedRows.textContent='No saved games yet.';
 for(const name of names){
  const row=document.createElement('div'),pick=document.createElement('button'),load=document.createElement('button');
  row.className='line';
  pick.textContent=pick.value=name;
  pick.setAttribute('aria-pressed','false');
  pick.onclick=()=>{saveName.value=name;selectSave();$('saveMessage').textContent=''};
  load.textContent='Load';load.setAttribute('aria-label','Load '+name);
  load.onclick=()=>loadGame(name);
  row.append(pick,load);savedRows.append(row);
 }
 selectSave();
 savedRows.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
}
async function openSaves(){
 if(!started||saves.open)return;
 clearInput();
 if(document.pointerLockElement===play)document.exitPointerLock();
 $('saveMessage').textContent='';saveName.value='';
 savedRows.textContent='Loading saved games…';
 $('saveNow').disabled=saveList.disabled=true;
 saves.showModal();saveName.focus();
 try{await listSaves();$('saveNow').disabled=saveList.disabled=false}
 catch{savedRows.replaceChildren();$('saveMessage').textContent='Game storage is unavailable in this browser.'}
}
for(const button of document.querySelectorAll('[data-saves]'))button.onclick=openSaves;
$('closeSaves').onclick=()=>saves.close();
saves.onclose=()=>{if(!board.open&&!modal.open)play.focus({preventScroll:true})};
saveName.oninput=selectSave;
$('saveForm').onsubmit=async e=>{
 e.preventDefault();
 const name=saveName.value.trim();
 if(!name){$('saveMessage').textContent='Enter a game name.';return}
 if(savedRows.querySelector('[aria-pressed=true]')&&!window.confirm('Replace “'+name+'” with this game?'))return;
 $('saveNow').disabled=saveList.disabled=true;
 try{
  $('saveMessage').textContent='Saving…';
  await slot('put',name,snapshot());
  await listSaves();
  $('saveMessage').textContent='Saved “'+name+'” · '+site.name;
 }catch{$('saveMessage').textContent='Could not save. Check available browser storage.'}
 finally{$('saveNow').disabled=saveList.disabled=false}
};
async function loadGame(name){
 if(!window.confirm('Load “'+name+'”? This replaces your current job and business.'))return;
 $('saveNow').disabled=saveList.disabled=true;
 try{
  $('saveMessage').textContent='Loading…';
  const record=await slot('get',name);
  if(!saves.open)return;
  if(!jobs[record.id-1])throw Error();
  // Job geometry is built at startup. Keep the slot name out of the URL.
  sessionStorage.setItem(pendingKey,name);
  location.assign(targetURL(jobs[record.id-1]));
 }catch{
  $('saveNow').disabled=saveList.disabled=false;
  $('saveMessage').textContent='Could not load this game. Your current job is unchanged.';
 }
}
async function pendingGame(){
 let name;
 try{
  name=sessionStorage.getItem(pendingKey);
  if(!name)return;
  sessionStorage.removeItem(pendingKey);
  const game=await slot('get',name);
  if(game?.id===id&&game.amount.length===count)return game;
 }catch{}
 if(name)window.alert('Could not load this game. Your current business is unchanged.');
}
function restoreGame(game){
 Object.assign(player,game.player);Object.assign(flight,game.flight);
 ({mode,connected,tank,filling,soaping,previousLook,receipt,done}=game);
 // A saved receipt can predate removal of duplicate reviews.
 if(receipt?.reviewIndex!==undefined)receipt.reviewIndex=ledger.reviews.findIndex(r=>r.job===id);
 magick=!!(game.magick&&gear.magick&&!soaping);
 cam.zoom=game.zoom;cam.updateProjectionMatrix();
 amount.set(game.amount);if(foam&&game.foam)foam.set(game.foam);
 if(treatment&&game.treatment)treatment.set(game.treatment);
 sections?.restore(game.tiles);
 gums.forEach((g,i)=>g.visible=game.gum[i]);
 if(game.down){player.pitch=previousLook;view()}
 // Older snapshots did not have loose pieces. Never add work to them.
 if(debris)debris.reset(game.loose??Array(debris.count).fill(true));
 if(game.scraping)swapTool();
 else if(game.blowing&&gear.blower&&debris)toggleBlower();
 focus=true;workChanged=true;
 saveLedger();fuelUI();equipmentUI();
 if(receipt){finished=true;update(0,performance.now()/1000);renderJob();showDialog(true)}
 else say('Game loaded');
}

// Purchases stay on the 3D account. The hose connection and trigger are per visit.
const shop=$('shop');
const foamUses={
 detergent:'Everyday grime, mud, food and fruit',
 degreaser:'Oil, grease, rubber and soot',
 mossRemover:'Moss and algae',
 scaleRemover:'Salt, mineral scale and rust'
};
for(const [item,{name,color}] of Object.entries(cleaners)){
 const card=document.createElement('article');
 card.className='solution';
 card.style.setProperty('--accent',color);
 card.innerHTML=`<div class="drawing"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 3h8v4H8zM9 7v3l-4 5v12a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V13l-4-4h-8V7M18 12h4l2 3v3h-6zM10 25c-1-6 3-7 7-7 0 4-1 8-7 7zm-1 1 5-5"/></svg></div>
 <div><h3>${name} <span id="${item}Level"></span></h3><p>${foamUses[item]} · Full refill <b id="${item}Refill"></b></p></div>
 <div class="foamActions"><button id="${item}" disabled></button><button id="${item}Upgrade" hidden></button></div>`;
 $('magickAd').before(card);
 $(item+'Upgrade').onclick=e=>{if(e.detail<=1)buy(item,true)};
}
const bottleSizes=[500,1000,2000,4000,8000]; // millilitres
const bottlePrices=base=>bottleSizes.map(size=>base*size/bottleSizes[0]);
const costs={
 sprayer:[75,175,650,1800,5400,15700,43000,112000,280000],
 nozzle:[75,210,710,2000,6100,16200,46000,116000,289000],
 hose:[75],blower:[250],detergent:bottlePrices(75),degreaser:bottlePrices(125),mossRemover:bottlePrices(125),scaleRemover:bottlePrices(125),magick:[1000],
 robot:[10000],robotSpeed:[10000,20000],robotSize:[10000,20000],robotSpot:[10000],robotFoam:[10000],robotScraper:[10000],
 pack:[18000,39000,85000],specs:[499999.95]
};
const robotSpeeds=[.25,.95,1.45],robotWidths=[48,70,94];
const robotUpgrade=item=>item.startsWith('robot')&&item!=='robot';
const patterns=[
 {name:'Round',width:1,depth:1,force:1,color:0xffb837},
 {name:'Focused jet',width:.47,depth:.47,force:3,color:0xff5932},
 {name:'Wide fan',width:1.85,depth:.51,force:.68,color:0x56c9ef},
 {name:'Mister',width:2.15,depth:1.4,force:1,color:0x78f1cd,fine:true},
 {name:'Pinpoint',force:5,color:0xce8cff,pinpoint:true}
];
const gear={};
let selectedRobot=0;
let mode=0,locked=false,connected=false,soaping=false,magick=false;
const power=()=>1+.5*gear.sprayer;
const widthScale=()=>1+.4*gear.nozzle;
function nozzleWidth(){
 // Keep the jet narrow at every upgrade, but always hit a surface sample.
 if(patterns[mode].pinpoint)return Math.max(.012,1/ppm);
 const w=.15*widthScale()*patterns[mode].width;
 return soaping?Math.min(1.5,w+Math.min(.5*w,.2)):w;
}
const nozzleDepth=()=>patterns[mode].pinpoint?nozzleWidth():.15*widthScale()*patterns[mode].depth*(soaping?1.5:1);
const streamPower=()=>patterns[mode].force*power()*(connected?1:.8);
const fullReach=()=>.5*Math.min(1,streamPower());
// Bottle volumes are in millilitres and flow rates in millilitres per second.
const foamFlow=1000/60,centsPerMl=5,magickCapacity=500,magickFlow=50;
let productDirty=false;
function flushProducts(){if(productDirty)saveLedger()}
const ownedCleaners=()=>Object.keys(cleaners).filter(item=>gear[item]);
const foamStock=(item=ledger.cleaner)=>ledger[cleaners[item].stock];
const foamCapacity=(item=ledger.cleaner)=>bottleSizes[Math.max(0,gear[item]-1)];
const bottleLabel=size=>size>=1000?size/1000+' L':size+' mL';
function bottleVolume(stock,size){
 const left=Math.ceil(stock);
 return (size>=1000?left/1000:left)+' / '+bottleLabel(size);
}
const foamVolume=item=>bottleVolume(foamStock(item),foamCapacity(item));
const magickVolume=()=>bottleVolume(ledger.magickMl,magickCapacity);
function loadGear(){
 // Old careers owned one robot, first with combined and then separate upgrades.
 if(!Array.isArray(ledger.robots)){
  const {robot,robotSpeed=robot-1,robotSize=robot-1}=ledger.gear||{};
  ledger.robots=robot>0?[{robotSpeed,robotSize}]:[];
 }
 selectedRobot=clamp(selectedRobot,0,Math.max(0,ledger.robots.length-1));
 const level=(item,n)=>Number.isInteger(n)?clamp(n,0,costs[item].length):0;
 for(const item in costs){
  if(robotUpgrade(item)){
   for(const robot of ledger.robots)robot[item]=level(item,robot[item]);
  }else if(item!=='robot')gear[item]=level(item,ledger.gear?.[item]);
 }
 ledger.completed=[...new Set((Array.isArray(ledger.completed)?ledger.completed:[]).filter(i=>Number.isInteger(i)&&jobs[i-1]))];
 if(!gear.nozzle)mode=0;
 if(!gear.hose)connected=false;
 if(!gear.blower)blowing=false;
 ledger.blowerHits??={};
 // Older records track payment only. They cannot establish perfect work.
 ledger.achievements??={};
 ledger.splashes??={};
 ledger.complaints??=[];
 ledger.reviews??=[];
 if(ledger.tipsEarned===undefined){
  // Earlier careers stored one review per invoice, oldest first.
  ledger.tipsEarned=ledger.reviews.reduce((sum,r)=>sum+r.tip,0);
  const latest=new Map(ledger.reviews.map(r=>[r.job,r]));
  ledger.reviews=ledger.reviews.filter(r=>latest.get(r.job)===r);
 }
 ledger.streak??=0;
 // Old saves used 60 units per bottle. Keep the fraction left in each one.
 for(const [item,{stock}] of Object.entries(cleaners)){
  const size=foamCapacity(item);
  const left=ledger.foamUnit==='mL'?ledger[stock]??size:(ledger[stock]??60)/60*size;
  ledger[stock]=gear[item]?clamp(left,0,size):0;
 }
 ledger.foamUnit='mL';
 const choices=ownedCleaners();
 if(!choices.includes(ledger.cleaner))ledger.cleaner=choices[0]||'detergent';
 // Older saves stored up to ten seconds of Stain-Away per bottle.
 ledger.magickMl=gear.magick?clamp(ledger.magickMl??(ledger.magickLeft??0)/10*magickCapacity,0,magickCapacity):0;
 delete ledger.magickLeft;
 if(!gear.magick)magick=false;
 if(!gear[ledger.cleaner])soaping=false;
}
function saveLedger(){
 ledger.gear={...gear};
 try{localStorage.setItem(bookKey,JSON.stringify(ledger));productDirty=false;stored=true}catch{stored=false}
 balances();
}
const unlockJobs={magick:1,pack:70,specs:80};
function lockedItem(item){
 if(robotUpgrade(item))return !ledger.robots.length;
 return !gear[item]&&ledger.completed.length<(cleaners[item]?1:unlockJobs[item]||0);
}
function itemLevel(item){
 if(item==='robot')return ledger.robots.length;
 return robotUpgrade(item)?ledger.robots[selectedRobot]?.[item]||0:gear[item];
}
function offer(item,upgrade=false){
 if(item==='robot')return costs.robot[0]*100;
 if(item==='magick'&&gear.magick)return Math.ceil((magickCapacity-ledger.magickMl)*costs.magick[0]*100/magickCapacity);
 if(cleaners[item]&&gear[item]&&!upgrade)return Math.ceil((foamCapacity(item)-foamStock(item))*centsPerMl);
 return (costs[item][itemLevel(item)]||0)*100;
}
function robotChoices(select){
 select.replaceChildren(...ledger.robots.map((_,i)=>new Option('Robot '+(i+1),i)));
 select.value=selectedRobot;
 select.style.borderLeftColor=robotColor(selectedRobot);
}
$('shopRobot').onchange=e=>{selectedRobot=Number(e.target.value);displayShop()};
function displayShop(message=''){
 $('storeCash').textContent=money(ledger.cash);
 $('productLock').hidden=!!ledger.completed.length;
 $('robotUpgrades').hidden=!ledger.robots.length;
 robotChoices($('shopRobot'));
 for(const item in costs){
  const level=itemLevel(item)+(robotUpgrade(item)?1:0),price=offer(item),button=$(item);
  if(robotUpgrade(item))button.closest('article').hidden=!ledger.robots.length;
  $(item+'Level').textContent=level&&costs[item].length>1?'Lv. '+level:'';
  button.disabled=!price||price>ledger.cash||lockedItem(item);
  button.classList.toggle('owned',!price);
  button.textContent=price?(level?'Upgrade · ':'Buy · ')+money(price):costs[item].length===1?'Owned':'Max level';
  if(item==='robot'&&level){
   $('robotLevel').textContent=level+' owned';
   button.textContent='Buy another · '+money(price);
  }
  if(cleaners[item]){
   $(item+'Refill').textContent=money(foamCapacity(item)*centsPerMl);
   $(item+'Level').textContent=level?foamVolume(item):bottleLabel(foamCapacity(item));
   const upgrade=$(item+'Upgrade'),cost=offer(item,true);
   upgrade.hidden=!level;
   upgrade.disabled=!stored||!cost||cost>ledger.cash;
   upgrade.textContent=cost?'Upgrade to '+bottleLabel(bottleSizes[level])+' · '+money(cost):'Max capacity';
   upgrade.setAttribute('aria-label',cleaners[item].name+' · '+upgrade.textContent);
  }
  if(item==='magick')$(item+'Level').textContent=level?magickVolume():bottleLabel(magickCapacity);
  if((cleaners[item]||item==='magick')&&level){
   button.textContent=price?'Refill · '+money(price):'Full';
  }
  if(lockedItem(item))button.textContent='Locked';
  button.setAttribute('aria-label',button.closest('article').querySelector('h3').textContent+' · '+button.textContent);
 }
 $('robotInfo').textContent='Ground jobs · '+robotWidths[0]+' cm wide at '+robotSpeeds[0]+' m/s. Press P to program each robot.';
 const change=(values,level)=>values[level]+(level+1<values.length?' → '+values[level+1]:'');
 $('robotSpeedInfo').textContent=change(robotSpeeds,itemLevel('robotSpeed'))+' m/s';
 $('robotSizeInfo').textContent=change(robotWidths,itemLevel('robotSize'))+' cm wide';
 $('packInfo').textContent=lockedItem('pack')?ledger.completed.length+' of '+unlockJobs.pack+' different paid jobs completed.':gear.pack===3?'65 seconds of flight. Press T to fly.':'Press T to fly for '+[20,40,65][gear.pack]+' seconds. Glide down safely when fuel runs out.';
 $('specsInfo').textContent=lockedItem('specs')?ledger.completed.length+' of '+unlockJobs.specs+' different paid jobs · '+money(offer('specs')):gear.specs?'Equipped · Hold H for the map.':'Wear them on every job.';
 const boost=(value,step)=>'×'+value.toFixed(1)+' → ×'+(value+step).toFixed(1);
 $('sprayerInfo').textContent=!gear.sprayer?'50% more cleaning power. Level 2 adds spray lock.':
  offer('sprayer')?'Power '+boost(power(),.5)+(gear.sprayer===1?'. Unlock spray lock with L.':'. Spray lock available.'):'Power ×'+power()+' with spray lock.';
 $('nozzleInfo').textContent=!gear.nozzle?'40% wider spray. Press N for Round, Focused jet, Wide fan, Mister or Pinpoint.':
  offer('nozzle')?'Spray width '+boost(widthScale(),.4)+'. N changes the shape.':'Maximum spray width. N changes the shape.';
 $('hoseInfo').textContent=connected?'Connected at full pressure for this job.':'Unlimited water at full pressure. Press R to connect at each job.';
 $('shopMessage').textContent=!stored?'Browser storage unavailable. Purchases are disabled.':message||'Equipment stays with you between jobs.';
 if(!stored)for(const item in costs)$(item).disabled=true;
}
function openShop(){
 if(!started||shop.open)return;
 clearInput();
 if(document.pointerLockElement===play)document.exitPointerLock();
 readLedger();equipmentUI();displayShop();
 $('resume').textContent=board.open?'Back to job board':finished?'Back to invoice':'Back to job';
 shop.showModal();
}
function buy(item,upgrade=false){
 if(!shop.open||!stored||upgrade&&(!cleaners[item]||!gear[item]))return;
 const before=itemLevel(item),quoted=offer(item,upgrade),target=selectedRobot;
 readLedger();
 const price=offer(item,upgrade);
 if(lockedItem(item)||price!==quoted||before!==itemLevel(item)||target!==selectedRobot||!price||price>ledger.cash||!stored){
  equipmentUI();displayShop('Balance and equipment refreshed.');return;
 }
 const oldCapacity=capacity(),previousLedger={...ledger};
 ledger.cash-=price;
 if(cleaners[item]){
  if(!before||upgrade)gear[item]++;
  if(!upgrade)ledger[cleaners[item].stock]=foamCapacity(item);
  ledger.cleaner=item;
 }else if(item==='magick'){
  gear.magick=1;ledger.magickMl=magickCapacity;
 }else if(item==='robot'){
  ledger.robots=[...ledger.robots,{robotSpeed:0,robotSize:0,robotSpot:0,robotFoam:0,robotScraper:0}];
 }else if(robotUpgrade(item)){
  ledger.robots=ledger.robots.map((r,i)=>i===target?{...r,[item]:before+1}:r);
 }else gear[item]++;
 saveLedger();
 if(!stored){
  ledger=previousLedger;loadGear();balances();
 }else if(item==='robot'){
  selectedRobot=ledger.robots.length-1;
  if(!high)setupRobot(selectedRobot);
 }else if((item==='robotSpeed'||item==='robotSize')&&bots[target]){
  const bot=bots[target];
  if(item==='robotSpeed')bot.speed=robotSpeeds[itemLevel(item)];
  else setupRobot(target,bot.program==='rows'||isSpiral(bot.program)?{program:bot.program,paused:bot.paused}:robotSave(bot));
 }
 flight.fuel+=capacity()-oldCapacity;fuelUI();equipmentUI();updateAvailability();
 const name='Robot '+(selectedRobot+1);
 displayShop(item==='specs'?'Specs on · Dirt glows pink and gum glows gold. Hold H for the map.':item==='robot'?name+(high?' ready for your next ground job.':' ready · Click it or press P to program it.'):item==='pack'?'Jet pack fitted. Press T to fly.':item==='hose'?'Hose purchased. Press R at the job to connect.':
  item==='robotSpeed'?name+' speed upgraded to '+robotSpeeds[itemLevel(item)]+' m/s.':
  item==='robotSize'?name+' now washes a '+robotWidths[itemLevel(item)]+' cm wide path.':
  item==='robotSpot'?name+' can now Spot Clean. Press P to run it on a ground job.':
  item==='robotFoam'?name+' now sprays foam on stubborn stains before washing.':
  item==='robotScraper'?name+' now scrapes up chewing gum automatically.':
  item==='blower'?'Leaf Blower ready · G to equip. Hitting a pedestrian costs 0.25 prestige.':
  item==='magick'?'Stain-Away ready · M to select or switch back to water.':
  cleaners[item]?cleaners[item].name+' · '+foamVolume(item)+' · F for foam or water. C to change cleaner.':
  item==='nozzle'?'Nozzle fitted. Press N to change the spray.':
  gear.sprayer===2?'Sprayer upgraded. Press L to lock the spray.':'Power sprayer fitted.');
}
for(const button of document.querySelectorAll('[data-store]'))button.onclick=openShop;
for(const item in costs)$(item).onclick=e=>{if(e.detail<=1)buy(item)};
$('resume').onclick=()=>shop.close();
shop.onclose=()=>{
 if(finished)showReceipt();
 if(!board.open&&!modal.open)play.focus({preventScroll:true});
};
const outOfProduct=()=>soaping&&!foamStock()||magick&&!ledger.magickMl;
function waterUI(){
 $('water').style.transform='scaleX('+(connected?1:tank/12)+')';
 $('remaining').textContent=connected?'∞':Math.ceil(tank/12*100)+'%';
 $('refill').disabled=blowing||connected||filling||(!gear.hose&&tank>=12);
 $('refill').firstElementChild.textContent=connected?'Connected':gear.hose?'Connect hose':'Refill tank';
 $('kind').textContent=connected?'Hose':filling?'Refilling':'Backpack';
 $('lock').disabled=filling||scraping||blowing||(!connected&&!tank)||outOfProduct();
 $('magickGauge').hidden=!gear.magick;
 if(gear.magick){
  $('magickRemaining').textContent=magickVolume();
  $('magickMeter').style.transform='scaleX('+(ledger.magickMl/magickCapacity)+')';
  $('magickGauge').classList.toggle('low',ledger.magickMl<=magickCapacity*.1);
 }
 $('foamGauge').hidden=!gear[ledger.cleaner];
 if(gear[ledger.cleaner]){
  $('foamRemaining').textContent=foamVolume();
  $('foamMeter').style.transform='scaleX('+(foamStock()/foamCapacity())+')';
  $('foamGauge').classList.toggle('low',foamStock()<=foamCapacity()*.1);
 }
}
function setLock(value){
 locked=value;
 $('lock').classList.toggle('on',locked);
 $('lock').setAttribute('aria-pressed',String(locked));
 $('lock').firstElementChild.textContent=locked?'Stop spray':'Lock spray';
 toolLabel();
}
function toolLabel(){
 const name=patterns[mode].name;
 if(touchControls){
  const label=locked?'Stop':blowing?'Blow':scraping?'Scrape':magick?'Magick':soaping?'Foam':'Spray';
  trigger.dataset.mode=label;
  trigger.querySelector('span').textContent=label;
  trigger.setAttribute('aria-label',locked?'Stop locked spray':magick?'Hold to spray Stain-Away':'Hold to '+label.toLowerCase());
 }
 const fluid=blowing?'AIR':(gear[ledger.cleaner]||gear.magick)&&!scraping?(magick?'MAGICK':soaping?'FOAM':'WATER'):'';
 $('tool').dataset.fluid=fluid;
 const badge=soaping?cleaners[ledger.cleaner].name:fluid;
 $('tool').textContent=blowing?'Leaf Blower':scraping?'Hand scraper':(badge?badge+'  ·  ':'')+(mode?name:'Round nozzle')+(locked?' · Locked':'');
}
function equipmentUI(){
 robotUI();
 $('inspect').firstElementChild.textContent=gear.specs?'Dirt map':'Find dirt';
 const switcher=$('blowerSwitch');
 switcher.hidden=!gear.blower||!debris;
 switcher.setAttribute('aria-pressed',String(blowing));
 switcher.classList.toggle('on',blowing);
 switcher.firstElementChild.textContent=blowing?'Washer':'Leaf Blower';
 $('swap').classList.toggle('on',scraping);
 $('swap').firstElementChild.textContent=scraping?'Washer':'Scraper';
 const toggle=$('soap'),selected=cleaners[ledger.cleaner];
 $('foamName').textContent=selected.name;
 $('changeCleaner').hidden=blowing||ownedCleaners().length<2;
 $('changeCleaner').disabled=scraping;
 document.documentElement.style.setProperty('--foam',selected.color);
 reservoir.color.copy(foamColors[selected.code]);
 reservoir.emissive.copy(reservoir.color);
 frothJet.material.uniforms.foamTint.value.copy(reservoir.color).convertLinearToSRGB();
 toggle.hidden=blowing||!gear[ledger.cleaner];
 toggle.disabled=scraping;
 toggle.classList.toggle('on',soaping);
 toggle.setAttribute('aria-pressed',String(soaping));
 toggle.firstElementChild.textContent=soaping?'Use water':'Use foam';
 const special=$('magickSwitch');
 special.hidden=blowing||!gear.magick;
 special.disabled=scraping;
 special.classList.toggle('on',magick);
 special.setAttribute('aria-pressed',String(magick));
 special.firstElementChild.textContent=magick?'Use water':'Stain-Away';
 $('action').textContent=blowing?'Blow':scraping?'Scrape':magick?'Magick':soaping?'Apply foam':gear[ledger.cleaner]?'Rinse':'Spray';
 stream.material.color.setHex(magick?0xd755ff:0xbce9ff);
 foamCannon.visible=soaping;
 $('nozzleMode').hidden=blowing||!gear.nozzle;
 $('nozzleMode').firstElementChild.textContent=patterns[mode].name;
 $('nozzleMode').disabled=scraping;
 $('lock').hidden=blowing||gear.sprayer<2;
 pressureSleeve.visible=!!gear.sprayer;
 selector.visible=!!gear.nozzle;
 const bore=1+.13*gear.nozzle;
 for(const piece of nozzleTip)piece.scale.set(bore,1,bore);
 selector.scale.set(bore,1,bore);
 selector.material.color.setHex(patterns[mode].color);
 toolLabel();waterUI();lastView='';
}
function selectCleaner(item,equip){
 if(!gear[item]||blowing||finished||scraping||filling)return;
 clearInput();
 ledger.cleaner=item;
 if(equip){magick=false;soaping=true;focus=true}
 saveLedger();equipmentUI();
 say(cleaners[item].name+' · '+foamVolume()+' left',1.4);
}
function changeCleaner(){
 const choices=ownedCleaners();
 if(choices.length<2)return;
 selectCleaner(choices[(choices.indexOf(ledger.cleaner)+1)%choices.length],false);
}
const recommendation=$('recommendation');
let recommendedCleaner;
recommendation.onclick=()=>{
 selectCleaner(recommendedCleaner,true);
 play.focus({preventScroll:true});
};
$('changeCleaner').onclick=changeCleaner;
function toggleProduct(special){
 if(blowing||!(special?gear.magick:gear[ledger.cleaner])||scraping||finished||filling)return;
 releaseTrigger();setLock(false);lastHit=null;focus=true;
 magick=special&&!magick;
 soaping=!special&&!soaping;
 equipmentUI();
 say(magick?'Stain-Away · 3 m reach · No rinse':soaping?'Foam up to 3 m away · F to switch to water':'Rinse treated spots from up to 3 m away',1.6);
}
$('soap').onclick=()=>toggleProduct(false);
$('magickSwitch').onclick=()=>toggleProduct(true);
function cycleNozzle(){
 if(blowing||!gear.nozzle||scraping||finished)return;
 mode=(mode+1)%patterns.length;lastHit=null;focus=true;equipmentUI();
}
function toggleLock(){
 if(gear.sprayer<2||finished||$('lock').disabled)return;
 setLock(!locked);focus=true;
 if(locked)soundInit();
}
$('nozzleMode').onclick=cycleNozzle;
$('lock').onclick=toggleLock;


// Each floor washer uses its own equipment and leaves the player's tools alone.
const bots=[];
const robotColors=['#ffad18','#55c8ff','#ff79b4','#84e795','#c29aff','#ff7758','#e1ed66','#edf5ff'];
const robotColor=i=>robotColors[i%robotColors.length];
// Clip passes against the actual contract, including islands and courtyards.
// Connect neighbouring passes only where their paved intervals overlap.
function robotRoute(radius,index){
 const rows=Math.ceil((zmax-zmin)/(1.48*radius)),step=(zmax-zmin)/rows;
 // Start at opposite ends, then halfway between existing starts. Buying
 // another robot never changes a route that is already in progress.
 const gaps=index<2?1:2**Math.floor(Math.log2(index-1));
 const fraction=index<2?index:(index-1-gaps+.5)/gaps;
 const startZ=zmax-(zmax-zmin)*fraction;
 let prior=[],start;
 for(let i=0;i<rows;i++){
  const z=zmax-step*(i+.5),cuts=rowCuts(site,z);
  const line=[];
  for(let k=0;k<cuts.length;k+=2){
   const left=cuts[k],right=cuts[k+1],last=line.at(-1);
   if(last&&left-last.r<.001)last.r=right;
   else line.push({l:left,r:right,z,near:[]});
  }
  for(const band of line){
   const margin=Math.min(.55*radius,(band.r-band.l)/2);
   band.l+=margin;band.r-=margin;
   for(const p of prior)if(p.l<=band.r&&p.r>=band.l){
    band.near.push(p);p.near.push(band);
   }
  }
  if(line.length&&(!start||Math.abs(z-startZ)<Math.abs(start.z-startZ))){
   start=line.reduce((a,b)=>Math.abs(b.l+b.r-2*site.start.x)<Math.abs(a.l+a.r-2*site.start.x)?b:a);
  }
  prior=line;
 }
 const route=[];
 let x=site.start.x;
 function point(next,z){
  if(!route.length||x!==next||route.at(-1).z!==z)route.push({x:next,z});
  x=next;
 }
 // Follow each pass end to end, backtracking around holes when needed.
 let row=start;
 while(row){
  const leftFirst=x<(row.l+row.r)/2;
  point(leftFirst?row.l:row.r,row.z);
  point(leftFirst?row.r:row.l,row.z);
  row.used=true;
  const queue=[row],via=new Map([[row,null]]);
  let next;
  for(let k=0;k<queue.length&&!next;k++){
   const at=queue[k];
   const gap=b=>Math.abs(x-clamp(x,b.l,b.r));
   for(const n of at.near.sort((a,b)=>gap(a)-gap(b))){
    if(via.has(n))continue;
    via.set(n,at);
    if(!n.used){next=n;break}
    queue.push(n);
   }
  }
  const steps=[];
  for(let n=next;n&&n!==row;n=via.get(n))steps.push(n);
  for(const n of steps.reverse()){
   const cross=clamp(x,Math.max(row.l,n.l),Math.min(row.r,n.r));
   point(cross,row.z);point(cross,n.z);row=n;
  }
  row=next;
 }
 return route;
}
function buildRobot(index){
 const body=new T.Group(),head=new T.Group();
 scene.add(body);body.add(head);
 const charcoal=0x1b262b,paint=robotColor(index);
 const disc=(parent,r,h,y,c)=>fitted(parent,new T.CylinderGeometry(r,r,h,36),c,0,y,0);
 const block=(x,y,z,w,h,d,c)=>fitted(body,new T.BoxGeometry(w,h,d),c,x,y,z);
 const light=new T.MeshBasicMaterial({color:0x86fff4});
 const water=new T.MeshBasicMaterial({color:0xadebff,transparent:true,opacity:.48,depthWrite:false});
 disc(body,.205,.055,.075,charcoal);disc(body,.193,.028,.115,paint);
 disc(body,.17,.043,.145,charcoal);disc(body,.14,.043,.168,paint);
 for(const s of [-1,1]){
  block(s*.144,.076,0,.055,.15,.235,charcoal);
  for(const z of [-.099,.099]){
   const wheel=fitted(body,new T.CylinderGeometry(.074,.074,.057,20),charcoal,s*.144,.077,z);
   wheel.rotation.z=PI/2;
   fitted(body,new T.CylinderGeometry(.034,.034,.06,12),iron,s*.144,.077,z).rotation.z=PI/2;
  }
  block(s*.087,.196,-.02,.013,.012,.103,charcoal);
 }
 block(0,.144,.165,.107,.023,.032,light);
 block(0,.192,-.045,.116,.011,.091,charcoal);
 for(let i=-2;i<=2;i++)block(0,.2,-.045+i*.017,.078,.006,.006,iron);
 disc(body,.05,.039,.208,charcoal).position.z=.064;
 disc(body,.046,.012,.228,light).position.z=.064;
 disc(body,.047,.009,.239,iron).position.z=.064;
 fitted(head,new T.BoxGeometry(.45,.027,.034),water,0,.026,0);
 const mist=fitted(head,new T.RingGeometry(.193,.24,48),water,0,.015,0);
 mist.rotation.x=-PI/2;
 const dispenser=new T.Group();
 body.add(dispenser);dispenser.position.set(0,.2,-.05);
 disc(dispenser,.044,.066,.033,cleaners.detergent.color);
 disc(dispenser,.046,.012,.069,iron);
 fitted(dispenser,new T.BoxGeometry(.032,.021,.1),charcoal,0,.043,.075);
 const blade=new T.Group();
 body.add(blade);
 for(const side of [-1,1])fitted(blade,new T.BoxGeometry(.026,.025,.11),charcoal,side*.12,.061,.172);
 fitted(blade,new T.BoxGeometry(.42,.065,.012),iron,0,.035,.218).rotation.x=-.55;
 fitted(blade,new T.BoxGeometry(.43,.009,.018),0xe3ebed,0,.006,.236);
 return {body,head,light,dispenser,blade};
}
function robotSpray(bot,x,z){
 const outlet=bot.model.dispenser.localToWorld(v(0,.043,.125));
 const aim=v(x,floorAt(x,z),z).sub(outlet);
 for(let i=0;i<9&&specks.length<particleCount;i++){
  const life=.16+rand()*.08;
  const vel=aim.clone().multiplyScalar(1/life);
  vel.x+=(rand()-.5)*.42;vel.z+=(rand()-.5)*.42;vel.y+=4.905*life;
  specks.push({pos:outlet.clone(),vel,life,suds:true});
 }
}
const robotPanel=$('robotPanel'),program=$('robotForm').elements.program;
const robotText=$('robotText');
const programNames={rows:'Neat rows',outside:'Outside in',inside:'Inside Out',random:'Random',words:'Write words',spot:'Spot Clean'};
const isSpiral=program=>program==='outside'||program==='inside';
let findSpot;
function nextSpot(bot){
 findSpot??=spotFinder(site,dirtyNear);
 return findSpot(bot,ledger.robots[bot.number]?.robotScraper?gums:[]);
}
function dirtyNear({x,z}){
 // Overlap adjacent search cells, keeping the whole patch within even
 // the starter brush. Check the same pixels and step height as wash().
 const u=(x-xmin)*ppm,v=(z-zmin)*ppm,r=.155*ppm;
 const left=Math.max(0,Math.ceil(u-r)),right=Math.min(width-1,Math.floor(u+r));
 const top=Math.max(0,Math.ceil(v-r)),bottom=Math.min(height-1,Math.floor(v+r));
 const sameStep=site.bands.length>1?(i,j)=>Math.abs(floorAt(xmin+(i+.5)/ppm,zmin+(j+.5)/ppm)-floorAt(x,z))<=.06:null;
 if(large)return sections.dirtyIn(left,top,right,bottom,sameStep);
 for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
  const k=j*width+i;
  if(hardness[k]&&amount[k]<1&&(!sameStep||sameStep(i,j)))return true;
 }
 return false;
}
function robotUI(){
 const button=$('toggleRobot');
 button.hidden=!ledger.robots.length;
 button.disabled=high;
 button.firstElementChild.textContent=high?'Ground only':bots.length>1?'Robots · '+bots.length:'Robot';
 button.classList.toggle('on',bots.some(bot=>!bot.paused));
 for(const bot of bots){
  bot.model.dispenser.visible=!!ledger.robots[bot.number]?.robotFoam;
  bot.model.blade.visible=!!ledger.robots[bot.number]?.robotScraper;
  bot.model.head.visible=!bot.paused&&!bot.route[bot.index]?.dry;
  bot.model.light.color.setHex(bot.paused?0xff8b33:0x86fff4);
 }
}
function setupRobot(index,saved){
 const {robotSize,robotSpeed}=ledger.robots[index];
 const radius=robotWidths[robotSize]/200,speed=robotSpeeds[robotSpeed];
 const route=saved?.route||(isSpiral(saved?.program)?spiralRoute(site,radius,index,saved.program==='inside'):robotRoute(radius,index));
 const model=bots[index]?.model||buildRobot(index);
 const bot={...route[0],route,radius,speed,index:1,paused:false,yaw:0,program:'rows',...saved,number:index,model};
 bots[index]=bot;
 if(bot.index>=route.length)bot.paused=true;
 const {body}=model,scale=robotWidths[robotSize]/robotWidths[0];
 body.scale.set(scale,1+robotSize*.13,scale);
 body.position.set(bot.x,floorAt(bot.x,bot.z)+.004,bot.z);
 body.rotation.y=bot.yaw;
 lastView='';
}
function robotSave(bot){
 const {x,z,index,paused,yaw,program,text,pen,route,lastWash}=bot;
 // Rows and spirals are deterministic. Preserve random destinations and the original
 // lettering path, since the partly washed ground has changed.
 const saved={x,z,index,paused,yaw,program,lastWash};
 if(program==='random'||program==='words'||program==='spot')Object.assign(saved,{route,text,pen});
 return saved;
}
function robotFields(){
 const writing=program.value==='words';
 $('robotWriting').hidden=!writing;
 $('robotError').textContent='';
}
function showRobot(){
 const bot=bots[selectedRobot];
 const {robotSpeed,robotSize,robotSpot,robotFoam,robotScraper}=ledger.robots[selectedRobot];
 const complete=bot.index>=bot.route.length;
 $('robotPicker').hidden=bots.length<2;
 robotChoices($('robotPicker'));
 $('robotLevelName').textContent='Speed level '+(robotSpeed+1)+' · Size level '+(robotSize+1);
 $('robotStats').textContent=Math.round(bot.radius*200)+' cm wide · '+bot.speed+' m/s';
 $('upgradeRobot').hidden=!Object.keys(costs).some(item=>robotUpgrade(item)&&offer(item));
 $('robotTip').textContent=robotScraper?(robotFoam?'Foam dispenser on · Gum scraper on':'Gum scraper on · Removes gum as the robot passes over it.'):
  robotFoam?'Foam dispenser on · Automatically treats stubborn stains.':'Stubborn stains need two passes. Spray foam first for a single pass.';
 $('spotDetail').textContent=robotScraper?'Find remaining dirt and chewing gum.':'Find missed dirt and revisit stubborn stains.';
 $('spotProgram').hidden=!robotSpot;
 $('spotProgram').querySelector('input').disabled=!robotSpot;
 $('unlockSpot').hidden=!!robotSpot;
 $('unlockSpot').textContent='Spot Clean · Unlock for '+money(offer('robotSpot'));
 $('robotState').textContent=programNames[bot.program]+' · '+(complete?'Finished':bot.paused?'Paused':'Running');
 $('pauseRobot').hidden=complete;
 $('pauseRobot').textContent=bot.paused?'Resume':'Pause';
 program.value=bot.program;robotText.value=bot.text||'';
 robotFields();
}
function openRobot(){
 if(!bots[selectedRobot]||finished||robotPanel.open)return;
 clearInput();
 if(document.pointerLockElement===play)document.exitPointerLock();
 showRobot();robotPanel.showModal();robotPanel.scrollTop=0;
}
$('robotPicker').onchange=e=>{selectedRobot=Number(e.target.value);showRobot()};
$('toggleRobot').onclick=openRobot;
robotText.oninput=()=>{$('robotError').textContent=''};
$('closeRobot').onclick=()=>robotPanel.close();
robotPanel.onclose=reviewBoard.onclose;
$('pauseRobot').onclick=()=>{
 const bot=bots[selectedRobot];
 bot.paused=!bot.paused;robotUI();lastView='';robotPanel.close();
};
$('upgradeRobot').onclick=()=>{
 robotPanel.close();openShop();$('robotUpgrades').scrollIntoView({block:'center'});
};
$('unlockSpot').onclick=()=>{
 robotPanel.close();openShop();$('robotSpot').closest('article').scrollIntoView({block:'center'});
};
$('robotForm').onchange=e=>{
 if(e.target.name!=='program')return;
 robotFields();if(program.value==='words')robotText.focus();
};
$('robotForm').onsubmit=e=>{
 e.preventDefault();
 const bot=bots[selectedRobot];
 if(program.value==='words'){
  const text=robotText.value.trim().toUpperCase().replace(/ +/g,' ');
  if(!/^[A-Z0-9 ]+$/.test(text)){
   $('robotError').textContent='Enter a word using letters, numbers or spaces.';robotText.focus();return;
  }
  // Keep simultaneous messages out of each other's lettering space.
  const reserved=bots.filter(b=>b!==bot&&b.program==='words'&&b.index<b.route.length).map(b=>{
   const xs=b.route.map(p=>p.x),zs=b.route.map(p=>p.z);
   return [Math.min(...xs)-b.pen,Math.max(...xs)+b.pen,Math.min(...zs)-b.pen,Math.max(...zs)+b.pen];
  });
  const path=lettering(site,text,ppm,(x,z)=>{
   if(reserved.some(([l,r,t,b])=>x>=l&&x<=r&&z>=t&&z<=b))return false;
   const i=Math.floor((x-xmin)*ppm),j=Math.floor((z-zmin)*ppm);
   return large?sections.visibleMark(i,j)!=null:hardness[j*width+i]&&amount[j*width+i]<.5;
  });
  if(!path){
   $('robotError').textContent='Not enough unwashed space. Try fewer letters or a larger dirty area.';return;
  }
  setupRobot(selectedRobot,{...path,program:'words',text});
 }else if(program.value==='spot'){
  if(!itemLevel('robotSpot'))return;
  setupRobot(selectedRobot,{program:'spot',route:nextSpot(bot),yaw:bot.yaw,lastWash:bot.lastWash});
 }else if(program.value==='random'){
  setupRobot(selectedRobot,{program:'random',route:randomRun(site,bot)});
 }else setupRobot(selectedRobot,{program:program.value});
 robotUI();robotPanel.close();
};
function robotClicked(e){
 if(!bots.length||e.button!==0)return false;
 const rect=play.getBoundingClientRect();
 const x=fp?0:(e.clientX-rect.left)*2/rect.width-1;
 const y=fp?0:1-(e.clientY-rect.top)*2/rect.height;
 const pick=new T.Raycaster();
 pick.setFromCamera({x,y},renderedCamera);
 let nearest=-1;
 for(const [i,bot] of bots.entries()){
  const hit=pick.intersectObject(bot.model.body,true).find(h=>h.object.parent.visible);
  if(hit){nearest=i;pick.far=hit.distance}
 }
 if(nearest<0||pick.intersectObjects(hits,false).length)return false;
 selectedRobot=nearest;
 return true;
}
function runRobot(bot,dt,now){
 if(bot.paused||dt<=0||document.hidden)return;
 if(bot.program==='spot'&&now>=(bot.checkSpot||0)){
  bot.checkSpot=now+.35;
  const goal=bot.route.at(-1);
  if(!gums[goal.gum]?.visible&&!dirtyNear(goal)){
   bot.route=nextSpot(bot);bot.index=1;
   bot.paused=bot.route.length===1;robotUI();
   if(bot.paused)return;
  }
 }
 const target=bot.route[bot.index],dx=target.x-bot.x,dz=target.z-bot.z;
 const distance=Math.hypot(dx,dz),advance=Math.min(1,bot.speed*dt/distance);
 const {body,head}=bot.model;
 const stroke=bot.pen&&!target.dry?body.position.clone():null;
 // Treat the upcoming strip before the brush reaches it. Stop at turns
 // and dry moves so lettering and routes around obstacles keep their shape.
 if(!target.dry&&ledger.robots[bot.number]?.robotFoam){
  const lead=distance?Math.min(1,(bot.speed*dt+bot.radius)/distance):1;
  const ahead=v(bot.x+dx*lead,body.position.y,bot.z+dz*lead);
  const height=floorAt(bot.x+dx*advance,bot.z+dz*advance);
  if(bot.foamTarget!==target||distance-bot.speed*dt<bot.foamRemaining||height!==bot.foamHeight){
   ahead.y=height;
   wash(ahead,dt,now,bot,body.position,true);
   bot.foamTarget=target;bot.foamRemaining=distance*(1-lead);bot.foamHeight=height;
  }
 }
 bot.x+=dx*advance;bot.z+=dz*advance;
 const delta=Math.atan2(dx,dz)-bot.yaw;
 bot.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*10);
 body.rotation.y=bot.yaw;head.rotation.y+=dt*16;
 body.position.set(bot.x,floorAt(bot.x,bot.z)+.004,bot.z);
 if(target.dry)bot.lastWash=null;
 else{
  if(ledger.robots[bot.number]?.robotScraper)scrape(body.position,bot);
  wash(body.position,dt,now,bot,stroke);
 }
 if(advance===1){
  if(bot.program==='random'){bot.route=randomRun(site,bot);bot.index=1}
  else if(bot.program==='spot'&&bot.index===bot.route.length-1){
   bot.route=nextSpot(bot);bot.index=1;
  }
  else bot.index++;
  bot.paused=bot.index>=bot.route.length;
  robotUI();
 }
}

// Flight is in the same metre coordinates as the nozzle. On a facade the
// flight path follows the wall, including the changing width of the pyramid.
const flight={mode:'ground',fuel:0,lift:0,manual:false};
const capacity=()=>[0,20,40,65][gear.pack];
const needsPack=j=>!!j?.elevated&&!gear.pack;
function fuelUI(){
 const active=flight.mode;
 $('fly').hidden=!gear.pack;
 $('fly').disabled=active==='fall'||active==='fill';
 $('fly').firstElementChild.textContent=({air:'Land',ground:'Jet pack',fall:'Gliding',fill:'Refuelling'})[active]+' · '+Math.ceil(flight.fuel)+'s';
}
function fly(){
 if(!gear.pack||finished||board.open||modal.open||shop.open)return;
 if(flight.mode==='ground'){flight.mode='air';flight.manual=false;focus=true}
 else if(flight.mode==='air')flight.mode='fall';
 fuelUI();
}
$('fly').onclick=fly;
function advanceFlight(dt,forward){
 const max=high?zmax-zmin-.11:3.1;
 if(flight.mode==='air'){
  flight.fuel=Math.max(0,flight.fuel-dt);
  if(forward)flight.manual=true;
  const direction=flight.manual?forward:1;
  const rate=flight.manual&&usingTool()?1.65:Math.max(3,max/14);
  flight.lift=clamp(flight.lift+direction*rate*dt,0,max);
  if(!flight.fuel||(!flight.lift&&forward<0))flight.mode='fall';
 }else if(flight.mode==='fall'){
  flight.lift=Math.max(0,flight.lift-dt*Math.max(1.5,max/15));
  if(flight.lift===0)flight.mode='fill';
 }else if(flight.mode==='fill'){
  flight.fuel=Math.min(capacity(),flight.fuel+capacity()*dt/4);
  if(flight.fuel>=capacity())flight.mode='ground';
 }
 fuelUI();
}
function onFace(dt,side){
 player.z=zmax-.076-flight.lift;
 player.x+=side*dt*1.65;
 const cuts=[];
 const loop=site.bands[0].outer;
 for(let j=0;j<loop.length;j++){
  const [a,c]=loop[j],[b,d]=loop[(j+1)%loop.length];
  if((c>player.z)!==(d>player.z))cuts.push(a+(player.z-c)*(b-a)/(d-c));
 }
 if(cuts.length>=2)player.x=clamp(player.x,Math.min(...cuts)+.01,Math.max(...cuts)-.01);
 cam.position.set(...pose(site,player.x,player.z,1.54));
 cam.rotation.set(player.pitch,player.yaw,0,'YXZ');
 const slope=id===100?.906:id===96?1.34:PI/2;
 const angle=id===98?player.x*2*PI/(xmax-xmin):0;
 cam.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(slope,angle,0,'YXZ')));
 cam.updateMatrixWorld();
}

// Only public foot traffic. The first routes follow the actual bends and
// cutouts in the pavement. Larger sites use a clear stretch near the player.
const walkingSites=[1,5,6,8,9,10,11,12,13,14,15,17,18,19,20,23,25,29,34,36,37,38,40,41,43,45,46,65,66,67,68,69,70,71,75,76,77,78,79,81,82,83,84,85,87,89,90,91,92,94,99];
function footpath(){
 if(id===1)return [[-8,1],[-4.5,1],[-3,1.44],[0,1.44],[3,1.44],[4.5,1],[8,1]];
 if(id===5)return [[-.25,-2],[-.25,5.5],...Array.from({length:8},(_,i)=>{
  const t=(i+1)*PI/16;return [1.5-1.75*Math.cos(t),5.5+1.75*Math.sin(t)];
 }),[xmax+2,7.25]];
 if(id===6)return [[-6.9,.66],[6.9,.66]];
 if(id===8)return Array.from({length:39},(_,i)=>[lakeside(clamp(i*.5-3,0,13)),i*.5-3]);
 if(id===9)return [[0,zmax+1.6],[0,2.5],[-1.35,1],[-1.45,-1.95]];
 if(id===10)return [[-9,4.01],[9,4.01]];
 // Stay on a single level and leave room on both sides for a stride.
 const along=[29,43,81,90].includes(id);
 const at=(t,s)=>along?[s,t]:[t,s];
 const mid=along?player.z:player.x,side=along?player.x:player.z;
 let best=0,path;
 for(const offset of [-1,1,-2,2,-3,3]){
  let from=null,level;
  for(let t=mid-9;t<=mid+9;t+=.2){
   const s=side+offset,[x,z]=at(t,s),band=floorBand(site,x,z);
   if(!band||!clear(x,z)||[-.21,.21].some(d=>floorBand(site,...at(t,s+d))!==band)){
    from=null;continue;
   }
   if(from===null||band!==level){from=t;level=band}
   if(t-from>Math.max(4,best)&&from<mid-1.5&&t>mid+1.5){
    best=t-from;path=[at(from+.2,s),at(t-.2,s)];
   }
  }
  if(best>10)break;
 }
 return path;
}
function makeWalker(){
 const root=new T.Group(),body=new T.Group(),arms=[],legs=[];
 root.add(body);scene.add(root);
 const skin=[0x925c42,0xdda47b,0xc48865,0x774734][Math.floor(rand()*4)];
 const coat=new T.MeshStandardMaterial(),denim=0x314354,sole=0x272928,hair=0x372921;
 function part(parent,shape,color,x,y,z,w,h,d){
  const mesh=fitted(parent,geo[shape],color,x,y,z);mesh.scale.set(w,h,d);return mesh;
 }
 function joint(parent,x,y,z){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
 }
 // The body faces local +Z. Arms and legs swing from the shoulders and hips.
 part(body,'round',denim,0,.87,0,.176,.126,.119);
 part(body,'pole',coat,0,1.132,0,.184,.465,.13);
 part(body,'round',coat,0,1.329,0,.218,.122,.137);
 part(body,'pole',skin,0,1.45,0,.069,.14,.073);
 part(body,'round',skin,0,1.596,.019,.107,.148,.117);
 part(body,'round',hair,0,1.657,-.006,.119,.111,.132);
 part(body,'round',skin,0,1.574,.13,.018,.023,.022);
 part(body,'cube',hair,0,1.527,.116,.046,.007,.008);
 for(const s of [-1,1]){
  part(body,'round',hair,s*.044,1.608,.124,.009,.009,.009);
  part(body,'round',skin,s*.104,1.584,0,.018,.03,.022);
  const arm=joint(body,s*.205,1.328,0),elbow=joint(arm,0,-.303,0);
  part(arm,'round',coat,0,-.117,0,.071,.196,.081);
  part(elbow,'pole',coat,0,-.117,0,.054,.278,.06);
  part(elbow,'round',skin,0,-.303,.012,.042,.075,.051);
  const leg=joint(body,s*.095,.879,0),knee=joint(leg,0,-.39,0);
  part(leg,'pole',denim,0,-.194,0,.081,.405,.095);
  part(knee,'pole',denim,0,-.185,0,.069,.395,.074);
  part(knee,'round',sole,0,-.398,.042,.081,.055,.142);
  part(knee,'cube',0xe2dac8,0,-.438,.042,.145,.025,.226);
  legs.push({leg,knee,s});arms.push({arm,elbow,s});
 }
 part(root,'round',new T.MeshBasicMaterial({color:0x121b18,transparent:true,opacity:.28,depthWrite:false}),0,.008,0,.255,.002,.395);
 return {root,body,coat,arms,legs};
}
let walker=null,walkDelay=0,complaint=0,complaintNotice='';
function resetWalker(){
 if(walker)walker.root.visible=false;
 complaint=0;
 walkDelay=walkingSites.includes(id)?12+rand()*24:Infinity;
}
function stroll(dt){
 if(document.hidden)return false;
 const wasUpset=complaint>0;
 complaint=Math.max(0,complaint-dt);
 if(!walker?.root.visible){
  if(wasUpset&&!complaint)return true;
  if(!focus||(walkDelay-=dt)>0)return false;
  const path=footpath();
  if(!path){walkDelay=18;return false}
  if(rand()<.5)path.reverse();
  walker??=makeWalker();
  walker.root.visible=true;
  walker.coat.color.setHex([0xb96034,0x356485,0xba913d,0x617949,0x883f54][Math.floor(rand()*5)]);
  walker.route=new T.CatmullRomCurve3(path.map(([x,z])=>v(x,floorAt(x,z),z)));
  walker.length=walker.route.getLength();walker.distance=0;walker.angry=0;walker.complained=false;
 }
 const p=walker;
 p.angry=Math.max(0,p.angry-dt);
 if(!p.angry)p.distance+=dt*(p.complained?1.54:1.03);
 if(p.distance>=p.length){
  p.root.visible=false;walkDelay=65+rand()*60;return true;
 }
 const u=p.distance/p.length,tangent=p.route.getTangentAt(u);
 p.root.position.copy(p.route.getPointAt(u));
 const phase=p.distance*PI/.63,step=p.angry?0:Math.sin(phase);
 const turn=Math.min(1,p.angry*4,(1.55-p.angry)*5);
 const yaw=Math.atan2(tangent.x,tangent.z),angle=Math.atan2(player.x-p.root.position.x,player.z-p.root.position.z)-yaw;
 p.root.rotation.y=yaw+turn*Math.atan2(Math.sin(angle),Math.cos(angle));
 p.body.position.y=-.045*Math.abs(step);
 p.body.rotation.z=turn*.065*Math.sin(p.angry*7);
 for(const {leg,knee,s} of p.legs){
  leg.rotation.x=s*.405*step;
  knee.rotation.x=p.angry?0:.43*Math.max(0,-s*Math.cos(phase));
 }
 for(const {arm,elbow,s} of p.arms){
  arm.rotation.x=-s*.32*step-.58*turn;
  arm.rotation.z=s*(.095+turn*(1.12+.14*Math.sin(p.angry*9)));
  elbow.rotation.x=-.21-turn*.98;
 }
 p.root.updateMatrixWorld(true);
 return true;
}
function upsetWalker(kind){
 if(walker.complained)return;
 walker.complained=true;walker.angry=1.55;
 readLedger();filePedestrianComplaint(kind);
}


const player={x:0,z:2.7,yaw:0,pitch:-.5};
const keys=new Set(),ray=new T.Raycaster(),direction=v();
let started=false,finished=false,down=false,mp=false,fp=false,turning=false,focus=false,mouseRequested=false;
let scraping=false,blowing=false,filling=false,tank=12,velocity=0,stride=0,motorOn=false,previous=0;
let previousLook=-.48,drag=null,savedNote='',noteUntil=0;
function say(msg,seconds=1.7){
 savedNote=msg;noteUntil=performance.now()/1000+seconds;
}
function view(){
 if(finished)return;focus=true;
 down=!down;
 if(down){previousLook=player.pitch;player.pitch=-PI/2}
 else player.pitch=previousLook;
 lastHit=null;$('view').classList.toggle('on',down);
 $('view').firstElementChild.textContent=down?'Look ahead':'Look down';
}
function aim(dx,dy){
 if(dx||dy)focus=true;
 if(down||finished||$('modal').open)return;
 player.yaw-=dx*.00225;player.pitch=clamp(player.pitch-dy*.00225,-PI/2,1.34);
}
function swapTool(){
 if(finished||filling||!gums.length)return;
 clearInput();blowing=soaping=magick=false;focus=true;scraping=!scraping;
 equipmentUI();
}
function toggleBlower(){
 if(finished||filling||!gear.blower||!debris)return;
 // A held washer trigger must never start the blower or incur the penalty.
 clearInput();scraping=magick=soaping=false;blowing=!blowing;
 focus=true;equipmentUI();
 if(blowing)say('Avoid pedestrians · −0.25 prestige per person hit',3);
}
$('blowerSwitch').onclick=toggleBlower;
function runBlower(hit){
 if(player.pitch>=.15||flight.lift>=1.5)return;
 // Only direct hits count. The wider sweep below is for litter.
 if(hit?.person&&hit.range<=4.5)upsetWalker('blower');
 // A downward aim clears the ground at your feet. A forward aim moves
 // a wide swath, stopping at a wall or another obstruction.
 const reach=hit?Math.min(4.5,hit.range+(hit.target?1.4:0)):4.5;
 debris.blow(player,reach);
}
function refill(){
 if(blowing||finished||filling||connected||(!gear.hose&&tank>=12))return;
 clearInput();focus=true;
 if(gear.hose){connected=true;say('Hose connected')}
 else filling=true;
 waterUI();lastView='';
}
function clear(x,z){
 return !blocks.some(([a,b,c,d])=>x>a-.07&&x<b+.07&&z>c-.07&&z<d+.07);
}
// Keep walking and spraying independent, including when either thumb lifts.
const touchControls=navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches;
const stick=$('stick'),knob=stick.querySelector('i');
let walkFinger=null,aimFinger=null,stickX=0,stickY=0;
const trigger=$('trigger');
let toolFinger=null;
const usingTool=()=>mp||toolFinger!==null||locked||keys.has('Space');
function releaseTrigger(e){
 if(e&&e.pointerId!==toolFinger?.id)return;
 toolFinger=null;trigger.classList.remove('active');
}
trigger.onpointerdown=e=>{
 if(!started||finished||toolFinger||e.button!==0||filling)return;
 e.preventDefault();focus=true;
 if(locked){setLock(false);return}
 trigger.setPointerCapture(e.pointerId);
 toolFinger={id:e.pointerId,x:e.clientX,y:e.clientY};
 trigger.classList.add('active');soundInit();
};
// A drag starting on the button can sweep the stream while the other thumb walks.
trigger.onpointermove=e=>{
 if(e.pointerId!==toolFinger?.id)return;
 if(aimFinger===null)aim(e.clientX-toolFinger.x,e.clientY-toolFinger.y);
 toolFinger.x=e.clientX;toolFinger.y=e.clientY;
};
trigger.onpointerup=trigger.onpointercancel=trigger.onlostpointercapture=releaseTrigger;
trigger.oncontextmenu=e=>e.preventDefault();
if(touchControls){
 document.body.classList.add('touch');
 $('walkHint').textContent='Joystick';
 $('lookHint').textContent='Drag';
 $('action').nextElementSibling.textContent='Hold button';
 $('inspect').lastElementChild.textContent='Hold';
}
function stopWalk(){
 walkFinger=null;stickX=stickY=0;
 knob.style.transform='';stick.classList.remove('active');
}
function steer(e){
 if(e.pointerId!==walkFinger)return;
 const r=stick.getBoundingClientRect(),limit=r.width*.29;
 const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const length=Math.hypot(x,y);
 const speed=clamp((length-5)/(limit-5));
 stickX=x*speed/(length||1);stickY=-y*speed/(length||1);
 knob.style.transform='translate('+stickX*limit+'px,'+(-stickY*limit)+'px)';
}
stick.onpointerdown=e=>{
 if(!started||finished||walkFinger!==null||e.button!==0)return;
 e.preventDefault();
 walkFinger=e.pointerId;stick.setPointerCapture(walkFinger);
 focus=true;stick.classList.add('active');steer(e);
};
stick.onpointermove=steer;
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{
 if(e.pointerId===walkFinger)stopWalk();
};
function move(dt){
 const side=clamp(stickX+keys.has('KeyD')-keys.has('KeyA'),-1,1);
 let forward=clamp(stickY+keys.has('KeyW')-keys.has('KeyS'),-1,1);
 if(!down)aim(655*dt*(+keys.has('ArrowRight')-keys.has('ArrowLeft')),540*dt*(+keys.has('ArrowDown')-keys.has('ArrowUp')));
 if(flight.mode!=='ground'){advanceFlight(dt,forward);forward=0}
 if(high){onFace(dt,side);return}
 const step=dt*1.65/Math.max(1,Math.hypot(side,forward));
 const ca=Math.cos(player.yaw),sa=Math.sin(player.yaw);
 const x=clamp(player.x+(ca*side-sa*forward)*step,limits[0],limits[1]);
 const z=clamp(player.z-(ca*forward+sa*side)*step,limits[2],limits[3]);
 if(clear(x,player.z))player.x=x;
 if(clear(player.x,z))player.z=z;
 velocity+=(Math.min(1,Math.hypot(side,forward))-velocity)*Math.min(1,dt*12);stride+=dt*velocity*10;
 cam.position.set(player.x,1.54+flight.lift+(id===1?-clamp((player.z-stall.curb-.138)*6)*.132:floorAt(player.x,player.z))+Math.sin(stride)*velocity*.012,player.z);
 cam.rotation.set(player.pitch,player.yaw,0,'YXZ');cam.updateMatrixWorld();
}
function reset(saved){
 dirtIndex=0;
 findSpot=null;
 resetWalker();receipt=null;
 Object.assign(flight,{mode:'ground',fuel:capacity(),lift:0,manual:false});fuelUI();
 Object.assign(player,site.start);
 finished=false;down=false;scraping=blowing=false;debris?.reset();filling=false;tank=12;lastHit=null;
 sections?.reset();soaping=magick=false;foam?.fill(0);treatment?.fill(0);amount.fill(0);damp.fill(0);done=0;workChanged=true;specks.length=0;
 keys.clear();mp=highlight=focus=false;noteUntil=0;velocity=stride=0;
 $('action').textContent='Spray';
 for(let p of gums)p.visible=true;
 $('view').classList.remove('on');$('swap').classList.remove('on');
 $('view').firstElementChild.textContent='Look down';$('swap').firstElementChild.textContent='Scraper';
 const programs=saved?.robots||[saved?.robot];
 if(!high)ledger.robots.forEach((_,i)=>setupRobot(i,programs[i]));
 connected=false;setLock(false);equipmentUI();
 gpu.shadowMap.needsUpdate=true;
}
function clearInput(){
 stopWalk();releaseTrigger();aimFinger=null;
 flushProducts();
 if(locked)setLock(false);
 keys.clear();mp=highlight=turning=false;drag=null;lastHit=null;motorOn=false;frothJet.visible=stream.visible=false;sound(false,0,0);
}
function showDialog(complete){
 clearInput();
 if(document.pointerLockElement===play)document.exitPointerLock();
 const modal=$('modal');
 $('receipt').hidden=$('receiptStore').hidden=$('receiptSaves').hidden=$('receiptScores').hidden=!complete;
 if(complete)showReceipt();
 else{
  modal.querySelector('h2').textContent='Restart this job?';
  modal.querySelector('p').textContent='This resets the surface and backpack without sending an invoice.';
 }
 const next=eligible(jobs[id]);
 $('confirm').textContent=complete?(next?'Next job · '+jobs[id].name:'Job board'):'Restart';
 $('again').hidden=!complete||!eligible(site);$('list').hidden=!complete||!next;$('cancel').hidden=complete;
 modal.showModal();
}
$('confirm').onclick=()=>{
 if(finished){readLedger();if(eligible(jobs[id]))location.assign(targetURL(jobs[id]));else openBoard()}
 else $('again').click();
};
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
play.addEventListener('wheel',e=>{
 if(!started||finished||board.open||modal.open||shop.open||saves.open||reviewBoard.open||leaderboard.open||robotPanel.open||!e.deltaY)return;
 e.preventDefault();
 const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?play.clientHeight:1);
 cam.zoom=clamp(cam.zoom*Math.exp(-clamp(pixels,-180,180)*.002),.5,2.5);
 cam.updateProjectionMatrix();focus=true;lastView='';
},{passive:false});
play.onpointerdown=e=>{
 if(!started||finished||board.open||modal.open||shop.open||saves.open||reviewBoard.open||leaderboard.open||robotPanel.open)return;
 if(robotClicked(e)){e.preventDefault();openRobot();return}
 if(e.pointerType==='touch'){
  if(aimFinger!==null)return;
  e.preventDefault();aimFinger=e.pointerId;
 }
 play.focus({preventScroll:true});soundInit();focus=true;
 if(e.button===2||e.pointerType==='touch'){
  turning=true;drag=[e.clientX,e.clientY];play.setPointerCapture(e.pointerId);
  return;
 }else if(e.button===0&&!fp){
  try{play.requestPointerLock()?.catch(fallback)}catch{fallback()}
 }
 if(e.button===0)mp=true;
};
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'&&e.pointerId!==aimFinger)return;
 if(fp)aim(e.movementX,e.movementY);
 else if(turning&&drag){aim(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY]}
});
function release(e){
 if(aimFinger!==null){
  if(e.pointerId!==aimFinger)return;
  aimFinger=null;turning=false;drag=null;return;
 }else if(e.pointerType==='touch')return;
 if(e.button===0||e.type==='pointercancel')mp=false;
 turning=false;drag=null;
}
play.onlostpointercapture=e=>{if(e.pointerId===aimFinger)release(e)};
document.addEventListener('pointerup',release);document.addEventListener('mouseup',release);document.addEventListener('pointercancel',release);
document.addEventListener('keydown',e=>{
 if(!started||saves.open||reviewBoard.open||leaderboard.open||robotPanel.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Space'&&(e.target===ratingBadge||e.target===recommendation))return;
 if(e.code==='KeyB'&&(!modal.open||finished)){
  e.preventDefault();if(!e.repeat){if(shop.open)shop.close();else openShop()}return;
 }
 if(finished||modal.open||board.open||shop.open)return;
 if(e.code==='KeyG'){e.preventDefault();if(!e.repeat)toggleBlower();return}
 if(e.code==='KeyP'){e.preventDefault();if(!e.repeat)openRobot();return}
 if(e.code==='KeyC'){e.preventDefault();if(!e.repeat)changeCleaner();return}
 if(e.code==='KeyF'||e.code==='KeyM'){e.preventDefault();if(!e.repeat)toggleProduct(e.code==='KeyM');return}
 if(e.code==='KeyT'){e.preventDefault();if(!e.repeat)fly();return}
 if(e.code==='KeyN'||e.code==='KeyL'){
  e.preventDefault();if(!e.repeat){if(e.code==='KeyN')cycleNozzle();else toggleLock()}return;
 }
 if(e.code==='KeyI'&&!e.repeat){e.preventDefault();invoice();return}
 if(e.code==='KeyJ'&&!e.repeat){e.preventDefault();openBoard();return}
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
addEventListener('pagehide',clearInput);
document.addEventListener('visibilitychange',clearInput);
function contact(){
 cam.getWorldDirection(direction);
 ray.set(cam.position,direction);ray.far=5;
 let q=down?ray.intersectObject(slab,false)[0]||ray.intersectObjects(hits,false)[0]:ray.intersectObjects(hits,false)[0];
 if(walker?.root.visible&&!scraping&&(!blowing||usingTool())){
  const person=ray.intersectObject(walker.body,true)[0];
  if(person&&(!q||person.distance<q.distance)){
   const normal=person.face.normal.clone().transformDirection(person.object.matrixWorld);
   return {person:true,target:false,point:person.point,distance:person.distance,normal,
    range:Math.hypot(player.x-person.point.x,player.z-person.point.z,flight.lift)};
  }
 }
 if(!q)return null;
 const normal=q.face.normal.clone();
 if(high){
  if(q.object!==slab)return null;
  const work=v(xmin+q.uv.x,.003,zmin+q.uv.y);
  return {target:true,point:q.point,work,distance:q.distance,normal,range:Math.hypot(player.x-work.x,player.z-work.z)};
 }
 if(q.object!==slab){
  const m=new T.Matrix4();
  if(q.object.isInstancedMesh)q.object.getMatrixAt(q.instanceId,m);
  normal.transformDirection(m.premultiply(q.object.matrixWorld));
 }
 // A round spray can overlap a slab even when its centre crosses the edge.
 const target=q.object===slab||Math.abs(q.point.y)<.015&&normal.y>.99&&
   q.point.x>=xmin-.15&&q.point.x<=xmax+.15&&q.point.z>=zmin-.15&&q.point.z<=zmax+.15;
 return {target,point:q.point,distance:q.distance,normal,
  range:Math.hypot(player.x-q.point.x,player.z-q.point.z,flight.lift)};
}
const siteDirt=site.loose&&!site.dirt.includes(site.loose)?site.dirt+' · '+site.loose:site.dirt;
function showDirt(name,hint,color,cleaner){
 const label=$('gum'),line=recommendation;
 recommendedCleaner=cleaner;
 const disabled=!gear[cleaner]||filling;
 if(line.disabled!==disabled)line.disabled=disabled;
 if(label.textContent!==name)label.textContent=name;
 if(line.textContent!==hint){
  line.textContent=hint;
  line.style.color=color;
 }
}
function updateDirtLabel(hit){
 if(blowing)return showDirt(site.loose,'Leaf blower or water','#ffd171');
 if(scraping)return showDirt('Chewing gum','Use the scraper','#ffd171');
 if(focus&&hit?.target){
  const p=hit.work||hit.point,x=Math.floor((p.x-xmin)*ppm),y=Math.floor((p.z-zmin)*ppm);
  if(x>=0&&y>=0&&x<width&&y<height){
   const i=y*width+x;
   const mark=large?sections.visibleMark(x,y):hardness[i]&&amount[i]<1?deposits[i]:null;
   if(mark!=null){
    const soil=stainHint(mark);
    return showDirt(soil.name,'Use '+soil.hint,soil.color,soil.cleaner);
   }
  }
 }
 showDirt(siteDirt,'Use '+primarySoil.hint,primarySoil.color,primarySoil.cleaner);
}
function update(dt,time){
 move(dt);
 const input=usingTool();
 const hit=contact(),onWalk=hit?.target,dist=hit?.range??Infinity;
 const inRange=dist<=foamReach;
 const close=scraping?dist<=.5:dist<=fullReach()||(onWalk&&inRange&&(soaping||magick||treatedTarget(hit.work||hit.point)));
 const running=blowing&&input&&!filling;
 const spray=input&&!blowing&&!filling&&!scraping&&(connected||tank>0)&&!outOfProduct()&&!!hit;
 let lifted=0,notice='';
 if(running)runBlower(hit);
 if(input&&!filling&&!blowing){
  if(!onWalk)notice='Aim at the '+site.surface.toLowerCase()+(gear.specs?' · Hold H for the map':' · Hold H to find dirt');
  else if(!close)notice='MOVE CLOSER';
 }
 if(spray){
  const supply=magick?'magickMl':soaping?cleaners[ledger.cleaner].stock:null;
  const flow=magick?magickFlow:foamFlow;
  const t=Math.min(dt,connected?dt:tank,supply?ledger[supply]/flow:dt);
  if(supply&&t>0){
   const before=ledger[supply],remaining=before-t*flow;
   ledger[supply]=remaining<1e-8?0:remaining;productDirty=true;
   const step=magick?50:10;
   if(Math.ceil(before/step)!==Math.ceil(ledger[supply]/step))flushProducts();
   if(!ledger[supply]&&locked)setLock(false);
  }
  if(!connected){tank=Math.max(0,tank-t);if(!tank&&locked)setLock(false)}
  if(hit.person&&t>0)upsetWalker('splash');
  if(onWalk&&inRange&&t>0)lifted=wash(hit.work||hit.point,t,time);
 }
 if(!spray||(!soaping&&!magick))flushProducts();
 if(!spray||!onWalk||!inRange)lastHit=null;
 if(input&&scraping&&onWalk&&close&&scrape(hit.point))say('Gum removed',.65);
 if(filling){
  tank=clamp(tank+dt*7.5,0,12);
  if(tank>=12)filling=false;
 }
 if(spray||running||motorOn)sound(spray||running,clamp(lifted/260),0);
 motorOn=spray||running;
 toolPose(hit?.distance||4,spray||running,time);
 stream.visible=spray&&!soaping;frothJet.visible=spray&&soaping;
 if(spray)sprayFX(hit,dt,time);
 particles(dt);
 for(const bot of bots)runRobot(bot,dt,time);
 debris?.animate(dt,dirtVision());
 updateDirtLabel(hit);
 repaint(time);
 waterUI();
 $('center').hidden=!focus||highlight;
 if(filling)notice='Refilling backpack…';
 else if(magick&&!ledger.magickMl)notice='Stain-Away empty · B to refill · M for water';
 else if(soaping&&!foamStock())notice=cleaners[ledger.cleaner].name+' empty · B to refill · F for water';
 else if(!blowing&&!connected&&!tank&&!scraping)notice=gear.hose?'Backpack empty · R to connect hose':'Backpack empty · R to refill';
 else if(!focus&&touchControls)notice=high?'Tap Jet pack · Slide the joystick up or down':'Drag to look · Hold Spray to wash';
 else if(!focus)notice=high?'T to fly · W / S to climb or descend · V to face the surface':'Walk with W A S D  ·  V to look down';
 else if(!notice&&time<noteUntil)notice=savedNote;

 if(highlight)notice='';
 if(complaint>0)notice=complaintNotice;
 if($('status').textContent!==notice)$('status').textContent=notice;
}
const arrival=cam.clone(false);
let renderedCamera=cam;
function renderJob(){
 if(!large||focus||highlight||motorOn||locked||flight.mode!=='ground'){
  renderedCamera=cam;cam.visible=true;gpu.render(scene,cam);overview();return;
 }
 // The preview uses a separate camera. The player's feet and nozzle stay put.
 const w=xmax-xmin,d=zmax-zmin,cx=(xmax+xmin)/2,cz=(zmax+zmin)/2;
 const distance=Math.max(w/cam.aspect,d*.89);
 arrival.aspect=cam.aspect;arrival.updateProjectionMatrix();cam.visible=false;
 if(id===79){arrival.position.set(w*.57,w*.55,w*1.42);arrival.lookAt(0,w*.6,0)}else if(high){
  const [x,y,z]=pose(site,cx,cz);
  const extent=Math.max(w/cam.aspect,d);
  arrival.position.set(.35*extent,y*.98,z+1.13*extent);
  arrival.lookAt(x,y,z);
 }else if([16,21,27,28,40,55,58,69,89].includes(id)){
  arrival.position.set(xmin*.51,Math.min(3.96,.19*d+1.54),zmax+1.26);
  arrival.lookAt(cx,.27,cz);
 }else{
  arrival.position.set(cx+.31*distance,Math.max(3.08,distance*.83),zmax+.484*distance);
  arrival.lookAt(cx,.04*distance,cz+.052*d);
 }
 renderedCamera=arrival;gpu.render(scene,arrival);cam.visible=true;overview();
}
let lastView='';
function frame(ms){
 const dt=clamp((ms-previous)/1000,0,.06);previous=ms;
 if(!modal.open&&!board.open&&!shop.open&&!saves.open&&!reviewBoard.open&&!leaderboard.open&&!robotPanel.open&&!finished){
  const walking=stroll(dt);
  const active=bots.some(bot=>!bot.paused)||walking||flight.mode!=='ground'||usingTool()||stickX||stickY||keys.size||motorOn||filling||velocity>.001||workChanged||debris?.moving||specks.length||dirtVision()!==lastVision;
  const viewKey=[player.yaw,player.pitch,play.width,play.height,scraping,blowing,focus].join(',');
  if(active||viewKey!==lastView){
   update(dt,ms/1000);renderJob();lastView=active?'':viewKey;
  }else if(savedNote&&ms/1000>=noteUntil){
   savedNote='';update(0,ms/1000);
  }
 }
 requestAnimationFrame(frame);
}
function checkAdmission(){
 readLedger();
 if(eligible(site))return true;
 location.replace(targetURL(jobs[0])+'#board');
 return false;
}
window.addEventListener('pageshow',e=>{
 if(e.persisted&&checkAdmission()&&board.open)updateAvailability();
});
async function start(){
 atlas.src='./street.webp';await atlas.decode();
 const saved=await pendingGame();
 if(saved){ledger=saved.ledger;selectedRobot=saved.selectedRobot||0;loadGear()}
 else if(!checkAdmission())return;
 setupBoard();if(id===1)buildStreet();else buildLocation();stainMap();buildTools();reset(saved);started=true;
 play.focus({preventScroll:true});
 if(saved)restoreGame(saved);
 else if(location.hash==='#board')openBoard();
 else if(location.hash==='#scores')showScores();
 requestAnimationFrame(frame);
}
start().catch(error=>{$('status').textContent='Street could not load. Open in a browser with WebGL enabled.';console.error(error)});

