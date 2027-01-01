"use strict";
const $=s=>document.getElementById(s),W=1536,H=1024,N=W*H;
const ground=$('ground').getContext('2d',{alpha:false,willReadFrequently:true});
const play=$('play'),screenInk=play.getContext('2d'),marks=$('marks').getContext('2d'),wet=$('shine').getContext('2d');let g=screenInk;
// Older saves keep their original scenery and collision masks.
const yard=$('surround'),lance=new Image(),photo=new Image();
let yardX,yardY,yardW,yardH,site=0;
lance.src=assetPath('lance');
function footprint(i,y,grid=lot){
 const t=(y-130)/841;
 if(i===0){
  if(y<292||y>865)return [0,0];
  const p=(y-292)/573;
  return [460-213*p,1077+208*p];
 }
 if(i===1)return [503-293*t,1031+289*t];
 if(i===2)return [369-365*t,1181+350*t];
 if(i===3)return [356-334*t,1191+321*t];
 if(i<94){
  const {surfaceTop:t0,side,taper}=grid;
  if(y<t0)return [0,0];
  const margin=side+(1-(y-t0)/(971-t0))*taper;
  return [margin,W-margin];
 }
 if(i===94)return [624,920];
 if(i===95){if(y<228)return [0,0];const f=(y-228)/744;return [55+353*f,1476-348*f]}
 if(i===96){
  if(y<202||y>915)return [0,0];
  const v=(y-202)/713;
  const w=v<.32?483*Math.sqrt(v/.32):483-(v-.32)*203;
  return [768-w,768+w];
 }
 if(i===97)return y>=364&&y<=619?[92,1373]:[0,0];
 if(i===98)return y>=525?[5,1531]:[0,0];
 if(y>885)return [0,0];
 const f=(y-130)/755;
 return [761-701*f,775+705*f];
}
const palettes={brick:'#b9785b',tile:'#d4cabb',steps:'#dcc5a6',stone:'#caba9a',metal:'#97a7ac',road:'#73777b',wood:'#bf8958',court:'#ae674f',pool:'#74bdc3',tennis:'#4a8c99',helipad:'#747e86',mosaic:'#d8bc85',concrete:'#b9b6ac'};
// Project the same outline for the paving, the dirt layer and collision.
let oldLayout=false,sitePlan=null,metre=1,layout=3;
const washable=new Uint8Array(N);
function projectedPlan(id,grid,legacy){
 const top=grid.surfaceTop;
 const plan=plans[id+1];
 if(legacy||!plan)return null;
 const [a,b]=footprint(id,top,grid),[c,d]=footprint(id,971,grid);
 const coordinates=plan.replace(/(-?\d+) (-?\d+)/g,(_,across,down)=>{
  const y=top+(971-top)*down/100;
  const l=a+(c-a)*down/100,r=b+(d-b)*down/100;
  return (l+(r-l)*across/100)+' '+y;
 });
 return new Path2D(coordinates);
}
function outline(b,path){
 b.save();
 b.lineJoin='round';b.shadowColor='#15130fb0';b.shadowBlur=10;b.shadowOffsetY=6;
 b.strokeStyle='#423f35';b.lineWidth=24;b.stroke(path);
 b.shadowColor='transparent';b.strokeStyle='#a8a08c';b.lineWidth=19;b.stroke(path);
 b.strokeStyle='#d3cbb8';b.lineWidth=6;b.stroke(path);
 b.restore();
}
function surround(b,mat,y,site){
 const [yardX,,yardW,yardH]=jobs[site].rect;
 const water=mat==='pool'||[28,30,33,66,70,74,85].includes(site);
 const grass=site===1||site===2||['brick','stone','court','tennis','mosaic'].includes(mat);
 const [base,light,dark]=water?['#245666','#7cb7bd','#133b47']:
  grass?['#434c29','#b1af52','#202c12']:['#393a38','#8a867a','#131513'];
 const grain=document.createElement('canvas');grain.width=384;grain.height=256;
 const ctx=grain.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,384,256);
 for(let i=0;i<26500;i++){
  const x=fixed()*384,v=fixed()*256;
  ctx.globalAlpha=.06+fixed()*.28;ctx.fillStyle=fixed()>.52?light:dark;
  ctx.fillRect(x,v,water?3+fixed()*24:1+fixed()*2,water?.6:1+fixed()*(grass?4:2));
 }
 b.fillStyle=b.createPattern(grain,'repeat');b.fillRect(yardX,y,yardW,yardH);
 const shadow=b.createLinearGradient(0,y,250,971);
 shadow.addColorStop(0,'#0c100b88');shadow.addColorStop(.6,'#0c100b00');shadow.addColorStop(1,'#0c100b44');
 b.fillStyle=shadow;b.fillRect(yardX,y,yardW,yardH);
}
function maskPlan(){
 washable.fill(0);
 if(!sitePlan)return;
 marks.clearRect(0,0,W,H);
 marks.fillStyle='#fff';marks.fill(sitePlan,'evenodd');
 const cells=marks.getImageData(0,0,W,H).data;
 for(let i=0;i<N;i++)washable[i]=cells[i*4+3]>=128;
 marks.clearRect(0,0,W,H);
}
let lot;
function photoPath(map){
 const [x,y,w,h]=map.crop;
 const path=new Path2D();
 path.addPath(new Path2D(map.outline),new DOMMatrix().scale(W/w,H/h).translate(-x,-y));
 return path;
}
function drawSite(b,photo,map){
 b.imageSmoothingEnabled=true;b.imageSmoothingQuality='high';
 b.drawImage(photo,...map.crop,0,0,W,H);
}
function makeScenery(yard,photo,site,oldLayout,useMap=true){
 const map=useMap&&jobs[site].map;
 if(map){
  yard.width=W;yard.height=H;
  drawSite(yard.getContext('2d'),photo,map);
  return {lot:{map,surfaceTop:0},sitePlan:photoPath(map)};
 }
 const [yardX,yardY,yardW,yardH]=jobs[site].rect;
 const b=yard.getContext('2d'),job=jobs[site],mat=job.material;
 yard.width=yardW;yard.height=yardH;
 const surfaceTop=site<4?130:oldLayout?273+site%4*13:Math.round(329-1.43*site);
 const pad=oldLayout?17+site*11%63:Math.round(125-site*1.08);
 const lot={surfaceTop,side:pad,taper:mat==='steps'?36:mat==='wood'?202:75+site*37%211};
 const sitePlan=projectedPlan(site,lot,oldLayout);
 seed=41421+site*11;
 if(site<4||site>=94){
  b.drawImage(photo,...job.crop,0,0,yardW,yardH);
  if(sitePlan){
   b.save();b.translate(-yardX,-yardY);
   const [l,r]=footprint(site,130),[a,z]=footprint(site,971);
   const cutout=new Path2D();
   const margin=site===1?60:10;
   cutout.moveTo(l-margin,130);cutout.lineTo(r+margin,130);cutout.lineTo(z+margin,971);cutout.lineTo(a-margin,971);cutout.closePath();
   b.save();b.clip(cutout);surround(b,mat,130,site);
   if(site<3){
    // Continue the lawn up to each new stone border.
    const patch=document.createElement('canvas');patch.width=288;patch.height=448;
    const ctx=patch.getContext('2d');
    for(const flip of [1,-1])for(const turn of [1,-1]){
     ctx.setTransform(flip,0,0,turn,flip<0?288:0,turn<0?448:0);
     ctx.drawImage(yard,12-yardX,203-yardY,144,224,0,0,144,224);
    }
    b.globalAlpha=.77;b.fillStyle=b.createPattern(patch,'repeat');b.fillRect(0,130,W,841);
   }
   b.restore();
   outline(b,sitePlan);b.clip(sitePlan,'evenodd');
   b.drawImage(photo,...job.crop,yardX,yardY,yardW,yardH);
   b.restore();
  }
  return {lot,sitePlan};
 }
 b.save();b.translate(-yardX,-yardY);
 b.fillStyle='#384239';b.fillRect(yardX,yardY,yardW,yardH);
 b.drawImage(photo,...job.crop,yardX,yardY,yardW,surfaceTop-yardY);
 // Lay a perspective grid of individual paving stones, planks, or panels.
 const [l,r]=footprint(site,surfaceTop,lot);
 const edge=lot.side;
 const trapezoid=(left,right,base,finish)=>{
  b.beginPath();b.moveTo(left,surfaceTop);b.lineTo(right,surfaceTop);b.lineTo(finish,971);b.lineTo(base,971);b.closePath();
 };
 if(sitePlan){
  surround(b,mat,surfaceTop,site);outline(b,sitePlan);
  b.save();b.clip(sitePlan,'evenodd');
 }else{
  b.fillStyle=mat==='wood'?'#355c67':'#494641';b.fillRect(yardX,surfaceTop,yardW,yardH);
  b.lineWidth=19;b.strokeStyle='#827b70';trapezoid(l-10,r+10,edge-10,W-edge+10);b.stroke();
  b.save();trapezoid(l,r,edge,W-edge);b.clip();
 }
 b.fillStyle=palettes[mat]||'#bcb9b0';b.fillRect(0,surfaceTop,W,972-surfaceTop);
 const density=oldLayout?1:1+site*.018;
 const columns=Math.round(density*({brick:12,wood:4,pool:20,tile:8,metal:5,steps:3,stone:5,mosaic:16,concrete:3}[mat]||1));
 const rows=Math.round(density*({brick:12,wood:16,pool:15,tile:6,metal:4,steps:9,stone:5,mosaic:12,concrete:3}[mat]||1));
 const Y=k=>surfaceTop+(971-surfaceTop)*(.58*k/rows+.42*(k/rows)**2);
 const X=(k,v)=>W/2+(k/columns-.5)*(r-l+2*lot.taper*(v-surfaceTop)/(971-surfaceTop));
 for(let row=0;row<rows;row++){
  let a=Y(row),z=Y(row+1);
  for(let col=-1;col<columns;col++){
   const j=col+(row%2&&['wood','stone','brick'].includes(mat)?.5:0);
   b.beginPath();b.moveTo(X(j,a),a);b.lineTo(X(j+1,a),a);b.lineTo(X(j+1,z),z);b.lineTo(X(j,z),z);b.closePath();
   b.fillStyle=mat==='mosaic'&&(row+col)%2?'#42777a':fixed()>.5?'#fff4cb1a':'#301c1117';b.fill();
   b.strokeStyle='#17120788';b.lineWidth=mat==='brick'?4:1.5;b.stroke();
  }
  if(mat==='steps'){
   const h=(z-a)*.28;
   const grad=b.createLinearGradient(0,z-h,0,z);grad.addColorStop(0,'#21130293');grad.addColorStop(1,'#52391354');
   b.fillStyle=grad;b.fillRect(0,z-h,W,h);b.fillStyle='#fff4ca8a';b.fillRect(0,z-h-2,W,2);
  }
  if(mat==='wood'){
   b.fillStyle='#42190129';
   for(let q=0;q<37;q++)b.fillRect(fixed()*W,a+fixed()*(z-a),25+fixed()*190,.4+fixed()*1.3);
  }
 }
 b.lineWidth=10;b.strokeStyle='#f9efce';b.fillStyle='#f9efce';
 if(['tennis','court'].includes(mat)){
  trapezoid(l+86,r-86,edge+100,W-edge-100);b.stroke();b.fillRect(150,590,W-300,9);
  if(mat==='court'){b.beginPath();b.ellipse(768,590,185,102,0,0,2*PI);b.stroke()}
  else b.fillRect(765,surfaceTop,9,732);
 }
 if(mat==='helipad'){
  b.beginPath();b.ellipse(768,600,380,228,0,0,2*PI);b.stroke();
  b.fillRect(628,457,54,282);b.fillRect(850,457,54,282);b.fillRect(628,575,276,43);
 }
 if(mat==='road'||mat==='metal'){
  b.lineWidth=13;b.strokeStyle='#efbc45';b.beginPath();
  b.moveTo(l+31,surfaceTop);b.lineTo(edge+31,971);b.moveTo(r-31,surfaceTop);b.lineTo(W-edge-31,971);b.stroke();
  b.fillStyle='#e5e4c5';for(let j=0;j<4;j++)b.fillRect(758,surfaceTop+184*j,20,78+10*j);
 }
 const shade=b.createLinearGradient(0,surfaceTop,0,surfaceTop+176);
 shade.addColorStop(0,'#22150099');shade.addColorStop(.3,'#21140529');shade.addColorStop(1,'#24130000');
 b.fillStyle=shade;b.fillRect(0,surfaceTop,W,192);
 b.restore();
 b.fillStyle='#151915';b.fillRect(0,972,W,9);b.restore();
 return {lot,sitePlan};
}
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,rand=Math.random,PI=Math.PI;
let seed=32772;
function fixed(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const values=Float32Array.from({length:65536},fixed);
function noise(x,y){
 let X=Math.floor(x),Y=Math.floor(y),a=x-X,b=y-Y;
 a*=a*(3-2*a);b*=b*(3-2*b);
 let i=(Y&255)*256,j=((Y+1)&255)*256,k=X&255,l=(X+1)&255;
 return (values[i+k]*(1-a)+values[i+l]*a)*(1-b)+(values[j+k]*(1-a)+values[j+l]*a)*b;
}
const sq=x=>x*x;
let clean,grime,frame,pixels,total=0,lifted=0;
const layer=new Float32Array(N),bite=new Float32Array(N);
// Limit speck cleanup to the 16 × 16 area the jet actually touched.
const tileSize=16,tilesAcross=W/tileSize;
const tileArea=new Uint16Array(N/(tileSize*tileSize)),dirt=new Float64Array(tileArea.length);
let dirtyTiles=0;
function tileAt(x,y){return (y>>4)*tilesAcross+(x>>4)}
function blend(v){return v*v*(3-2*v)}
const x0=new Int16Array(H),x1=new Int16Array(H);
// Each property uses the same washing model and its own stains.
// Work in driveway coordinates so the tire paths follow the perspective.
function prepare(){
 maskPlan();tileArea.fill(0);x0.fill(0);x1.fill(0);total=0;seed=32772+site*5432;
 const job=jobs[site],garden=job.stain==='moss'||job.stain==='algae',oilJob=job.stain==='oil';
 const chalk=job.stain==='chalk'||job.stain==='salt',rubber=['rubber','soot','oil'].includes(job.stain);
 const berry=job.stain==='berry',sand=job.stain==='sand';
 ground.drawImage(yard,yardX,yardY,yardW,yardH);
 clean=ground.getImageData(0,0,W,H);
 grime=ground.getImageData(0,0,W,H);
 const d=grime.data,c=clean.data;
 for(let y=lot.map?0:130;y<(lot.map?H:972);y++){
  const t=lot.map?y/H:(y-130)/841,[left,right]=lot.map?[0,W]:footprint(site,y);
  x0[y]=clamp(Math.round(left),0,W);x1[y]=clamp(Math.round(right),0,W);
  if(sitePlan){
   let a=0,b=W;
   while(a<b&&!washable[y*W+a])a++;
   while(b>a&&!washable[y*W+b-1])b--;
   x0[y]=a;x1[y]=b;
  }
  const seam=site===1?Math.min(Math.abs(y-246),Math.abs(y-398),Math.abs(y-611)):site===3?Math.abs(y-456):Math.min(Math.abs(y-393),Math.abs(y-662));
  const z=lot.map?y*1.3:1420*t/(.52+.48*t),pavement=lot.map||site>=4&&site<94;
  const centre=site===0?746:764;
  for(let x=x0[y];x<x1[y];x++){
   const i=x+W*y;
   if(sitePlan&&!washable[i])continue;
   washable[i]=1;
   const p=i*4,u=(x-left)/(right-left),a=u*1200;
   const line=!lot.map&&site<4?Math.min(site===1||site===2?Math.abs(x-centre):1000,seam,Math.abs(y-970),Math.abs(y-130)):100;
   const edge=Math.min(a,1200-a);
   const large=noise(a*.006+site*3,z*.004+site*.17),grain=fixed()-.5;
   const flake=noise(a*.097,z*.092)-.5,r=noise(a*.265,z*.27)-.5;
   const patch=noise(a/46+1.6*flake+site,z/45+large*3);
   const silt=(large-.5)*.36+(patch-.5)*.39+flake*.22+r*.17+grain*.28;
   const run=noise(a/7,z/89)*.35+noise(a/17,z/200)*.65;
   const tire=clamp((91-Math.min(Math.abs(a-275-14*t),Math.abs(a-920-14*t))+13*flake)/44);
   const track=rubber?tire*(.45+run*.9)*clamp(z/280+.22):0;
   const slick=oilJob?Math.max(1.15-sq((a-486)/184)-sq((z-380)/239),1.14-sq((a-753)/113)-sq((z-878)/147),1-sq((a-620)/38)-sq((z-748)/52)):
    1.12-sq((a-626)/135)-sq((z-430)/122);
   const oil=garden?0:clamp((slick+silt*1.9)*2)*(.6+.33*patch);
   const joint=clamp(1-line/(9+15*patch));
   const moss=garden?clamp(.19+1.4*silt+.73*joint+.8*clamp(1-edge/213)+.45*patch)*1.55:
    rubber?0:clamp(1-edge/151+.94*silt+.3*joint)*(.38+.88*large);
   const dark=clamp((garden?.34:.49)+silt+.24*track+.16*joint+.15*moss+(oilJob?.49:.30)*oil+.08*(run-.5),.17,.92);
   bite[i]=1/clamp(.94+.94*silt+.38*track+(oilJob?1.6:.92)*oil+.25*moss,.52,oilJob?3.1:2.1);
   if(pavement){
    const texture=lot.map?grain*18+r*8+flake*6:grain*34+r*16+flake*13+(large-.5)*14;
    c[p]+=texture;c[p+1]+=texture;c[p+2]+=texture;
   }
   const base=(c[p]+c[p+1]+c[p+2])/3;
   const soil=base*(1-dark);
   d[p]=soil*(1.06+.11*patch-.19*moss-.08*oil);
   d[p+1]=soil*(.96+.11*moss-.05*oil);
   d[p+2]=soil*(.72+.13*large-.21*moss);
   if(berry){d[p]*=1.38;d[p+1]*=.62}
   if(sand){d[p]*=1.28;d[p+1]*=.97;d[p+2]*=.76}
   if(chalk&&patch>.49){const q=(patch-.49)*130;d[p]+=q;d[p+1]+=q;d[p+2]+=q}
   if(!lot.map&&site<4){c[p]=c[p]*1.08+grain*19;c[p+1]=c[p+1]*1.12+grain*19;c[p+2]=c[p+2]*1.17+grain*19}
   tileArea[tileAt(x,y)]++;total++;
  }
 }
 if(!site){
  // Bird lime, dried spills and splashes on the store frontage.
  for(let j=0;j<48;j++){
   const y=312+fixed()*530,x=x0[y|0]+fixed()*(x1[y|0]-x0[y|0]);
   for(let k=0;k<14;k++){
    const a=x+(fixed()-.5)*43,b=y+(fixed()-.5)*34,r=k?fixed()*5:8+fixed()*11;
    for(let v=Math.floor(b-r);v<=b+r;v++)for(let u=Math.floor(a-r);u<=a+r;u++){
     if(u<x0[v]||u>=x1[v]||sq(u-a)+sq((v-b)*1.35)>r*r*(.65+fixed()*.57))continue;
     const i=v*W+u,n=(j%3?32:172)+fixed()*44;
     d[i*4]=n;d[i*4+1]=n*.87;d[i*4+2]=n*.69;bite[i]*=.82;
    }
   }
  }
 }
 // The entire washable surface occupies exactly the quoted number of square metres.
 metre=Math.sqrt(total/job.area);
 setNozzle(0);
 frame=ground.createImageData(W,H);pixels=frame.data;
}
// Helpers wash the strips beside the player's route, not remote corners.
let crew=[];
function helpWash(dt){
 for(const [i,h] of crew.entries()){
  h.phase=(h.phase||0)+dt*3.1;
  const tx=player.x+(i?-1:1)*metre*(.60+.22*Math.cos(h.phase));
  const ty=player.y+.36*metre*Math.sin(h.phase);
  const nearby=Math.hypot(h.x-tx,h.y-ty)<.5*metre;
  strip(nearby?h.x:tx,nearby?h.y:ty,tx,ty,dt,true);
  h.x=tx;h.y=ty;
 }
}
function drawHelpers(){
 for(const [i,h] of crew.entries()){
  if(!Number.isFinite(h.x))continue;
  g.save();g.translate(h.x,h.y);g.scale(metre/190,metre/190);g.rotate(i?-.65:2.42);
  g.lineCap='round';
  const line=(y,end,width,color)=>{
   g.beginPath();g.moveTo(0,y);g.lineTo(0,end);g.strokeStyle=color;g.lineWidth=width;g.stroke();
  };
  line(28,68,7,'#17211e');line(29,65,2,'#bcc5bd');
  line(49,67,10,'#2b3f39');line(47,50,10,'#f4b546');
  line(26,31,8,'#253b36');line(2,24,3,'#d7f6ff');
  g.globalAlpha=.75;
  g.drawImage(haze,-29,-29,58,58);
  for(let j=0;j<8;j++){
   g.rotate(.7854);g.fillStyle='#e1f7ff';g.fillRect(0,8+rand()*15,1.7,3);
  }
  g.restore();
 }
}

function strip(x,y,X,Y,dt,assistant=false,fromX=player.x,fromY=player.y){
 const c=clean.data,d=grime.data,rate=assistant?10:cleaningRate();
 const rx=assistant ? .23*metre : 67*fan,ry=assistant ? .23*metre : 67*depth;
 // Measure each patch against the actual path walked or flown this frame.
 const mx=player.x-fromX,my=player.y-fromY,travel=mx*mx+my*my;
 const limit=metre*fullReach,maximum=metre*sprayReach;
 if(!assistant&&crossing)checkSplash(x,y,X,Y,rx,ry);
 const ay=(Y-y)/ry,ax=(X-x)/rx,dd=ax*ax+ay*ay,inv=dd>1e-6?1/dd:0;
 const left=Math.max(0,Math.floor(Math.min(x,X)-rx)),right=Math.min(W,Math.ceil(Math.max(x,X)+rx));
 const top=Math.max(0,Math.floor(Math.min(y,Y)-ry)),bottom=Math.min(H,Math.ceil(Math.max(y,Y)+ry));
 if(top>=bottom||left>=right)return;
 for(let v=top;v<bottom;v++){
  const by=(v-y)/ry,stop=Math.min(right,x1[v]);
  for(let u=Math.max(left,x0[v]);u<stop;u++){
   const i=v*W+u;
   if(!washable[i]||layer[i]===1)continue;
   const bx=(u-x)/rx;
   const h=(bx*ax+by*ay)*inv,perp=bx*bx+by*by-h*h*dd;
   if(perp>=1)continue;
   const half=inv?Math.sqrt((1-perp)*inv):2;
   const lo=h-half>0?h-half:0,hi=h+half<1?h+half:1;
   if(hi<=lo)continue;
   const mid=h-(lo+hi)*.5;
   const force=clamp((1-perp-mid*mid*dd)*2.1);
   const step=travel?clamp(((u-fromX)*mx+(v-fromY)*my)/travel):0;
   const range2=sq(u-fromX-step*mx)+sq(v-fromY-step*my);
   if(range2>=maximum*maximum)continue;
   const power=(assistant||range2<=limit*limit)?1:pressureAt(Math.sqrt(range2)/metre);
   const ceiling=power===1?1:.8*power;
   const prior=layer[i];
   if(prior>=ceiling)continue;
   const amountWashed=prior+dt*(hi-lo)*force*bite[i]*rate*power;
   layer[i]=ceiling===1&&amountWashed>.98?1:Math.min(ceiling,amountWashed);
   const val=layer[i];
   const p=i*4,m=blend(val),amount=m-blend(prior),tile=tileAt(u,v);
   lifted+=amount;dirt[tile]-=amount;
   pixels[p]=d[p]+(c[p]-d[p])*m;
   pixels[p+1]=d[p+1]+(c[p+1]-d[p+1])*m;
   pixels[p+2]=d[p+2]+(c[p+2]-d[p+2])*m;
   if(dirt[tile]<=Math.min(1.5,tileArea[tile]*.01)){
    // Snap isolated flecks only if the entire tile is within finishing reach.
    const farX=Math.abs((u&~15)+7.5-player.x)+7.5,farY=Math.abs((v&~15)+7.5-player.y)+7.5;
    if(dirt[tile]>.0001&&farX*farX+farY*farY>limit*limit)continue;
    lifted+=dirt[tile];dirt[tile]=0;dirtyTiles--;
    const start=(v&~15)*W+(u&~15);
    for(let j=start;j<start+tileSize*W;j+=W){
     layer.fill(1,j,j+tileSize);
     pixels.set(c.subarray(j*4,(j+tileSize)*4),j*4);
    }
   }
  }
 }
 const l=left&~15,t=top&~15;
 ground.putImageData(frame,0,0,l,t,((right+15)&~15)-l,((bottom+15)&~15)-t);
}

// Water sheen evaporates independently of the cleaned surface.
function sprite(n,stops){
 const c=document.createElement('canvas');c.width=c.height=n;
 const b=c.getContext('2d'),r=n/2,f=b.createRadialGradient(r,r,0,r,r,r);
 for(const s of stops)f.addColorStop(...s);
 b.fillStyle=f;b.fillRect(0,0,n,n);return c;
}
const film=sprite(192,[[0,'#1a384bc7'],[.61,'#2c4959bd'],[.81,'#18313bd1'],[.89,'#324d5d7f'],[1,'#22394600']]);
const haze=sprite(100,[[0,'#fff'],[.32,'#f0f9ff98'],[1,'#e1f3ff00']]);
let waterTime=0,lastFade=0;
$('shine').style.opacity='.39';
function evaporate(now){
 if(waterTime&&now-lastFade>.062){
  if(now-waterTime>4.7){wet.clearRect(0,0,W,H);waterTime=0}
  else{
   wet.globalCompositeOperation='destination-out';
   wet.globalAlpha=1-Math.exp(-1.2*(now-lastFade));wet.fillStyle='#000';wet.fillRect(0,0,W,H);
   wet.globalCompositeOperation='source-over';wet.globalAlpha=1;
  }
  lastFade=now;
 }
}
function soak(x,y,X,Y,dt,now){
 const k=fan;
 const n=Math.max(1,Math.ceil(Math.hypot(x-X,y-Y)/17));
 wet.globalAlpha=clamp(1-Math.exp(-dt*46/Math.sqrt(n)),.25,.8);
 for(let j=1;j<=n;j++){
  const u=x+(X-x)*j/n,v=y+(Y-y)*j/n;
  wet.drawImage(film,u-76*k,v-73*k*depth/fan,152*k,150*k*depth/fan);
 }
 wet.globalAlpha=.62;wet.fillStyle='#fff';
 for(let i=0;i<6;i++){
  const a=rand()*PI;
  wet.fillRect(X+Math.cos(a)*63*k+rand()*6,Y+Math.sin(a)*65*k*depth/fan+rand()*14,rand()*4+.6,.45+rand());
 }
 wet.globalAlpha=1;waterTime=now;lastFade=lastFade||now;
}
let drops=[],clouds=[];
function emit(x,y,dt,dirt){
 const localScale=Math.min(1,metre/220);
 let reach=fan;
 for(let i=rand();i<dt*1130;i++){
  let q=rand()*2-1,a=rand()*6.28,v=(55+rand()**1.6*460)*localScale;
  drops.push({x:x+q*reach*52,y:y+(rand()*18-9)*localScale,vx:Math.cos(a)*v+(q*130-62)*localScale,vy:Math.sin(a)*v*.6-88*localScale,
   z:3,vz:(48+rand()*250)*localScale,size:(.3+1.4*rand()**2)*localScale,mud:rand()<.14*dirt,life:.12+rand()*.36});
 }
 for(let i=rand();i<dt*265;i++){
  let q=rand()*2-1;
  clouds.push({x:x+q*reach*47,y:y+(rand()*23-12)*localScale,vx:(100*q-55+rand()*90-45)*localScale,vy:(-15-rand()*144)*localScale,r:(14+rand()*39)*localScale,scale:localScale,
   age:0,life:.15+rand()*.44,strength:.16+rand()*.34});
 }
}
function splash(dt){
 for(let i=clouds.length-1;i>=0;i--){
  const p=clouds[i];p.age+=dt;
  if(p.age>=p.life){clouds.splice(i,1);continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*135*p.scale;
  g.globalAlpha=p.strength*(1-p.age/p.life)**2;
  g.drawImage(haze,p.x-p.r,p.y-.83*p.r,2*p.r,1.66*p.r);
 }
 g.globalAlpha=1;
 for(let j=0;j<3;j++){
  g.beginPath();
  for(let i=drops.length-1;i>=0;i--){
   const p=drops[i];
   if((p.mud?0:p.size>1.04?1:2)!==j)continue;
   p.life-=dt;p.vz-=1520*dt;p.z+=p.vz*dt;
   if(p.z<0||p.life<=0){drops.splice(i,1);continue}
   p.x+=p.vx*dt;p.y+=p.vy*dt;
   const yy=p.y-p.z;
   g.moveTo(p.x,yy);g.lineTo(p.x-p.vx*.011,yy-(p.vy-p.vz)*.011+1.2);
  }
  g.lineWidth=j===2?.86:1.82;
  g.strokeStyle=['#423525a6','#fffefcc4','#ecf7ffac'][j];g.stroke();
 }
}
function jet(x,y,tx,ty,k){
 let w=(45+19*y/H)*k*fan,dx=x-tx,dy=y-ty;
 const grad=g.createLinearGradient(tx,ty,x,y);
 grad.addColorStop(0,'#eaf7ffdb');grad.addColorStop(.1,'#c7ebff87');grad.addColorStop(.6,'#effaff4c');grad.addColorStop(1,'#fff9');
 g.beginPath();g.moveTo(tx-3,ty);g.lineTo(x-w,y+5);g.quadraticCurveTo(x,y-15,x+w,y-6);g.lineTo(tx+3,ty);g.fillStyle=grad;g.fill();
 for(let j=0;j<4;j++){
  g.beginPath();
  for(let i=0;i<39;i++){
   let f=rand()*2-1,b=w*f;
   const s=rand()**1.4,e=Math.min(1,s+.1+rand()*.44);
   const v=dy-b*.12+rand()*16-8,u=dx+b;
   g.moveTo(tx+u*s+rand()*5-2,ty+v*s);g.lineTo(tx+u*e,ty+v*e);
  }
  g.strokeStyle=['#e4f6ff55','#deeff938','#f4fcff4d','#ffffff98'][j];g.lineWidth=[.82,1.8,2.2,.53][j];g.stroke();
 }
 for(let i=0;i<9;i++){
  let r=rand()*18+20,q=rand()*1.9-.95;
  g.globalAlpha=.42+rand()*.4;
  g.drawImage(haze,x+q*w-r,y-10-q*6+rand()*4,2*r,20+rand()*14);
 }
 g.globalAlpha=1;
}
let aimX=725,aimY=487,x=aimX,y=aimY,pressure=0;
function tool(strength,down){
 if((camera.overview||inspect)&&!down)return;
 const k=.80+.4*y/H;
 const drift=pressure*(rand()-.5)*2.6*waterPressure();
 // The grip is always in the same hand. Only mouse aim steers the lance.
 const length=Math.hypot(W*.83-x,H*1.12-y);
 const f=Math.min(.78,(206+130*(1-strength))/length);
 const tx=x+(W*.83-x)*f+drift,ty=y+(H*1.12-y)*f+drift+2.5*pressure;
 const angle=Math.atan2(ty-y,tx-x),sx=(gear.sprayer?.19:.162)*k,sy=(gear.sprayer?.20:.177)*k;
 if(down){g.save();g.globalAlpha=.42+.58*strength*waterPressure();jet(x,y,tx,ty,camera.zoom*(.90+.1*pressure));g.restore()}
 g.save();g.translate(tx,ty);g.rotate(angle);g.scale(sx,sy);
 // Keep the brass tip registered to the fan, continuing the grip below the frame.
 const shaft=gear.sprayer?1360:850;
 g.drawImage(lance,0,0,shaft,724,-28,-371,shaft,724);
 g.drawImage(lance,1440,0,732,724,shaft-30,-371,732,724);
 g.drawImage(lance,1940,0,230,724,shaft+699,-371,5400,724);
 g.restore();
}
// Show even a nearly invisible fleck at the scale of its unfinished area.
let inspect=false;
function inspectDirt(on){
 inspect=on;$('game').classList.toggle('inspect',on);run();
}
function showDirt(){
 g.fillStyle='rgba(255,28,111,.76)';
 for(let i=0;i<dirt.length;i++)if(dirt[i]>0){
  const x=(i%tilesAcross)*tileSize,y=Math.floor(i/tilesAcross)*tileSize;
  const top=y,end=y+tileSize;
  if(dirt[i]===tileSize*tileSize)g.fillRect(x,top,tileSize,end-top);
  else for(let row=top;row<end;row++){
   let start=-1;
   for(let u=x;u<=x+tileSize;u++){
    if(u<x+tileSize&&washable[row*W+u]){if(start<0)start=u}
    else if(start>=0){g.fillRect(start,row,u-start,1);start=-1}
   }
  }
  if(dirt[i]<32||tileArea[i]<32){
   g.strokeStyle='white';g.lineWidth=2;
   g.strokeRect(x-1,y-1,tileSize+2,tileSize+2);
  }
 }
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
 if(enabled)soundInit();
 if(master)level(master,enabled?.55:0,.03);
 play.focus({preventScroll:true});
};

const saveKey='pressure-washing-tycoon.v1',capacity=12;
const gear={sprayer:0,nozzle:0,hose:0,pack:0};
const costs={sprayer:[75,175,650,1800,5400,15700,43000,112000,280000],
 nozzle:[75,210,710,2000,6100,16200,46000,116000,289000],hose:[75],pack:[18000,39000,85000]};
const completed=new Set();
let cash=0,prestige=0,connected=false,reserve=capacity,filling=false,fan=.76,paidBefore=false;
const money=n=>'$'+n.toLocaleString('en-US');
const areaLabel=j=>j.area.toLocaleString('en-US')+' m²';
// One chance on arrival. Only public places with a pedestrian route have foot traffic.
const walkingSites=new Set([
 'Ortiz Bodega','Willow Crescent','Westbrook High','Highway Plaza','Dawn Bakery','Spin Cycle','Briar Florist','Taco Stop','The Corner Chair',
 'Two Slices','Sugar Cone','Highway Diner','Regent Cinema','Route Seven','Glasshouse Row',
 'Rocket Park','Sunday Market','Lobster Point','Shellfish Market','Harbour Light','North Beacon',
 'Coral Sands','Hillside Theatre','Gallery Square','College Green','Polar Arena','Big Dipper',
 'Union Terminal','Island Crossing','Star Hill','Opera Square','Kyoto Garden','Roman Fountain',
 'Marrakesh Court','Crystal Gardens','Jaipur Palace','Grand Parterre','Westminster','Sydney Harbour',
 'Liberty Island','Champ de Mars','Golden Gate','The Colosseum','Angkor Wat','Championship Bowl',
 'The Acropolis','Taj Mahal','Mount Rushmore','Tomorrow Station','The Great Wall','Petra','Corcovado',
 'Luxor','St. Peter’s Basilica'
]);
let crossing=null,walkDelay=0,complaints=0,remarkTime=0;
function traffic(){
 crossing=null;remarkTime=0;$('remark').textContent='';
 walkDelay=walkingSites.has(jobs[site].street)&&rand()<.20?4+rand()*6:0;
}
function walkBy(dt,spraying){
 if(walkDelay>0&&spraying){
  walkDelay-=dt;
  if(walkDelay<=0){
   const dir=rand()<.5?1:-1;
   crossing={x:dir===1?-70:W+70,y:590+rand()*160,dir,distance:0,visible:0,upset:0,hit:false};
   if(lot.map){
    // Only cross continuous pavement. Never cut across a roof, car or pool.
    let span=0;
    for(let row=230;row<H-50;row+=16){
     let length=0;
     for(let col=0;col<W;col++){
      length=washable[row*W+col]?length+1:0;
      if(length>span){
       span=length;crossing.y=row;crossing.left=col-length+26;crossing.right=col-25;
      }
     }
    }
    if(span<490)crossing=null;
    else crossing.x=dir===1?crossing.left:crossing.right;
   }
  }
 }
 const p=crossing;
 if(p){
  const speed=p.upset>0?0:205;
  p.x+=p.dir*speed*dt;p.distance+=speed*dt;p.upset=Math.max(0,p.upset-dt);
  // Give the player time to see the walker enter, even when zoomed in.
  const inView=bird?Math.hypot(player.x-p.x,player.y-p.y)<200:
   p.x>camera.left&&p.x<camera.left+W/camera.zoom&&
   p.y>camera.top+80/camera.zoom&&p.y-190<camera.top+H/camera.zoom;
  p.visible=inView?p.visible+dt:0;
  if(p.x<(p.left??-80)||p.x>(p.right??W+80))crossing=null;
 }
 if(remarkTime>0&&(remarkTime-=dt)<=0)$('remark').textContent='';
}
function checkSplash(x,y,X,Y,rx,ry){
 const p=crossing;
 if(!p||p.hit||p.visible<.6)return;
 // Sweep the nozzle footprint over the path of the stroke, including fast passes.
 const w=rx+21,h=ry+21,dx=(X-x)/w,dy=(Y-y)/h;
 const hit=height=>{
  const bx=(p.x-x)/w,by=(p.y-height-y)/h,t=clamp((bx*dx+by*dy)/(dx*dx+dy*dy||1));
  return sq(bx-dx*t)+sq(by-dy*t)<=1;
 };
 if(!(bird?hit(0):[15,50,85,120,155,190,225].some(hit)))return;
 p.hit=true;p.upset=1.6;remarkTime=3.3;
 const third=++complaints===3;
 let note='Splash '+complaints+' of 3';
 if(third){
  complaints=0;note=prestige?'−1 prestige':'Prestige stays at 0';
  prestige=Math.max(0,prestige-1);chosenRate=Math.min(chosenRate,rateLimit());
 }
 $('remark').textContent='“Hey! Watch where you’re spraying!”   ·   '+note;
 saveGear();
}
// The feet plant alternately while the body passes over them.
function drawWalker(p){
 const phase=p.distance/210,step=Math.sin(phase*2*PI);
 const protest=clamp(p.upset*4)*clamp((1.6-p.upset)*6);
 const sway=Math.sin(phase*4*PI)*2;
 const oval=(x,y,w,h,color)=>{
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill();
 };
 const shape=(path,color)=>{g.fillStyle=color;g.fill(new Path2D(path))};
 function cloth(x,w,dark,light){
  const fabric=g.createLinearGradient(x,0,x+w,0);
  fabric.addColorStop(0,dark);fabric.addColorStop(.36,light);fabric.addColorStop(1,dark);return fabric;
 }
 function limb(a,b,c,r,shade){
  g.lineCap='round';g.lineJoin='round';g.strokeStyle=shade;g.lineWidth=r;
  g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.stroke();
 }
 g.save();g.translate(p.x,p.y);g.scale(p.dir,1);
 if(p.left!==undefined)g.globalAlpha=clamp(Math.min(p.x-p.left,p.right-p.x)/65);
 const coat=cloth(-36,72,'#6c301e','#de7b43'),hair=cloth(-20,34,'#241b18','#624033');
 const skin=cloth(-12,33,'#994e36','#efad7b'),bag=cloth(-23,46,'#1c2425','#414849');
 g.save();g.scale(1,.28);const shadow=g.createRadialGradient(0,0,6,0,0,95);
 shadow.addColorStop(0,'#100f0c9c');shadow.addColorStop(1,'#100f0c00');oval(0,0,95,95,shadow);g.restore();
 if(bird){
  for(const side of [-1,1]){
   oval(33*step*side,side*14,19,9,'#251f1b');
   const hand=side>0?36*protest:0;
   limb([0,side*25],[-8,side*35],[-28*step*side+hand,side*(38+hand*.4)],16,coat);
   oval(-28*step*side+hand,side*(38+hand*.4),7,6,skin);
  }
  oval(-4,0,27,36,coat);oval(-11,29,26,10,bag);oval(9,0,18,17,skin);
  oval(1,0,20,19,hair);oval(-17,0,11,10,hair);g.restore();return;
 }
 const hip=-119+sway;
 for(const side of [-1,1]){
  const f=(phase+(side===1?.5:0))%1;
  const ankleX=f<.5?52-210*f:-53*Math.cos((f-.5)*2*PI);
  const ankleY=-10-(f>.5?17*Math.sin((f-.5)*2*PI):0);
  const midX=ankleX*.5,midY=(hip+ankleY)*.5;
  const length=Math.hypot(ankleX,ankleY-hip);
  const bend=Math.sqrt(Math.max(0,62*62-length*length*.25));
  const knee=[midX+bend*(ankleY-hip)/length,midY-bend*ankleX/length];
  const shade=side<0?'#202426':cloth(Math.min(ankleX,0)-12,Math.abs(ankleX)+29,'#1d252b','#4a5255');
  limb([0,hip],knee,[ankleX,ankleY-4],19,shade);
  g.save();g.translate(ankleX,ankleY);
  g.rotate(f>.5?.46*Math.sin((f-.5)*2*PI):0);
  shape('M-10 -7L8 -8Q10 0 22 1Q29 3 26 9L-10 9Z','#261d19');
  shape('M-10 6H27V10H-10Z','#100f0e');g.restore();
 }
 g.translate(-7*protest,hip);g.rotate(-.12*protest);
 const swing=step*23;
 limb([4,-70],[8-swing*.6,-31],[18-swing,4],17,'#73341d');
 oval(18-swing,6,6,10,skin);
 shape('M-13 -85L7 -86L10 -66L-8 -63Z',skin);
 shape('M-17 -72Q-7 -83 8 -76L22 -57Q22 -49 14 -38L16 -17L34 32Q-3 41 -42 31L-21 -20L-23 -52Z',coat);
 shape('M-20 -24L15 -24L16 -17L-22 -17Z','#804021');
 shape('M-15 -78L6 -80L20 -52L-6 -63Z','#f0af78');
 shape('M-15 -78Q-39 -34 -27 -9L-23 -10Q-34 -41 -10 -76Z','#27231e');
 g.save();g.translate(-22-swing*.17,1);g.rotate(step*.08);
 shape('M-23 -12L20 -14L23 16Q5 22 -23 18Z',bag);
 shape('M-23 -12L20 -14L18 -1L-21 1Z','#505657');
 shape('M-5 -5H3V2H-5Z','#c59e63');g.restore();
 // Profile, tied hair and scarf.
 g.save();g.translate(0,-99);g.rotate(-.13*protest);
 shape('M-16 0Q-15 -20 4 -19Q15 -17 15 -3L20 5L16 6Q15 18 10 18L-1 15L-14 9Z',skin);
 oval(-18,-6,10,10,hair);
 shape('M-12 13Q-26 -4 -14 -17Q5 -31 18 -12Q9 -7 1 -10L-5 6Z',hair);
 oval(-3,4,3.6,5,'#c58765');oval(-3,9,1.7,1.9,'#ffe0a1');
 shape('M7 -4L15 -3L15 1Q9 4 7 -4Z','#38281f');
 oval(14,10,3,protest>0?2:1,'#853832');g.restore();
 shape('M-14 -83Q3 -76 11 -80L14 -69L-1 -67L-18 -74Z','#244542');
 const elbow=[swing*.5+13*protest,-30-19*protest],hand=[12+swing+protest*(37-swing),2-protest*(85+7*Math.sin(12*p.upset))];
 limb([-9,-63],elbow,hand,18,cloth(-18,42,'#74331a','#db7740'));
 g.save();g.translate(...hand);g.rotate(protest*.55);
 oval(0,protest?-7:7,6,10,skin);g.restore();
 g.restore();
}
let careerName='',adSpend=0,leadsWon=[];
const bestKey='pressure-washing-tycoon.highscores.v1';
let chosenRate=25,wages=0,equipmentSpend=0,contract;
const rateLimit=()=>25+Math.floor(Math.sqrt(prestige));
function crewLimit(id,standing=prestige){
 const area=jobs[id].area;
 if(standing>=200&&area>=200)return 2;
 return standing>=50&&area>=50?1:0;
}
function quote(id,count=0){
 const helpers=Math.min(count,crewLimit(id));
 const rate=Math.min(chosenRate,rateLimit());
 const gross=jobs[id].area*rate,fee=Math.round(gross*helpers*.15);
 return {rate,crew:helpers,gross,fee,net:gross-fee,prestigeAtHire:prestige};
}
function savedPrestige(data){
 const ids=[...new Set(data.completed||[])].filter(i=>Number.isInteger(i)&&jobs[i]);
 const earned=ids.reduce((sum,i)=>sum+jobs[i].points,0);
 const prior=data.prestigeModel===2?earned:ids.length;
 return earned-clamp(prior-(data.prestige??prior),0,earned);
}
function previousPurchases(){
 // First tools cost $25 each before square-metre pricing.
 let total=0;
 for(const item in gear)for(let i=0;i<gear[item];i++)total+=i===0&&item!=='pack'?25:costs[item][i];
 return total;
}
function career(){
 return {cash,completed:[...completed],...gear,name:careerName,adSpend,leadsWon,prestige,complaints,prestigeModel:2,chosenRate,wages,equipmentSpend};
}
function applyCareer(data){
 adSpend=data.adSpend||0;leadsWon=data.leadsWon||[];
 cash=data.cash;careerName=data.name||'';
 for(const item in gear)gear[item]=Number.isInteger(data[item])?clamp(data[item],0,costs[item].length):0;
 completed.clear();
 for(const n of data.completed||[])if(Number.isInteger(n)&&jobs[n])completed.add(n);
 prestige=savedPrestige(data);complaints=data.complaints||0;
 chosenRate=clamp(data.chosenRate||25,25,rateLimit());
 wages=data.wages||0;
 equipmentSpend=data.equipmentSpend??previousPurchases();
}
try{
 const old=JSON.parse(localStorage.getItem(saveKey));
 if(old&&Number.isSafeInteger(old.cash)&&old.cash>=0)applyCareer(old);
}catch{$('storageNotice').hidden=false}
function earnings(){return cash+adSpend+wages+equipmentSpend}
const rankOrder=(a,b)=>b.prestige-a.prestige||b.earnings-a.earnings;
function personalScores(){
 try{return JSON.parse(localStorage.getItem(bestKey))||[]}catch{return []}
}
function saveGear(){
 try{
  localStorage.setItem(saveKey,JSON.stringify(career()));
  if(!prestige)return;
  const score={name:careerName||'My business',prestige,earnings:earnings()};
  const list=personalScores(),prior=list.find(row=>row.name===score.name);
  if(prior&&rankOrder(prior,score)<=0)return;
  localStorage.setItem(bestKey,JSON.stringify([...list.filter(row=>row!==prior),score].sort(rankOrder)));
 }catch{$('storageNotice').hidden=false}
}
function waterPressure(){return connected?1:reserve>0&&!filling?.80:0}
function cleaningRate(){return patterns[mode].force*20.7*(1+.5*gear.sprayer)*waterPressure()}
function eligible(i){return !jobs[i].elevated||gear.pack>0}
// A campaign runs until the next new contract is completed.
const ads=[{price:10},{price:25}];
function pendingJobs(){
 return jobs.map((_,i)=>i).filter(i=>!completed.has(i)&&(i!==99||completed.size===99));
}
function market(){
 const pending=pendingJobs();
 const pool=pending.filter(i=>jobs[i].required<=prestige);
 // A referral keeps a business recovering from complaints playable.
 return pool.length?pool:pending.slice(0,1);
}
// Repeatable price response. No reroll when the board reopens.
function demand(){
 const premium=rateLimit()-25;
 const regularRate=25+Math.floor(premium*.8),campaignRate=25+Math.floor(premium*.6);
 const pool=market(),regular=pool.slice(0,chosenRate>regularRate?1:2);
 const capacity=chosenRate>campaignRate?1:2;
 const referrals=leadsWon.slice(-capacity);
 const candidates=leadsWon.length?leadsWon:pool.slice(2).filter(eligible);
 const extras=candidates.slice(-capacity);
 const fullRate=candidates.length>1?campaignRate:pool.length>1?regularRate:rateLimit();
 return {pool,regular,referrals,extras,fullRate};
}
function leads(i){
 const {extras}=demand();
 return extras.length>i?extras.slice(-1-i):[];
}
function available(){
 const {regular,referrals}=demand();
 return [...new Set([...regular,...referrals])];
}
function advertising(){
 const {pool,regular,extras,referrals,fullRate}=demand();
 const next=pendingJobs().find(i=>!pool.includes(i));
 $('demandInfo').textContent=pool.length?
  regular.length+' regular '+(regular.length===1?'offer':'offers')+' · '+extras.length+' extra with ads'+
  (chosenRate>fullRate?'. Lower to '+money(fullRate)+' / m² for full demand.':'.') : '';
 const reserve=!gear.pack&&completed.size>=93?costs.pack[0]:0;
 const active=$('board').hidden;
 $('marketInfo').textContent=pool.length+' potential '+(pool.length===1?'client':'clients')+' at your prestige.'+
  (next===undefined?'':' Reach '+jobs[next].required+' prestige for '+jobs[next].street+'.');
 $('adStatus').textContent=leadsWon.length?'Offers from '+referrals.map(i=>jobs[i].street).join(' and ')+'.'+
  (referrals.length<leadsWon.length?' Lower your rate to restore the other offer.':''):
  !leads(0).length?'No extra clients available yet.':active?'Advertise between jobs.':
  cash<reserve+ads[0].price?'Save up for your next campaign.':'Extra offers last until you finish a new job.';
 for(const [i,ad] of ads.entries()){
  const button=$('ad'+i);
  button.hidden=!!leadsWon.length||!leads(i).length;
  button.disabled=active||cash-ad.price<reserve;
 }
}
function drawBusiness(){
 $('bizCash').textContent=money(cash);
 $('bizRep').textContent=prestige.toLocaleString('en-US');
 $('bizDone').textContent=completed.size+' / 100';
 $('bizSales').textContent=money(earnings());
 $('bizEquipment').textContent=money(equipmentSpend);
 $('bizAds').textContent=money(adSpend);
 $('bizWages').textContent=money(wages);
 const limit=rateLimit(),rate=$('bizRate');
 rate.replaceChildren();
 for(let i=25;i<=limit;i++)rate.add(new Option(money(i)+' / m²',i));
 rate.value=chosenRate;rate.disabled=limit===25;
 $('rateHint').textContent='Up to '+money(limit)+' / m².'+(limit<25+Math.floor(Math.sqrt(totalPrestige))?' Next raise at '+((limit-24)**2).toLocaleString('en-US')+' prestige.':'');
 $('crewHint').textContent=prestige<50?'One helper at 50 prestige on jobs of 50 m² or more. '+(50-prestige)+' prestige to go.':
  'One helper from 50 m². '+(prestige<200?'Second helper at 200 prestige on jobs of 200 m² or more. '+(200-prestige)+' prestige to go.':'Two helpers from 200 m².');
 $('bizClose').textContent=$('board').hidden?'Back to job':'See offers';
 $('bizNote').textContent=ready&&!finished?'Current job stays at '+money(contract.rate)+' / m²'+(contract.crew?' with '+contract.crew+(contract.crew===1?' helper':' helpers'):' solo')+'. Changes apply to your next job.':'Your rate is fixed when you take a job.';
 advertising();
}
function changeBusiness(){
 saveGear();
 if(!$('board').hidden)jobBoard();
 drawBusiness();
}
$('bizRate').onchange=()=>{chosenRate=Number($('bizRate').value);changeBusiness()};
$('bizClose').onclick=()=>closeRecords();
ads.forEach((ad,i)=>{
 $('ad'+i).onclick=()=>{
  const clients=leads(i);
  if($('board').hidden||leadsWon.length||!clients.length||cash<ad.price||$('ad'+i).disabled)return;
  cash-=ad.price;adSpend+=ad.price;leadsWon=clients;
  changeBusiness();
 };
});
function upgradeCost(item){
 const price=costs[item][gear[item]];
 if(!price||cash<price||(item==='pack'&&completed.size<70))return 0;
 // Keep the first pack affordable when only high work remains.
 if(item!=='pack'&&!gear.pack&&completed.size>=93&&cash-price<costs.pack[0])return 0;
 return price;
}
function updateShop(){
 $('storeCash').textContent=money(cash);
 $('balance').textContent=money(cash);$('rep').textContent=prestige;
 $('complaints').textContent=complaints?'Splashes · '+complaints+'/3':'';
 $('packCard').hidden=completed.size<70;
 for(const item in gear){
  const button=$(item),level=gear[item],price=costs[item][level];
  button.disabled=!upgradeCost(item);
  button.textContent=price?(level?'Upgrade · ':'Buy · ')+money(price):'Owned';
  button.classList.toggle('owned',!price);
  if(price&&cash>=price&&button.disabled)button.textContent='Jet pack first';
  button.setAttribute('aria-label',button.parentNode.querySelector('strong').textContent+' · '+button.textContent);
 }
 $('sprayerInfo').textContent=gear.sprayer?'Power ×'+(1+gear.sprayer*.5).toFixed(1)+(gear.sprayer<9?' → ×'+(1.5+gear.sprayer*.5).toFixed(1):''):'50% more cleaning power';
 if(gear.sprayer===1)$('sprayerInfo').textContent+=' + spray lock';
 $('nozzleInfo').textContent=gear.nozzle?'Three shapes · Width ×'+(1+(gear.nozzle-1)*.4).toFixed(1)+(gear.nozzle<9?' → ×'+(1+gear.nozzle*.4).toFixed(1):''):'Round, focused jet and wide fan';
 $('packInfo').textContent=['20 seconds of flight','20 → 40 seconds of flight','40 → 65 seconds of flight','65 seconds of flight'][gear.pack];
 for(const b of document.querySelectorAll('.offer')){
  const ok=eligible(Number(b.dataset.id));b.disabled=!ok;
  b.querySelector('em').textContent=ok?'Take job →':'Jet pack required';
 }
}
for(const item in gear)$(item).onclick=()=>{
 const price=upgradeCost(item);
 if(!price||($('board').hidden&&(!records.open||$('storePane').hidden)))return;
 const oldTank=tank();
 cash-=price;equipmentSpend+=price;gear[item]++;saveGear();updateShop();
 if(ready&&!finished){
  if(item==='nozzle')setNozzle(mode);
  if(item==='sprayer')scraperUI();
  if(item==='pack'){
   flight.fuel+=tank()-oldTank;
   $('flight').hidden=false;flightUI();
  }
 }
};
// For the photographic sites, trace the rows the washer can reach.
function photoOutline(id){
 const path=new Path2D(),right=[];
 for(let y=130;y<=971;y++){
  const [a,b]=footprint(id,y);
  if(b<=a)continue;
  if(!right.length)path.moveTo(a,y);else path.lineTo(a,y);
  right.push([b,y]);
 }
 for(let i=right.length-1;i>=0;i--)path.lineTo(...right[i]);
 path.closePath();return path;
}
// Count the actual mask, so an irregular walkway and a filled lot
// share the same number of highlighted pixels per square metre.
const densities=new Map();
function densityOf(id){
 if(!densities.has(id)){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const b=canvas.getContext('2d'),map=jobs[id].map;
  b.fill(map?photoPath(map):photoOutline(id),'evenodd');
  const pixels=b.getImageData(0,0,W,H).data;
  let area=0;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]>=128)area++;
  densities.set(id,Math.sqrt(area/jobs[id].area));
  canvas.width=0;
 }
 return densities.get(id);
}
function drawPreview(canvas,id,photo,scale=1){
 const b=canvas.getContext('2d'),map=jobs[id].map;
 b.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 if(scale<.9999){
  b.fillStyle='#13221f';b.fillRect(0,0,W,H);
  b.fillStyle='#cfdfcf10';
  for(let i=0;i<W;i+=48)b.fillRect(i,0,2,H);
  for(let i=0;i<H;i+=48)b.fillRect(0,i,W,2);
  b.translate(W*(1-scale)/2,H*(1-scale)/2);b.scale(scale,scale);
 }
 b.beginPath();b.rect(0,0,W,H);b.clip();
 if(map)drawSite(b,photo,map);
 else{
  const [left,top,w,h]=jobs[id].rect;
  b.drawImage(photo,...jobs[id].crop,left,top,w,h);
 }
 const path=map?photoPath(map):photoOutline(id);
 const outside=new Path2D(path);outside.rect(0,0,W,H);
 b.fillStyle='#03171555';b.fill(outside,'evenodd');
 b.lineJoin='round';b.strokeStyle='#372a1599';b.lineWidth=10/scale;b.stroke(path);
 b.strokeStyle='#ffda79';b.lineWidth=5/scale;b.stroke(path);
}
let offerDensity=0;
const prestigeAward=id=>completed.has(id)?0:jobs[id].points;
function prestigeLabel(points){
 return (points?'+'+points:'0')+' prestige '+(points===1?'point':'points');
}
function jobBoard(){
 clearInput();ready=false;paused=true;$('game').inert=true;
 const offers=$('offers');offers.replaceChildren();
 $('milestone').textContent=completed.size===100?'All 100 contracts complete. Revisit any job below.':'Choose your next client';
 const {fullRate}=demand();
 if(chosenRate>fullRate)$('milestone').append(part('span','More clients at '+money(fullRate)+' / m² or less · Change in Business'));
 $('logTitle').textContent='Contracts  ·  '+completed.size+' / 100 complete';
 $('log').open=completed.size===100;
 $('history').replaceChildren();
 jobs.forEach((job,id)=>{
  const b=document.createElement('button');
  b.textContent=(completed.has(id)?'✓ ':'')+String(id+1).padStart(2,'0')+'  '+job.street;
  if(completed.has(id))b.append(part('span',prestigeLabel(prestigeAward(id))));
  b.disabled=!completed.has(id);b.onclick=()=>takeJob(id);
  $('history').append(b);
 });
 const shown=available(),sizes=shown.map(densityOf),comparison=Math.min(...sizes);
 // Keep the bodega's metres across jobs until the camera runs out of
 // walking zoom. Then move to the next wider map scale for this group.
 offerDensity=344;
 while(comparison>0&&offerDensity>2.8*comparison)offerDensity/=2;
 offerDensity=Math.max(offerDensity,...sizes);
 if(shown.length>1)$('milestone').append(part('span','Gold areas shown at the same scale'));
 for(const id of shown){
  const job=jobs[id],bid=quote(id),offer=document.createElement('button');
  offer.className='offer';offer.dataset.id=id;
  offer.innerHTML='<figure><canvas width="768" height="512" aria-label="Wash area outlined in gold"></canvas></figure>'+
   '<div class="caption"><strong>'+job.street+'</strong><b>'+money(bid.gross)+'</b></div>'+
   '<div class="details"><span>'+job.client+'</span><span class="award">'+prestigeLabel(prestigeAward(id))+'</span></div>'+
   '<div class="bid">'+areaLabel(job)+' × '+money(bid.rate)+['',' · 1 helper available',' · 2 helpers available'][crewLimit(id)]+'</div>'+
   '<footer><span>'+locationNames[job.tier]+' · '+job.surface+'<br>'+job.soil+'</span><em></em></footer>';
  if(leadsWon.includes(id)){
   const tag=part('span',leadsWon.length===1?'Flyer referral':'Mailer referral');
   tag.className='referral';offer.querySelector('figure').append(tag);
  }
  const preview=new Image();
  preview.onload=()=>{
   if(offer.isConnected)drawPreview(offer.querySelector('canvas'),id,preview,comparison/densityOf(id));
  };
  preview.src=job.map?.image||job.art;
  offer.onclick=()=>takeJob(id);
  offers.append(offer);
 }
 updateShop();document.title='Pressure Washing Tycoon · Job board';$('board').hidden=false;$('board').scrollTop=0;
}
function takeJob(id){
 if(!eligible(id))return;
 const limit=crewLimit(id);
 if(!limit)return startJob(id);
 const job=jobs[id],options=$('crewOptions');
 $('crewSummary').textContent=job.street+' · '+areaLabel(job)+' · '+money(quote(id).gross)+' quote';
 options.replaceChildren();
 ['Work solo','Hire 1 helper','Hire 2 helpers'].slice(0,limit+1).forEach((label,count)=>{
  const bid=quote(id,count),button=document.createElement('button');
  button.append(part('span',label),part('strong',money(bid.net)+' take-home'));
  button.onclick=()=>{
   wasPaused=false;closeRecords();
   startJob(id,false,bid);
  };
  options.append(button);
 });
 openRecords('crew');
}
async function startJob(id,legacy=false,accepted=null,version=legacy?1:3){
 if(!eligible(id))return;
 ready=false;site=id;contract=accepted||quote(id);layout=version;oldLayout=legacy;paidBefore=completed.has(id);
 // Limit older saves to eligible helpers without charging for missing workers.
 const limit=crewLimit(id,contract.prestigeAtHire??prestige);
 if(contract.crew>limit){
  const fee=Math.round(contract.gross*limit*.15);
  contract={...contract,crew:limit,fee,net:contract.gross-fee};
 }
 const job=jobs[id];
 $('game').inert=false;$('board').hidden=true;$('panel').hidden=true;
 $('jobNumber').textContent=(paidBefore?'Replay ':'Job ')+String(id+1).padStart(2,'0')+'  ·  '+money(contract.net)+(contract.crew?' net':'');
 $('street').textContent=job.street;$('surface').textContent=job.surface+' · '+areaLabel(job);
 $('game').setAttribute('aria-label','Pressure Washing Tycoon · '+job.street);
 $('track').setAttribute('aria-label',job.surface+' cleaned');
 $('reset').title='Job options';$('reset').setAttribute('aria-label','Job options');
 document.title='Pressure Washing Tycoon · '+job.street;
 const map=layout>=3&&job.map;
 [yardX,yardY,yardW,yardH]=map?[0,0,W,H]:job.rect;
 Object.assign(yard.style,{left:yardX/W*100+'%',top:yardY/H*100+'%',width:yardW/W*100+'%',height:yardH/H*100+'%'});
 if(job.tap)$('line').style.transform='translate('+(job.tap[0]-1317)/W*100+'%,'+(job.tap[1]-116)/H*100+'%)';
 try{
  photo.src=map?map.image:job.art;await Promise.all([photo.decode(),lance.decode()]);
  ({lot,sitePlan}=makeScenery(yard,photo,site,oldLayout,layout>=3));
  prepare();ready=true;begin();play.focus({preventScroll:true});
 }catch(e){$('notice').textContent='Could not load the job. Reload to try again.';console.error(e)}
}
// Hardened gum is a distinct contact tool task and survives the water jet.
let gum=[],scraping=false;
function setupGum(){
 scraping=false;gum=[];
 const n=jobs[site].gum;
 for(let i=0;i<n;i++){
  if(lot.map){
   // Place gum wholly inside the actual paving, away from fixtures.
   const r=13+i%4*2;
   for(let k=0;k<12000;k++){
    const x=24+(i*257+113*k)%(W-48),y=94+(i*167+79*k)%(H-140);
    if(!washable[y*W+x]||gum.some(p=>Math.hypot(p.x-x,p.y-y)<60))continue;
    if([0,-r,r].every(d=>[-r,0,r].every(e=>washable[(y+d)*W+x+e]))){
     gum.push({x,y,r,rot:i*2.65});break;
    }
   }
   continue;
  }
  const y=Math.round(365+444*((i*.618+.08)%1));
  let x=x0[y]+(x1[y]-x0[y])*(.15+.70*((i*.37+site*.155+.13)%1));
  if(sitePlan){
   // Keep gum on a paved part of this row and clear of the edge of a bed.
   const fits=u=>[y-19,y,y+19].every(v=>washable[v*W+u]&&washable[v*W+u-19]&&washable[v*W+u+19]);
   x=Math.round(x);
   for(let gap=0;gap<W;gap++){
    if(x+gap<W-19&&fits(x+gap)){x+=gap;break}
    if(x-gap>=19&&fits(x-gap)){x-=gap;break}
   }
  }
  gum.push({x,y,r:13+i%4*2,rot:i*2.65});
 }
 scraperUI();
}
function scraperUI(){
 $('trigger').hidden=gear.sprayer<2;
 $('trigger').disabled=scraping;
 $('scrape').hidden=!jobs[site].gum;
 $('scrape').disabled=!gum.length;
 $('scrape').setAttribute('aria-pressed',String(scraping));
 $('scrapeLabel').textContent=(scraping?'Washer':'Scraper')+' · '+gum.length;
 $('useTool').textContent=scraping?'Hold to scrape':'Hold to spray';
}
function switchTool(){
 if(!ready||paused||finished||!gum.length||filling)return;
 clearInput();scraping=!scraping;scraperUI();play.focus({preventScroll:true});run();
}
$('scrape').onclick=switchTool;
function drawGum(){
 for(const p of gum){
  g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.scale(p.r,p.r*.76);
  g.beginPath();
  for(let j=0;j<21;j++){
   const a=j/21*PI*2,r=1+.12*Math.cos(7*a+p.rot)+.04*Math.sin(5*a);
   g.lineTo(Math.cos(a)*r,Math.sin(a)*r);
  }
  g.closePath();g.shadowColor='#321512';g.shadowBlur=6;g.shadowOffsetY=4;
  const v=g.createLinearGradient(-1,-1,1,1);
  v.addColorStop(0,'#ffedde');v.addColorStop(.35,'#e8a49b');v.addColorStop(.86,'#a35350');v.addColorStop(1,'#582928');
  g.fillStyle=v;g.fill();g.shadowColor='transparent';g.strokeStyle='#ffd6c683';g.lineWidth=.08;g.stroke();
  g.fillStyle='#873d3a80';
  for(let i=0;i<12;i++)g.fillRect(.71*Math.cos(i*4)*Math.sin(i),.63*Math.sin(i*4),.1,.12);
  if(inspect||scraping){g.beginPath();g.arc(0,0,1.48,0,2*PI);g.strokeStyle='#ffdc69';g.lineWidth=.15;g.stroke()}
  g.restore();
 }
}
function scrape(ax,ay,bx,by){
 const dx=bx-ax,dy=by-ay;
 for(let i=gum.length-1;i>=0;i--){
  const p=gum[i],q=clamp(((p.x-ax)*dx+(p.y-ay)*dy)/(dx*dx+dy*dy||1));
  if(Math.hypot(ax+q*dx-p.x,ay+q*dy-p.y)>p.r+28)continue;
  if(Math.hypot(p.x-player.x,p.y-player.y)>metre*fullReach)continue;
  gum.splice(i,1);
  for(let j=0;j<20;j++)drops.push({x:p.x,y:p.y,vx:rand()*170-85,vy:rand()*120-90,z:5,vz:80+rand()*185,size:1.8,mud:true,life:.26});
  if(!gum.length){clearInput();scraping=false}
  scraperUI();
 }
}
function blade(){
 g.save();g.translate(x,y);g.rotate(-.48);
 const steel=g.createLinearGradient(-43,0,43,100);
 steel.addColorStop(0,'#fdfdf5');steel.addColorStop(.25,'#7c8a8a');steel.addColorStop(.54,'#ced6cf');steel.addColorStop(1,'#31383c');
 g.fillStyle=steel;g.strokeStyle='#31393a';g.lineWidth=2;
 g.beginPath();g.moveTo(-46,0);g.lineTo(46,0);g.lineTo(17,107);g.lineTo(-17,107);g.closePath();g.fill();g.stroke();
 g.fillStyle='#fff';g.fillRect(-44,1,88,3);g.fillStyle='#202526';g.fillRect(-19,91,38,178);
 g.fillStyle='#fcb83c';g.fillRect(-20,97,40,12);g.fillRect(-20,238,40,13);
 g.fillStyle='#414844';for(let i=0;i<11;i++)g.fillRect(-18,120+i*10,36,4);
 g.restore();
}
const flight={mode:'ground',fuel:0,manual:false};
const tank=()=>[0,20,40,65][gear.pack];
const high=()=>jobs[site].elevated;
const floorY=970;
function setupFlight(){
 flight.mode='ground';flight.fuel=tank();flight.manual=false;
 if(high())player.y=floorY;
 $('flight').hidden=!gear.pack;flightUI();
}
function flightUI(){
 if(!gear.pack)return;
 const pct=Math.ceil(100*flight.fuel/tank());
 $('fuel').style.width=pct+'%';
 const label=flight.mode==='fall'?'Descending':flight.mode==='fill'?'Refuelling':flight.mode==='air'?'Land':'Jet pack';
 $('flightLabel').textContent=label+' · '+pct+'%';
 $('airTip').textContent=flight.mode==='fall'?'Gliding down safely':flight.mode==='fill'?'On the ground · Refuelling':
 flight.mode==='air'?'W / S  ·  Climb / descend':high()?'Use the jet pack to reach the top':'';
}
function fly(){
 if(!gear.pack||paused||finished||!ready)return;
 if(flight.mode==='air')flight.mode='fall';
 else if(flight.mode==='ground'){
  flight.mode='air';flight.manual=false;
 }else return;
 flightUI();play.focus({preventScroll:true});run();
}
$('flight').onclick=fly;
function advanceFlight(dt,dy){
 if(flight.mode==='ground')return false;
 if(flight.mode==='air'){
  flight.fuel=Math.max(0,flight.fuel-dt);
  if(dy)flight.manual=true;
  const travel=flight.manual?dy:-1;
  // Even the first tank must reach the top of a landmark.
  const climb=high()?Math.max(4*metre,(floorY-130)/14):4*metre;
  player.y=clamp(player.y+travel*dt*climb,lot.map?0:130,floorY);
  if(!flight.fuel||(dy>0&&player.y===floorY))flight.mode='fall';
 }else if(flight.mode==='fall'){
  player.y=Math.min(floorY,player.y+dt*Math.max(2*metre,(floorY-130)/12));
  if(player.y===floorY)flight.mode='fill';
 }else{
  flight.fuel=Math.min(tank(),flight.fuel+tank()*dt/4);
  if(flight.fuel===tank())flight.mode='ground';
 }
 flightUI();return true;
}
function sprayProgress(){
 const all=jobs[site].gum;
 if(!dirtyTiles&&!gum.length){finish();return}
 const share=all?.08:0;
 progress(Math.min(.999999,(1-share)*lifted/total+share*(all?1-gum.length/all:0)));
}
function meter(){
 const low=reserve<capacity*.22&&!connected,empty=reserve<=0&&!connected;
 $('game').classList.toggle('low',low);
 $('game').classList.toggle('empty',empty);
 $('water').style.transform='scaleX('+(connected?1:reserve/capacity)+')';
 $('level').textContent=connected?'∞':Math.ceil(reserve*100/capacity)+'%';
 $('kind').textContent=connected?'Hose':'Backpack';
 $('backpack').title=(gear.sprayer?'Power sprayer':'Compact sprayer')+' · '+(gear.nozzle?'Adjustable nozzle':'Round nozzle');
 $('rating').textContent=Math.round(100*waterPressure())+'% pressure';
 $('line').toggleAttribute('hidden',!connected||lot.map||!jobs[site].tap);
 $('tap').disabled=connected||paused||finished||filling||(!gear.hose&&reserve>=capacity);
 $('tapText').textContent=connected?'Hose connected':gear.hose?'Connect hose':filling?'Filling…':'Refill';
 $('tap').title=connected?'Hose connected':(gear.hose?'Connect hose':'Refill backpack')+' at the spigot (R)';
 $('notice').textContent=paused||finished||scraping?'':filling?'Refilling backpack…':empty?
   (gear.hose?'Backpack empty · Connect the hose':'Backpack empty · Refill at the spigot'):'';
}
function useSpigot(){
 if(!ready||finished||paused||connected||filling||(!gear.hose&&reserve>=capacity))return;
 clearInput();play.focus({preventScroll:true});
 if(gear.hose)connected=true;
 else filling=true;
 meter();run();
}
$('tap').onclick=useSpigot;
const keys=new Set();
let locked=false;
function setLock(on){
 locked=on;
 $('trigger').setAttribute('aria-pressed',String(on));
 $('lockLabel').textContent=on?'Stop spray':'Lock spray';
}
function toggleLock(){
 if(!ready||paused||finished||scraping||gear.sprayer<2||!waterPressure())return;
 setLock(!locked);if(locked)soundInit();
 play.focus({preventScroll:true});run();
}
$('trigger').onclick=toggleLock;
let pointer=null,hold=false,ready=false,paused=false,finished=false,ending=0;
let lastTime=0,anim=0,percent=-1,contact=false;
function run(){if(!anim&&ready)anim=requestAnimationFrame(loop)}
function clearInput(){
 if(locked)setLock(false);
 if(pointer!==null&&play.hasPointerCapture(pointer))play.releasePointerCapture(pointer);
 dragDX=dragDY=0;pointer=null;hold=false;keys.clear();contact=false;pressure=0;sound(false,0,0);
}
function progress(q){
 const value=Math.min(100,Math.floor(q*100));
 if(percent!==value){
  percent=value;$('pct').textContent=value+'%';$('track').setAttribute('aria-valuenow',String(value));
 }
 $('fill').style.width=clamp(q)*100+'%';
}
function begin(){
 crew=Array.from({length:contract.crew},()=>({}));
 clearInput();paused=finished=false;ending=0;lifted=0;
 connected=false;filling=false;reserve=capacity;meter();
 $('game').classList.remove('finished');$('panel').hidden=true;
 drops=[];clouds=[];wet.clearRect(0,0,W,H);waterTime=0;
 dirt.set(tileArea);dirtyTiles=0;
 for(const area of tileArea)if(area)dirtyTiles++;
 pixels.set(grime.data);layer.fill(0);ground.putImageData(frame,0,0);
 player.x=W/2;player.y=H/2;setupGum();setupFlight();traffic();inspectDirt(false);
 bird=false;$('lookText').textContent='Look down';$('look').setAttribute('aria-pressed','false');
 // Offers open at a common working scale. Overview still frames the whole job.
 camera.goal=layout===3&&available().includes(site)?clamp(offerDensity/densityOf(site),1,2.8):1;
 camera.overview=false;
 if(lot.map){
  let dist=Infinity;
  for(let i=0;i<tileArea.length;i++)if(tileArea[i]===256){
   const px=(i%tilesAcross)*16+8,py=Math.floor(i/tilesAcross)*16+8;
   const d=sq(px-W/2)+sq(py-H/2)+(tileArea[i-2]===256&&tileArea[i+2]===256&&tileArea[i-2*tilesAcross]===256&&tileArea[i+2*tilesAcross]===256?0:70000);
   if(d<dist){dist=d;player.x=px;player.y=py}
  }
 }
 drawRuler(camera.goal);
 placeCamera(player.x,player.y,camera.goal);
 x=aimX=725;y=aimY=487;progress(0);run();
}
function finish(){
 finished=true;ending=performance.now()/1000;clearInput();
 inspectDirt(false);bird=false;camera.goal=1;
 camera.endView={x:camera.x,y:camera.y,z:camera.zoom};
 if(!paidBefore)leadsWon=[];
 cash+=contract.net;wages+=contract.fee;prestige+=prestigeAward(site);completed.add(site);saveGear();meter();
 progress(1);$('game').classList.add('finished');run();
}
function dialog(done){
 const job=jobs[site];
 $('jobName').textContent=job.street;
 $('title').textContent=done?job.surface+' complete':'Restart this job?';
 $('desc').textContent='Your cleaning progress on this job will be lost.';
 $('jobCash').hidden=!done;
 $('jobCash').textContent='+'+money(contract.net)+(contract.crew?' net':'')+'   ·   '+prestigeLabel(paidBefore?0:job.points);
 if(done&&completed.size===100)$('title').textContent='100 contracts complete';
 $('leave').hidden=done||!completed.size;
 $('cancel').hidden=done;$('action').textContent=done?'Next jobs →':'Restart';
 $('panel').hidden=false;
 if(!done)$('cancel').focus({preventScroll:true});
}
function dismiss(){
 paused=false;meter();$('panel').hidden=true;play.focus({preventScroll:true});run();
}
$('reset').onclick=()=>{
 if(!ready||paused)return;
 if(finished)return;

 paused=true;clearInput();inspectDirt(false);meter();dialog(false);run();
};
$('action').onclick=()=>{
 if(finished){jobBoard();return}
 begin();play.focus({preventScroll:true});
};
$('cancel').onclick=dismiss;$('leave').onclick=jobBoard;
// The player looks down over the gun. Keep aim in screen coordinates and
// convert to driveway coordinates only for the surface, spray and water.
const player={x:W/2,y:H/2};
const camera={x:W/2,y:H/2,left:0,top:0,zoom:1,goal:1,overview:false};
const walkKeys=['KeyW','KeyA','KeyS','KeyD'];
const patterns=[
 {name:'Round',width:1,depth:1,force:1},
 {name:'Jet',width:.47,depth:.47,force:3},
 {name:'Fan',width:1.85,depth:.51,force:.68}
];
let mode=0,depth=.76,bird=false,dragX=0,dragY=0,lastPX=0,lastPY=0;
function setNozzle(n){
 mode=gear.nozzle?n%patterns.length:0;
 const shape=patterns[mode],base=.15*(1+.4*Math.max(0,gear.nozzle-1));
 fan=Math.min(.85,base*shape.width)*metre/67;depth=base*shape.depth*metre/67;
 $('pattern').hidden=!gear.nozzle;
 $('shape').textContent=shape.name+' · '+shape.force+'×';
}
function nextNozzle(){
 if(!ready||paused||finished||!gear.nozzle)return;
 setNozzle(mode+1);play.focus({preventScroll:true});run();
}
$('pattern').onclick=nextNozzle;
function lookDown(){
 if(!ready||paused||finished)return;
 clearInput();

 bird=!bird;
 $('look').setAttribute('aria-pressed',String(bird));
 $('lookText').textContent=bird?'Look ahead':'Look down';
 camera.overview=false;camera.goal=bird?Math.max(2,workingZoom()):workingZoom();
 x=aimX=W/2;y=aimY=H/2;
 placeCamera(player.x,player.y,camera.goal);
 play.focus({preventScroll:true});run();
}
$('look').onclick=lookDown;
// Undo convergence of the surface edges around the player's feet. The centre
// of this projection is also the physical point sampled by the jet.
function overhead(z){
 const start=!site?292:site<4?130:site<94?lot.surfaceTop:130;
 let k=0,shear=0;
 if(!lot.map&&site<94){
  const end=site?971:865,[a,b]=footprint(site,start),[c,d]=footprint(site,end);
  const slope=(d-c-b+a)/(end-start),dl=(c-a)/(end-start);
  const row=clamp(player.y,start,971),width=b-a+slope*(row-start);
  k=slope/width;shear=dl+slope*clamp((player.x-a-dl*(row-start))/width);
 }
 const box=$('view').getBoundingClientRect();
 const sx=box.width/W,sy=box.height/H,cx=box.width/2,cy=box.height/2;
 const u=player.x*sx,v=player.y*sy,ratio=k/sy,dx=shear*sx/sy;
 const A=z,B=cx*ratio-z*dx,C=z+cy*ratio;
 $('scene').style.transform='matrix3d('+[A,0,0,0,B,C,0,ratio,0,0,1,0,cx-A*u-B*v,cy-C*v,0,1-ratio*v].join(',')+')';
}
addEventListener('resize',()=>{if(bird)overhead(camera.zoom)});

// Scale is measured from the wash mask, excluding planting beds and buildings.
function drawRuler(z){
 const pixels=metre*z;
 const goal=215/pixels,base=10**Math.floor(Math.log10(goal));
 const metres=base*(goal/base>=5?5:goal/base>=2?2:1);
 $('ruler').style.width=(metres*pixels*100/W)+'%';
 $('ruler').textContent=Number(metres.toPrecision(3))+' m';
}
function placeCamera(cx,cy,z){
 if(z!==camera.zoom||!$('ruler').textContent)drawRuler(z);
 const halfW=W/(2*z),halfH=H/(2*z);
 camera.x=clamp(cx,yardX+halfW,yardX+yardW-halfW);camera.y=clamp(cy,yardY+halfH,yardY+yardH-halfH);
 camera.left=camera.x-halfW;camera.top=camera.y-halfH;camera.zoom=z;
 if(bird){overhead(z);return}
 $('scene').style.transform='translate('+(-100*camera.left*z/W)+'%,'+(-100*camera.top*z/H)+'%) scale('+z+')';
}
function workingZoom(){return clamp(320/metre,1.6,12)}
let dragDX=0,dragDY=0;
function walk(dt){
 const dx=keys.has('KeyD')-keys.has('KeyA'),dy=keys.has('KeyS')-keys.has('KeyW');
 const flying=advanceFlight(dt,dy);
 const stride=dt*metre*(flight.mode==='air'?4:walkingPace);
 if(!dx&&!dy&&!flying&&!dragDX&&!dragDY&&camera.goal===camera.zoom)return;
 const step=stride/Math.max(1,Math.hypot(dx,dy));
 let ax=dx*step,ay=dy*step;
 if(bird&&pointer!==null&&!dx&&!dy){
  const fraction=Math.min(1,stride/(Math.hypot(dragDX,dragDY)||1));
  ax=dragDX*fraction;ay=dragDY*fraction;
 }
 dragDX=dragDY=0;
 player.x=clamp(player.x+ax,0,W-1);
 if(!high()&&!flying)player.y=clamp(player.y+ay,lot.map?0:130,lot.map?H-1:971);
 let z=camera.goal+(camera.zoom-camera.goal)*Math.exp(-14*dt);
 if(Math.abs(z-camera.goal)<.001)z=camera.goal;
 // Full view frames the driveway. At walking zoom the ground moves
 // one for one underneath the player, including at the very edges.
 const follow=clamp((z-1)/.60);
 placeCamera(W/2+(player.x-W/2)*follow,H/2+(player.y-H/2)*follow,z);
}
const fullReach=.5,sprayReach=1.5,walkingPace=1.65;
function pressureAt(metres){
 return clamp((sprayReach-metres)/(sprayReach-fullReach));
}
function fullView(){
 if(!ready||paused||finished)return;
 if(bird)lookDown();
 camera.goal=1;camera.overview=true;
 play.focus({preventScroll:true});run();
}
$('wide').onclick=fullView;
$('stage').addEventListener('wheel',e=>{
 if(!ready||paused||finished||e.metaKey)return;
 e.preventDefault();
 // Trackpads and Magic Mouse report small pixel increments. Other wheels
 // may send lines or whole pages instead. Accumulate all steps before easing.
 const unit=e.deltaMode===1?18:e.deltaMode===2?240:1;
 const delta=clamp(e.deltaY*unit,-240,240);
 if(!delta)return;
 camera.goal=clamp(camera.goal*Math.exp(-delta*.0025),bird?1.55:1,Math.max(2.8,workingZoom()*1.5));
 camera.overview=camera.goal===1;
 run();
},{passive:false});
function aim(e){
 const r=$('view').getBoundingClientRect();
 if(bird){
  if(pointer!==null){
   dragDX+=(e.clientX-dragX)*W/r.width/camera.zoom;
   dragDY+=(e.clientY-dragY)*H/r.height/camera.zoom;
  }
  dragX=e.clientX;dragY=e.clientY;run();return;
 }
 aimX=clamp((e.clientX-r.left)*W/r.width,0,W-1);
 aimY=clamp((e.clientY-r.top)*H/r.height,0,H-1);run();
}
play.onpointermove=e=>{
 if(!paused&&!finished&&(pointer===null?e.pointerType!=='touch':pointer===e.pointerId))aim(e);
};
play.onpointerdown=e=>{
 if(!ready||paused||finished||pointer!==null||e.button!==0||(!scraping&&!waterPressure()))return;
 e.preventDefault();aim(e);play.focus({preventScroll:true});
 pointer=e.pointerId;play.setPointerCapture(pointer);soundInit();
 if(!contact){x=aimX;y=aimY}
 run();
};
function release(e){
 if(pointer!==e.pointerId)return;
 pointer=null;
 if(!hold&&!locked)sound(false,0,0);
 run();
}
play.onpointerup=play.onpointercancel=play.onlostpointercapture=release;
play.oncontextmenu=e=>e.preventDefault();
addEventListener('keydown',e=>{
 if(records.open)return;
 if(e.code==='Escape'&&paused){dismiss();return}
 if(!ready||paused||finished||e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='BUTTON')return;
 if(e.code==='KeyL'){if(!e.repeat)toggleLock();return}
 if(e.code==='KeyV'||e.code==='KeyN'){
  e.preventDefault();if(!e.repeat){if(e.code==='KeyV')lookDown();else nextNozzle()}return;
 }
 if(e.code==='KeyE'||e.code==='KeyF'){
  if(!e.repeat){if(e.code==='KeyE')switchTool();else fly()}return;
 }
 if(e.code==='KeyH'){e.preventDefault();if(!e.repeat)inspectDirt(true);return}
 if(e.code==='Digit0'||e.code==='Numpad0'){e.preventDefault();fullView();return}
 if(e.code==='KeyR'){if(!e.repeat)useSpigot();return}
 if(walkKeys.includes(e.code)){
  e.preventDefault();
  if(!e.repeat&&camera.goal===1)camera.goal=workingZoom();
  camera.overview=false;
  keys.add(e.code);run();return;
 }
 if(e.code==='Space'){
  e.preventDefault();if(e.repeat||(!scraping&&!waterPressure()))return;hold=true;soundInit();run();
 }else if(e.code.startsWith('Arrow')){e.preventDefault();keys.add(e.code);run()}
});
addEventListener('keyup',e=>{
 if(e.code==='KeyH')inspectDirt(false);
 if(e.code==='Space'){hold=false;if(pointer===null&&!locked)sound(false,0,0)}
 keys.delete(e.code);run();
});
addEventListener('blur',()=>{clearInput();inspectDirt(false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();inspectDirt(false)}run()});
function loop(ms){
 anim=0;if(!ready)return;
 const now=ms/1000,dt=clamp(now-lastTime,1/300,1/20);lastTime=now;
 if(filling&&!paused){
  reserve=Math.min(capacity,reserve+dt*capacity/1.65);
  if(reserve>=capacity)filling=false;
  meter();
 }
 const requested=(pointer!==null||hold||locked)&&!paused&&!finished&&(scraping||waterPressure()>0);
 const originX=player.x,originY=player.y;
 const u=bird?lastPX:camera.left+x/camera.zoom,v=bird?lastPY:camera.top+y/camera.zoom;
 if(!paused&&!finished)walk(dt);
 if(keys.size&&!bird){
  const dx=keys.has('ArrowRight')-keys.has('ArrowLeft'),dy=keys.has('ArrowDown')-keys.has('ArrowUp');
  let step=dt*(requested?495:790)/Math.max(1,Math.hypot(dx,dy));
  aimX=clamp(aimX+dx*step,0,W-1);aimY=clamp(aimY+dy*step,0,H-1);
 }
 const follow=1-Math.exp(-(requested?51:65)*dt);
 x+=(aimX-x)*follow;y+=(aimY-y)*follow;
 if(Math.abs(x-aimX)<.08)x=aimX;if(Math.abs(y-aimY)<.08)y=aimY;
 const px=bird?player.x:camera.left+x/camera.zoom,py=bird?player.y:camera.top+y/camera.zoom;
 const distance=Math.hypot(px-player.x,py-player.y)/metre;
 const down=requested&&(scraping?distance<=fullReach:distance<sprayReach);
 if(!paused&&!finished)walkBy(dt,down&&!scraping);
 const message=!requested||distance<=fullReach?'':(down?'Partial wash':'Out of reach')+' · '+(high()?'Hover closer · V to face the surface':'W A S D to walk · V to wash underfoot');
 if($('rangeNote').textContent!==message)$('rangeNote').textContent=message;
 lastPX=px;lastPY=py;
 g.clearRect(0,0,W,H);evaporate(now);
 if(down){
  camera.overview=false;
  if(scraping){
   scrape(contact?u:px,contact?v:py,px,py);sprayProgress();
  }else{
  pressure=clamp(pressure+dt*16);
  const before=lifted,speed=Math.hypot(px-u,py-v)/dt;
  const slice=Math.min(connected?dt:reserve,contact?dt:Math.min(.017,dt));
  strip(contact?u:px,contact?v:py,px,py,slice,false,originX,originY);
  soak(contact?u:px,contact?v:py,px,py,slice,now);
  const fresh=clamp((lifted-before)/(slice*38000));
  emit(px,py,slice,fresh);sound(true,fresh,Math.min(speed,2000));
  if(crew.length)helpWash(slice);

  if(!connected){
   reserve=Math.max(0,reserve-slice);meter();
   if(!reserve)clearInput();
  }
  sprayProgress();
  }
 }else{pressure=0;if(contact)sound(false,0,0)}
 contact=down&&!finished&&(pointer!==null||hold||locked)&&(scraping||waterPressure()>0);
 g=marks;g.clearRect(0,0,W,H);
 if(contact&&!scraping&&crew.length)drawHelpers();
 if(crossing&&!finished)drawWalker(crossing);
 splash(dt);
 if(inspect&&!finished)showDirt();
 if(!finished&&gum.length)drawGum();
 g=screenInk;
 if(!finished){
  if(scraping){if(!inspect||contact)blade()}
  else tool(pressureAt(distance),contact);
 }
 else if(ending){
  const t=clamp((now-ending)/.67);
  const e=t*t*(3-2*t),view=camera.endView;
  placeCamera(view.x+(W/2-view.x)*e,view.y+(H/2-view.y)*e,view.z+(1-view.z)*e);
  if(t>=1){ending=0;dialog(true)}
 }
 if(((flight.mode!=='ground'||crossing||remarkTime>0)&&!paused&&!finished)||(camera.zoom!==camera.goal&&!paused&&!finished)||(filling&&!paused)||contact||keys.size||aimX!==x||aimY!==y||waterTime||drops.length||clouds.length||ending)run();
}
// Store the full washing layer separately so browsing saves only reads small summaries.
let database;
async function saveDatabase(){
 if(database)return database;
 database=await new Promise((resolve,reject)=>{
  const open=indexedDB.open('pressure-washing-tycoon.saves',1);
  open.onupgradeneeded=()=>{
   open.result.createObjectStore('games',{keyPath:'name'});
   open.result.createObjectStore('surfaces');
  };
  open.onsuccess=()=>resolve(open.result);
  open.onerror=()=>reject(open.error);
 });
 return database;
}
function waitFor(request){
 return new Promise((resolve,reject)=>{
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
 });
}
function snapshot(name){
 const job=ready&&!finished?{site,contract,layout,percent,connected,reserve,filling,mode,scraping,gum,
   flight,player,bird,camera,lifted,dirtyTiles,dirt,crossing,walkDelay}:null;
 return {...career(),name,job,when:Date.now()};
}
function restoreSurface(data,coat){
 crossing=data.crossing||null;walkDelay=data.walkDelay||0;
 layer.set(coat);dirt.set(data.dirt);lifted=data.lifted;dirtyTiles=data.dirtyTiles;
 const c=clean.data,d=grime.data;
 for(let y=0;y<H;y++)for(let x=x0[y];x<x1[y];x++){
  const i=y*W+x,p=i*4,m=blend(layer[i]);
  if(!washable[i])continue;
  for(let k=p;k<p+3;k++)pixels[k]=d[k]+(c[k]-d[k])*m;
 }
 ground.putImageData(frame,0,0);
 reserve=data.reserve;connected=data.connected;filling=data.filling;
 gum=data.gum;scraping=data.scraping;setNozzle(data.mode);
 Object.assign(player,data.player);Object.assign(flight,data.flight);
 if(data.bird)lookDown();
 Object.assign(camera,data.camera);drawRuler(camera.zoom);placeCamera(camera.x,camera.y,camera.zoom);
 flightUI();scraperUI();meter();sprayProgress();run();
}
const records=$('records');
let wasPaused=false;
function openRecords(scores){
 if(!records.open){
  wasPaused=paused;paused=true;clearInput();inspectDirt(false);
  records.showModal();
 }
 const business=scores==='business',hiring=scores==='crew',shopping=scores==='store';
 $('storePane').hidden=!shopping;
 $('crewPane').hidden=!hiring;
 records.classList.toggle('business',business);
 $('savePane').hidden=!!scores;$('scorePane').hidden=scores!==true;$('businessPane').hidden=!business;
 if(shopping){
  $('recordTitle').textContent='Equipment store';
  $('storeShelf').append($('tools'));
  $('storeClose').textContent=$('board').hidden?'Back to job':'Back to job board';
  updateShop();records.scrollTop=0;return;
 }
 if(hiring){$('recordTitle').textContent='Choose your crew';records.scrollTop=0;return}
 if(business){
  $('recordTitle').textContent=careerName||'My business';
  drawBusiness();records.scrollTop=0;return;
 }
 $('recordTitle').textContent=scores?'High scores':'Saved games';
 if(scores){
  $('submitMessage').textContent='';
  $('currentScore').textContent=prestige+' prestige · '+money(earnings())+' earned';
  $('submitForm').hidden=$('shareNote').hidden=prestige===0;
  if(!prestige)$('currentScore').textContent='Earn at least one prestige point to submit a score.';
  showScores(true);
 }else{
  $('saveMessage').textContent='';$('saveName').value=careerName;
  $('saveName').focus();$('saveName').select();listSaves();
 }
}
function closeRecords(){
 records.close();
 if(location.hash==='#scores')history.replaceState(null,'',location.pathname+location.search);
}
records.onclose=()=>{
 if($('storeShelf').contains($('tools')))$('log').before($('tools'));
 paused=wasPaused;
 if(ready&&!paused&&!finished){meter();play.focus({preventScroll:true});run()}
};
$('storeClose').onclick=$('closeRecords').onclick=closeRecords;
records.oncancel=e=>{e.preventDefault();closeRecords()};
document.querySelectorAll('[data-records]').forEach(b=>b.onclick=()=>openRecords(({scores:true,saves:false})[b.dataset.records]??b.dataset.records));
function part(tag,value){
 const element=document.createElement(tag);element.textContent=value;return element;
}
async function listSaves(){
 const list=$('savedList');list.replaceChildren();
 try{
  const db=await saveDatabase();
  const saves=await waitFor(db.transaction('games').objectStore('games').getAll());
  list.replaceChildren();
  if(!saves.length)list.append(part('p','No named games yet.'));
  for(const save of saves.sort((a,b)=>b.when-a.when)){
   const row=part('div',''),info=part('div',''),load=part('button','Load');
   row.className='saveRow';
   const progress=save.job?jobs[save.job.site].street+' · '+save.job.percent+'%':'Job board';
   info.append(part('b',save.name),part('span',progress+' · '+money(save.cash)+' · '+savedPrestige(save)+' prestige'));
   load.onclick=()=>loadGame(save.name);row.append(info,load);list.append(row);
  }
 }catch{$('saveMessage').textContent='Saved games are unavailable. Check browser storage permissions.'}
}
$('saveForm').onsubmit=async event=>{
 event.preventDefault();
 const name=$('saveName').value.trim(),message=$('saveMessage');
 if(!name){message.textContent='Enter a game name.';return}
 const button=$('saveForm').querySelector('button');
 button.disabled=true;
 try{
  const db=await saveDatabase();
  const prior=await waitFor(db.transaction('games').objectStore('games').getKey(name));
  if(!records.open||prior!==undefined&&!confirm('Replace the saved game “'+name+'”?'))return;
  const save=snapshot(name);
  const tx=db.transaction(['games','surfaces'],'readwrite');
  tx.objectStore('games').put(save);
  if(save.job)tx.objectStore('surfaces').put(layer,name);
  else tx.objectStore('surfaces').delete(name);
  await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=reject});
  careerName=name;saveGear();
  message.textContent='Saved “'+name+'” in this browser.';await listSaves();
 }catch{message.textContent='Could not save. Check available browser storage.'}
 finally{button.disabled=false}
};
async function loadGame(name){
 if(!confirm('Load “'+name+'”? Unsaved progress will be lost.'))return;
 try{
  const db=await saveDatabase(),tx=db.transaction(['games','surfaces']);
  const [save,coat]=await Promise.all([waitFor(tx.objectStore('games').get(name)),waitFor(tx.objectStore('surfaces').get(name))]);
  if(!records.open)return;
  if(!save||save.job&&coat?.length!==N)throw Error('Incomplete save');
  applyCareer(save);
  if(save.job){
   await startJob(save.job.site,!save.job.layout||save.job.layout===1,save.job.contract,save.job.layout||1);
   if(!ready)throw Error('Job unavailable');
   restoreSurface(save.job,coat);
  }else jobBoard();
  wasPaused=paused;saveGear();closeRecords();
 }catch{$('saveMessage').textContent='Could not load this game. Try again.'}
}
$('fresh').onclick=async()=>{
 if(!confirm('Start a new business? Named saves stay here. Unsaved progress will be lost.'))return;
 applyCareer({cash:0});saveGear();wasPaused=false;closeRecords();await startJob(0);
};
let scoreView=0;
function renderScores(rows,isPublic){
 const list=$('scoresList');list.replaceChildren();
 for(const [i,score] of rows.entries()){
  const row=part('div','');row.className='rank';
  row.append(part('i',i+1),part('b',score.name),part('span',score.prestige+' prestige'),part('strong',money(score.earnings)));
  list.append(row);
 }
 if(!rows.length)list.append(part('p',isPublic?'No public scores yet.':'Finish a job to set your first score.'));
}
async function showScores(isPublic){
 const view=++scoreView;
 $('publicTab').setAttribute('aria-pressed',String(isPublic));
 $('personalTab').setAttribute('aria-pressed',String(!isPublic));
 $('contribute').hidden=!isPublic;
 if(!isPublic){renderScores(personalScores().sort(rankOrder),false);return}
 const list=$('scoresList');
 list.replaceChildren(part('p','Loading scores…'));
 try{
  const board=await scoreRequest();
  if(view===scoreView)renderScores(board.scores,true);
 }catch{
  if(view!==scoreView)return;
  const retry=part('button','Retry');retry.onclick=()=>showScores(true);
  list.replaceChildren(part('p','Couldn’t load public scores.'),retry);
 }
}
$('publicTab').onclick=()=>showScores(true);
$('personalTab').onclick=()=>showScores(false);
$('submitForm').onsubmit=async event=>{
 event.preventDefault();
 const name=$('publicName').value.trim().normalize('NFC');
 const message=$('submitMessage'),button=$('submitScore');
 if(button.disabled||!prestige)return;
 if(!name||name.length>24||/[\p{Cc}\p{Cf}<>]/u.test(name)){
  message.textContent='Use a nickname of up to 24 characters without angle brackets.';return
 }
 const entry={name,prestige,earnings:earnings()};
 button.disabled=true;message.textContent='Submitting…';
 try{
  const board=await scoreRequest(entry);
  const rank=board.scores.findIndex(s=>s.name.toLowerCase()===name.toLowerCase())+1;
  if(!$('contribute').hidden){++scoreView;renderScores(board.scores,true)}
  message.textContent=!rank?'Score submitted. Outside the top 100.':
   board.improved?'Score posted. Rank #'+rank+'.':'This nickname already has an equal or higher score.';
 }catch{message.textContent='Couldn’t confirm submission. You can try again.'}
 finally{button.disabled=false}
};
addEventListener('hashchange',()=>{if(location.hash==='#scores')openRecords(true)});

if(completed.size){saveGear();jobBoard()}else startJob(0);
if(location.hash==='#scores')openRecords(true);
