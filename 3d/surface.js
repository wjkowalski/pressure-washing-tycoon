import * as T from './three.module.min.js';

// The byte stored at each pixel identifies the visible mark, even on mixed jobs.
// Keep the cleaner codes stable. Older saved foam always means Eco Detergent.
export const cleaners={
 detergent:{code:0,name:'Eco Detergent',stock:'foamLeft',color:'#ff71ae'},
 degreaser:{code:1,name:'Degreaser',stock:'greaseLeft',color:'#ffa338'},
 mossRemover:{code:2,name:'Moss Remover',stock:'mossLeft',color:'#61e980'},
 scaleRemover:{code:3,name:'Scale Remover',stock:'scaleLeft',color:'#61b4ff'}
};
export const foamColors=[];
for(const {code,color} of Object.values(cleaners))foamColors[code]=new T.Color(color);
const soils=[
 // Mark, relative time with water, best foam (or water for loose dirt).
 ['Grime',1,'detergent'],['Grit',.85],['Dust',.7],['Muddy prints',2,'detergent'],
 ['Mud',3,'detergent'],['Clay',4,'detergent'],['Food',3.5,'detergent'],['Fruit',4,'detergent'],
 ['Rubber',9,'degreaser'],['Oil',12,'degreaser'],['Grease',11,'degreaser'],['Soot',6,'degreaser'],
 ['Moss',6,'mossRemover'],['Algae',5,'mossRemover'],
 ['Salt',3,'scaleRemover'],['Scale',8,'scaleRemover'],['Rust',10,'scaleRemover']
].map(([name,effort,best])=>({name,effort,cleaner:best,code:cleaners[best]?.code,hint:cleaners[best]?.name||'Water',color:cleaners[best]?.color||'#8cddff'}));
export const stainHint=mark=>soils[mark];
export function rinseRate(mark,treated,product=0){
 const {effort,code}=soils[mark];
 if(!treated)return 1/effort;
 if(product===code)return 2;
 // Eco foam still helps with every stain. A mismatched specialist helps less.
 return product===0?1.6/Math.sqrt(effort):1.15/effort;
}
// A light pass wets the surface. More foam builds a dense coat. Water
// strips it back to 1, the invisible trace that keeps the stain softened.
export function foamAt(x,y,falloff,old,energy){
 if(!energy)return old;
 if(!falloff)return old?Math.max(1,old-Math.ceil(energy*355)):0;
 let h=Math.imul(x,374761393)+Math.imul(y,668265263);
 h=Math.imul(h^(h>>>13),1274126177);
 const grain=(h>>>24)/255;
 const full=(188+67*grain)*Math.min(1,falloff*(3+grain*5));
 return Math.max(old,Math.round(Math.min(full,Math.max(old,full*.36)+energy*52)));
}

// Work coordinates run along the actual face. The washer and the drawing on
// the inspection map therefore share the same metre scale, even on a cylinder.
export function pose(site,x,z,lift=0){
 const [left,right,,end]=site.bounds,h=end-z;
 if(!site.elevated)return [x,lift,z];
 if(site.id===98){
  const r=(right-left)/(Math.PI*2),a=x/r;
  return [(r+lift)*Math.sin(a),h,(r+lift)*Math.cos(a)];
 }
 const slope=site.id===100?.906:site.id===96?1.34:Math.PI/2;
 return [x,h*Math.sin(slope)+lift*Math.cos(slope),end-h*Math.cos(slope)+lift*Math.sin(slope)];
}
function clip(points,axis,k,s){
 const result=[];
 for(let j=0;j<points.length;j++){
  const p=points[j],q=points[(j+1)%points.length];
  const a=s*(p[axis]-k)>=0,b=s*(q[axis]-k)>=0;
  if(a)result.push(p);
  if(a!==b){
   const t=(k-p[axis])/(q[axis]-p[axis]);
   result.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
  }
 }
 return result;
}
const colors={wood:'#a76937',brick:'#aa623f',tile:'#b6c7c9',stone:'#dbcaaa',metal:'#88a4ac',concrete:'#c8c4ba',
 pool:'#75bdc3',court:'#b76337',tennis:'#308283',road:'#54585b',mosaic:'#4d9fa0',steps:'#c9baa1',helipad:'#62737c',
 runway:'#72767c',dam:'#b1b1ae',ship:'#9b4942',booster:'#eaede6',basilica:'#eadbc2',pyramid:'#d5aa62'};
// The repeating six-metre brick texture fits 17 bricks across and 34 rows.
export const brickSize=[6/17,6/34];
function tiles(job,canvas,slice){
 const ctx=canvas(768),mat=job.material;
 ctx.fillStyle=colors[mat]||'#ccc5b5';ctx.fillRect(0,0,768,768);
 const sizes={wood:[6,.19],brick:brickSize,tile:[.45,.45],stone:[.84,.56],metal:[1.48,.97],pool:[.15,.15],
  mosaic:[.22,.22],steps:[1.12,.78],dam:[3,2],booster:[3,3],ship:[3,1.5],pyramid:[1.5,.75],basilica:[1.2,.74]};
 if(!['road','court','tennis','helipad','runway'].includes(mat)){
  const [w,h]=sizes[mat]||[2,2],rows=2*Math.max(1,Math.round(3/h)),dy=768/rows,dx=768/Math.round(6/w);
  for(let i=0;i<rows;i++)for(let x=i%2&&['brick','pyramid','stone'].includes(mat)?-dx/2:0;x<768;x+=dx){
   const y=i*dy;
   ctx.fillStyle=(i+Math.round(x/dx))%2?'#21202512':'#fff5c215';ctx.fillRect(x,y,dx,dy);
   ctx.strokeStyle='#32271888';ctx.lineWidth=1.32;ctx.strokeRect(x,y,dx,dy);
   ctx.strokeStyle='#fff8d75e';ctx.lineWidth=.95;ctx.strokeRect(x+1.2,y+1.2,dx-2.4,dy-2.4);
   if(mat==='mosaic'){ctx.fillStyle='#deb75a';ctx.beginPath();ctx.moveTo(x+dx/2,y);ctx.lineTo(x+dx,y+dy/2);ctx.lineTo(x+dx/2,y+dy);ctx.lineTo(x,y+dy/2);ctx.fill()}
   if(['metal','wood','ship','booster'].includes(mat)){
    ctx.fillStyle='#36322c';ctx.beginPath();ctx.arc(x+4,y+4,1.8,0,Math.PI*2);ctx.fill();
   }
  }
 }
 ctx.globalCompositeOperation='overlay';ctx.globalAlpha=.54;
 ctx.drawImage(slice(mat==='road'||mat==='runway'?4:3).canvas,0,0,768,768);
 const map=new T.CanvasTexture(ctx.canvas);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/6,1/6);map.anisotropy=4;
 return map;
}
// Both ground renderers print these marks at the same physical scale.
// A separate random sequence keeps the layout fixed when resuming a job.
export function drawDirt(job,output,ppm){
 const {id,dirt}=job,type=job.stain;
 const w=output.canvas.width,h=output.canvas.height,scale=ppm/128,W=w/scale,H=h/scale;
 const layer=document.createElement('canvas');layer.width=w;layer.height=h;
 const ctx=layer.getContext('2d',{willReadFrequently:true});
 const deposits=new Uint8Array(w*h);
 let mark=0,primary;
 // Composite in drawing order. A faint edge does not replace the stain below it.
 function finishLayer(){
  if(!mark)return;
  const pixels=ctx.getImageData(0,0,w,h).data;
  for(let i=0;i<deposits.length;i++)if(pixels[i*4+3]>=56)deposits[i]=mark;
  output.drawImage(layer,0,0);
  ctx.clearRect(0,0,W,H);ctx.globalAlpha=1;
 }
 function begin(name){
  finishLayer();
  mark=soils.findIndex(s=>s.name===name);
  // Away from a specific mark, suggest a cleaner for the toughest layer.
  if(!primary||soils[mark].effort>primary.effort)primary=soils[mark];
 }
 let seed=id*1021;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const dot=(x,y,a,b=a,angle=0)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,angle,0,Math.PI*2);ctx.fill()};
 function scatter(density,paint){
  for(let i=0;i<density*W*H/(128*128);i++){
   const x=W*rnd(),y=H*rnd();
   ctx.save();ctx.translate(x,y);paint(i,y);ctx.restore();
  }
 }
 function splash(color,scale=1){
  ctx.rotate(rnd()*6.28);ctx.fillStyle=color;
  const size=scale*(.5+rnd());
  ctx.scale(size,size);
  ctx.globalAlpha=.65;dot(0,0,19,11);
  for(let i=0;i<68;i++){
   const a=rnd()*6.28,r=rnd()**2*47,b=(1-r/58)*(1+rnd()*6);
   ctx.globalAlpha=.33+.56*rnd();dot(Math.cos(a)*r,Math.sin(a)*r*.7,b,b*.78,a);
  }
 }
 ctx.save();ctx.scale(scale,scale);
 if(type==='rubber'||/tyre|rubber/i.test(dirt)){
  begin('Rubber');
  ctx.fillStyle='#201e1b';
  if([16,18,39,40].includes(id)){
   scatter(2,()=>{
    ctx.rotate(rnd()*6.28);ctx.globalAlpha=.65;
    ctx.lineWidth=3+rnd()*3;ctx.strokeStyle='#292322';
    ctx.beginPath();ctx.arc(0,0,13+rnd()*18,.4,1.2+rnd());ctx.stroke();
   });
  }else{
   for(let y=0;y<H;y+=12)for(const side of [-1,1]){
    const x=W/2+side*112+(id===3?1:65)*Math.sin(y*.008);
    ctx.globalAlpha=.46+.3*rnd();
    ctx.fillRect(x-13,y,26,9);ctx.fillRect(x-9,y,5,12);ctx.fillRect(x+4,y,5,12);
   }
  }
 }
 if(type==='oil'||/oil|grease/i.test(dirt)){
  begin(/grease/i.test(dirt)?'Grease':'Oil');
  if(id===8){
   for(let y=5;y<H;y+=7+rnd()*18){
    ctx.globalAlpha=.5+rnd()*.47;
    dot(W*.5+161*Math.sin(y*Math.PI/832)+rnd()*28-14,y,1+rnd()*3,2+rnd()*8);
   }
  }else scatter(.64,()=>splash(/transmission/i.test(dirt)?'#531e20':'#18151a',1.18));
 }
 if(id===1||id===3||id===5||id===13){
  begin('Grit');
  scatter(82,i=>{
   ctx.rotate(rnd()*6.28);ctx.fillStyle=i%5?'#382d22':'#b59975';
   ctx.globalAlpha=.4+rnd()*.45;ctx.fillRect(0,0,1+rnd()*3,1+rnd()*1.5);
  });
 }
 if(id===11){
  begin('Muddy prints');
  for(let j=0;j<58;j++){
   const u=17+j%25*30;
   ctx.save();ctx.translate(u,118+Math.floor(j/25)*285+57*Math.sin(u*.011)+(j%2?-9:9));ctx.rotate(Math.PI/2+.54*Math.cos(u*.011));
   ctx.fillStyle='#502914';dot(0,1,5.6,4.2);
   for(const side of [-1,1]){dot(side*6,-3,2,2.7);dot(side*2.45,-6.7,2.1,2.74)}
   ctx.restore();
  }
 }else if(id===10||type==='gum'||/foot traffic/i.test(dirt)){
  begin('Muddy prints');
  for(let y=8;y<H;y+=43){
   ctx.save();ctx.translate(W*.46+68*Math.sin(y*.008)+(y%2?13:-13),y);
   ctx.rotate(.55*Math.cos(y*.008));ctx.fillStyle='#271c15';ctx.globalAlpha=.74;
   dot(0,0,6.2,10);dot(0,17,5,5.5);ctx.restore();
  }
 }else if(type==='mud'){
  begin(/clay/i.test(dirt)?'Clay':'Mud');
  scatter(.9,()=>splash(/clay/i.test(dirt)?'#b65225':'#653817',1.45));
 }
 if(id===2||type==='moss'||type==='algae'){
  begin(type==='algae'?'Algae':'Moss');
  scatter(id===2?9:1.45,(_,y)=>{
   // Moss follows the staggered stone joints at Cedar Lane.
   if(id===2)ctx.translate(0,Math.round(y/38.4)*38.4-y);
   else ctx.rotate(type==='algae'?1.45+rnd()*.3:rnd()*6.28);
   for(let j=0;j<86;j++){
    ctx.fillStyle=['#304219','#648338','#a8af47','#2b5925'][j%4];
    ctx.globalAlpha=.26+rnd()*.6;
    dot((rnd()-.5)*63,(rnd()-.5)*(id===2?13:23),rnd()*4+.3,rnd()*3+.4);
   }
  });
 }
 if(id===9||type==='berry'||type==='food'||/cola|soda|fruit/i.test(dirt)){
  begin(type==='berry'?'Fruit':'Food');
  const dye=id===9||type==='food'?'#b83412':type==='berry'?'#7c2148':'#532616';
  scatter(1,()=>splash(dye,.85));
 }
 if(type==='salt'||(type==='chalk'&&!/dust/i.test(dirt))||/salt/i.test(dirt)){
  begin(type==='chalk'?'Scale':'Salt');
  scatter(1,()=>{
   ctx.scale(1,.5+rnd()*.6);ctx.rotate(rnd()*6.28);ctx.strokeStyle='#f4eed5';
   const rad=11+rnd()*27;
   for(let i=0;i<4;i++){
    ctx.globalAlpha=.21+rnd()*.4;ctx.lineWidth=1+rnd()*2;ctx.beginPath();
    ctx.arc(0,0,rad+i*2,rnd()*2,3+rnd()*3);ctx.stroke();
   }
   ctx.globalAlpha=.26;ctx.fillStyle='#fff5d8';dot(0,0,rad);
  });
 }
 if(type==='soot'||/rust/i.test(dirt)){
  begin(/rust/i.test(dirt)?'Rust':'Soot');
  scatter(1.6,()=>{
   ctx.rotate(/rust/i.test(dirt)||job.elevated?1.54:.35);
   ctx.fillStyle=/rust/i.test(dirt)?'#a64514':'#191820';
   for(let j=0;j<32;j++){
    ctx.globalAlpha=rnd()*.22;dot(rnd()*55,rnd()*26,10+rnd()*63,1+rnd()*4);
   }
  });
 }
 if(id===6||type==='sand'||/pollen|dust/i.test(dirt)){
  begin('Dust');
  scatter(2,()=>{
   ctx.rotate(id===6?rnd()*6.28:-.38);
   ctx.fillStyle=id===6?'#eef6ff':/pollen/i.test(dirt)?'#f1c342':/red/i.test(dirt)?'#c06a35':'#f3d59e';
   ctx.globalAlpha=.2;dot(0,0,44,11);
   for(let i=0;i<170;i++){
    ctx.globalAlpha=.32+rnd()*.59;
    dot((rnd()-.5)*112,(rnd()-.5)*rnd()*46,.4+1.7*rnd());
   }
  });
 }
 finishLayer();ctx.restore();
 return {deposits,primary:primary||soils[0]};
}
function lines(job,canvas){
 const ctx=canvas(1024),n=job.id;
 ctx.scale(10.24,10.24);ctx.lineCap='round';
 function line(x,y,X,Y,w=.6,c='#fff2cd'){
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();
 }
 function rect(x,y,w,h,c='#ede8d2'){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function circle(x,y,w,h,c='#ffefd3',stroke=.63){
  ctx.strokeStyle=c;ctx.lineWidth=stroke;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.stroke();
 }
 if(n===13)for(let k=0;k<10;k++)for(let x of [12.5,75])rect(x,16+k*7,12,3.2);
 if([14,22,47,50,73].includes(n)){
  for(let z of [5,68])for(let x=5;x<99;x+=12.8)line(x,z,x,z+27);
  line(0,49,100,49,.63,'#ffc336');
 }
 if([16,27,43,48,49,52,57,60,74,81,89,95].includes(n)){
  for(const x of [5,95])line(x,0,x,100,.94,'#ffbb42');
  if(n===16){for(let x=0;x<101;x+=25)rect(x-1,0,2,100,'#483427');for(let y of [15,77])line(0,y,100,y,.56,'#302f30')}
  if(n===74||n===95)for(let y=0;y<100;y+=7)rect(49.25,y,1.5,3.6);
  if(n===95){ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 12px Arial';ctx.fillText('27',50,91);
   for(let x=11;x<92;x+=7)rect(x,94,4.2,5)}
 }
 if([18,23,39].includes(n)){
  for(let x of [5,95])line(x,4,x,96);
  for(let y of [4,50,96])line(5,y,95,y);
  if(n===18){
   circle(50,50,12,6.84);
   for(const y of [4,96]){
    const k=y>50?-1:1;
    rect(34,y,32,k*18,'#315875');circle(50,y+k*18,15,8.5);
    circle(50,y,39,23);
   }
  }else if(n===39){
   for(let x of [15,85])line(x,4,x,96);
   for(let y of [22,78])line(15,y,85,y);
   line(50,22,50,78);
  }else{
   for(let i=0;i<8;i++){rect(i%2?42:50,14+i*9,8,8,['#ca5634','#3e8481','#f0b550'][i%3]);ctx.fillStyle='white';ctx.font='5px Arial';ctx.fillText(i+1,i%2?45:53,20+i*9)}
   circle(20,50,12,12);circle(80,50,12,12);
  }
 }
 if(n===19||n===48)circle(50,50,41,39,'#ffd84c');
 if([44,63,88,93].includes(n)){
  circle(50,50,34,34,'#ffbc22',1.5);
  for(let x of [36,58])rect(x,28,6,44);rect(40,47,19,6);
 }
 if(n===86)for(let x of [7,93])rect(x,0,1.2,100,'#166877');
 if(n===97){rect(0,0,100,35,'#1c3647');rect(0,34,100,2);for(let i=0;i<23;i++)circle(i*4.4,19,.69,1.65,'#0c212a',1)}
 if(n===98){for(const y of [0,21,82,96])rect(0,y,100,3,'#27292b');for(let x=0;x<100;x+=25)rect(x,0,1.1,100,'#28252a')}
 const map=new T.CanvasTexture(ctx.canvas);map.flipY=false;map.colorSpace=T.SRGBColorSpace;
 return map;
}

// Split at tile boundaries, sharing one material until a jet actually touches
// a section. A 16 metre section at 32 samples per metre takes 256 KiB.
export function terrain(job,ppm,canvas,slice,plan,project=pose){
 const [x0,x1,z0,z1]=job.bounds,meters=job.area<500?8:16,res=meters*ppm;
 const nx=Math.ceil((x1-x0)/meters),sections=new Map(),changed=new Set(),parts=[];
 const xyz=[],uv=[],face=new T.BufferGeometry();
 for(const {outer,holes,y} of job.bands){
  const path=p=>p.map(([x,z])=>new T.Vector2(x,-z));
  const outline=new T.Shape(path(outer));
  for(const hole of holes)outline.holes.push(new T.Path(path(hole)));
  const geo=new T.ShapeGeometry(outline),verts=geo.attributes.position;
  for(let j=0;j<geo.index.count;j+=3){
   const tri=[0,1,2].map(i=>{
    const p=geo.index.array[j+i];return [verts.getX(p)-x0,-verts.getY(p)-z0];
   });
   const xs=tri.map(p=>p[0]),zs=tri.map(p=>p[1]);
   for(let v=Math.max(0,Math.floor(Math.min(...zs)/meters));v<Math.ceil(Math.min(z1-z0,Math.max(...zs))/meters);v++){
    const top=v*meters;
    let stripe=clip(clip(tri,1,top,1),1,top+meters,-1);
    if(stripe.length<3)continue;
    for(let u=Math.max(0,Math.floor(Math.min(...xs)/meters));u<Math.ceil(Math.min(x1-x0,Math.max(...xs))/meters);u++){
     const left=u*meters,tile=clip(clip(stripe,0,left,1),0,left+meters,-1);
     if(tile.length<3)continue;
     const key=u+v*nx;
     if(!sections.has(key))sections.set(key,{left,top,patch:[]});
     const patch=sections.get(key).patch;
     const pieces=job.id===98?8:1;
     for(let f=0;f<pieces;f++){
      const piece=pieces===1?tile:clip(clip(tile,0,left+f*meters/pieces,1),0,left+(f+1)*meters/pieces,-1);
      for(let k=1;k<piece.length-1;k++)
       for(const [a,b] of [piece[0],piece[k],piece[k+1]])patch.push([a,b,y]);
     }
    }
   }
  }
  geo.dispose();
 }
 const clean=tiles(job,canvas,slice),marks=lines(job,canvas),marksLayer=canvas(768);
 const {deposits:imprint,primary}=drawDirt(job,marksLayer,128);
 const stains=new T.CanvasTexture(marksLayer.canvas);
 stains.wrapS=stains.wrapT=T.RepeatWrapping;stains.colorSpace=T.SRGBColorSpace;
 // Match the shader's six-metre repeating stain texture, including its flipped Y.
 function depositAt(x,z){
  const col=Math.floor((x+.5)*128/ppm)%768,row=767-Math.floor((z+.5)*128/ppm)%768;
  return imprint[row*768+col];
 }
 const grit=new T.CanvasTexture(slice(4).canvas);grit.wrapS=grit.wrapT=T.RepeatWrapping;
 const tint={oil:0x342d2a,algae:0x567635,food:0xad4027,mud:0x97552b,rubber:0x484445,soot:0x464445,
  berry:0x973b41,moss:0x5e6c22,sand:0xb28d57,clay:0x9b4b34,rust:0x944828,salt:0xab9f8f,chalk:0xaca799};
 const ink=new T.Color(tint[job.stain]||0x735033);
 const inspect={value:0},clock={value:0};
 function mask(data,size){
  const tex=new T.DataTexture(data,size,size,T.RedFormat);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
 }
 // Cleaning snaps from 242 to 255. Reserve 254 for the outside of a cut
 // so filtering a washed edge never samples unremovable dirt beyond it.
 const outside=254;
 const untouched=mask(new Uint8Array(1),1);
 function material(tex,section){
  const m=new T.MeshStandardMaterial({map:clean,roughness:.83});
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{
    stains:{value:stains},coat:{value:tex},foamMask:section?.foamMask||{value:untouched},grit:{value:grit},ink:{value:ink},markings:{value:marks},inspect,clock,
    productMask:section?.productMask||{value:untouched},foamColors:{value:foamColors},
    wetTime:section?.wet||{value:-9},corner:{value:new T.Vector2(section?.left||0,section?.top||0)},
    extent:{value:new T.Vector2(x1-x0,z1-z0)}
   });
   shader.vertexShader='varying vec2 surfacePos;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nsurfacePos=uv;');
   shader.fragmentShader=`varying vec2 surfacePos;
   uniform sampler2D coat,grit,markings,stains,foamMask,productMask;
   uniform vec3 foamColors[4];
   uniform vec2 corner,extent;
   uniform float inspect,wetTime,clock;
   uniform vec3 ink;
   `+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec4 stripe=texture2D(markings,surfacePos/extent);
   vec3 original=mix(diffuseColor.rgb,stripe.rgb,stripe.a);
   vec2 localUV=(surfacePos-corner)/${meters}.0;
   float f=texture2D(coat,localUV).r;
   float g=texture2D(grit,surfacePos*.26).r*.61+texture2D(grit,surfacePos*.053).r*.39;
   vec3 soil=(ink*.43+original*.24)*(.35+g*1.5);
   vec4 deposit=texture2D(stains,surfacePos/6.);
   soil=mix(soil,deposit.rgb*(.55+.65*g),deposit.a*.95);
   vec3 rinsed=original*(1.-.23*clamp(1.-(clock-wetTime)*.55,0.,1.));
   diffuseColor.rgb=mix(soil,rinsed,smoothstep(0.,1.,f));
   float coatDepth=texture2D(foamMask,localUV).r;
   float bubbles=smoothstep(.01,.83,coatDepth);
   int cleanerId=int(texture2D(productMask,localUV).r*255.+.5);
   vec3 froth=mix(foamColors[cleanerId],vec3(1.),.18*smoothstep(.18,1.,coatDepth+g*.19));
   diffuseColor.rgb=mix(diffuseColor.rgb,froth,bubbles);
   if(inspect>.5&&f<.995){
    float tint=inspect>1.5?1.:(.18+.27*f)*(1.-.8*bubbles);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.1,.018,.155),tint);
   }
   `);
  };
  return m;
 }
 const fresh=material(untouched);
 for(const s of sections.values()){
  s.index=parts.length;parts.push(fresh);
  // Match the weight of the edge pixels to the precise area of this tile.
  s.measure=0;
  for(let j=0;j<s.patch.length;j+=3){
   const [a,b]=s.patch[j],[c,d]=s.patch[j+1],[e,f]=s.patch[j+2];
   s.measure+=Math.abs((c-a)*(f-b)-(e-a)*(d-b))*.5;
  }
  face.addGroup(xyz.length/3,s.patch.length,s.index);
  for(const [x,z,h] of s.patch){
   xyz.push(...project(job,x+x0,z+z0,h+.003));uv.push(x,z);
  }
  delete s.patch;
 }
 face.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 face.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 face.computeVertexNormals();
 const mesh=new T.Mesh(face,parts);
 const cache=canvas(res,res);
 function coverage(s){
  cache.setTransform(1,0,0,1,0,0);cache.clearRect(0,0,res,res);
  cache.setTransform(ppm,0,0,ppm,-(x0+s.left)*ppm,-(z0+s.top)*ppm);
  plan(cache,job,'#fff');
  return cache.getImageData(0,0,res,res).data;
 }
 function prepare(s){
  const alpha=coverage(s);
  s.values=new Uint8Array(res*res);
  s.firstDirty=0;
  // Reserve one byte value for points outside the contract.
  let pixels=0;
  for(let i=0;i<s.values.length;i++){
   if(alpha[4*i+3]<128)s.values[i]=outside;
   else pixels++;
  }
  s.weight=s.measure*ppm*ppm/Math.max(1,pixels);
  s.foamMask={value:untouched};s.productMask={value:untouched};
  s.tex=mask(s.values,res);s.wet={value:-9};parts[s.index]=material(s.tex,s);
 }
 // Only allocate a foam texture for tiles that actually receive detergent.
 function addFoam(s){
  s.foam=s.foamMask.value=mask(new Uint8Array(res*res),res);
 }
 // Reuse the saved treatment bytes. Neighbouring product codes must never blend.
 function addProducts(s,data){
  s.product=data;
  const tex=s.productMask.value=mask(data,res);
  tex.magFilter=tex.minFilter=T.NearestFilter;
 }
 function visibleMark(x,z){
  const tile=sections.get(Math.floor(x/res)+nx*Math.floor(z/res));
  const cleaned=tile?.values?.[x%res+(z%res)*res];
  return !tile||cleaned>=outside?null:depositAt(x,z);
 }
 // Dirt only decreases. Remember the clean prefix of each tile so that
 // looking for a last speck doesn't keep scanning fully washed tiles.
 function dirtyIn(left,top,right,bottom,sameStep){
  for(let y=Math.floor(top/res);y*res<=bottom;y++)for(let x=Math.floor(left/res);x*res<=right;x++){
   const s=sections.get(x+nx*y);
   if(!s)continue;
   if(!s.values){prepare(s);s.dirty=true}
   const data=s.values;
   while(data[s.firstDirty]>=outside)s.firstDirty++;
   const end=Math.min(bottom-y*res+1,res);
   if(s.firstDirty>=end*res)continue;
   const a=Math.max(0,left-x*res),b=Math.min(res-1,right-x*res);
   for(let j=Math.max(0,top-y*res);j<end;j++)for(let i=a;i<=b;i++){
    if(data[j*res+i]<outside&&(!sameStep||sameStep(x*res+i,y*res+j)))return true;
   }
  }
  return false;
 }
 function treatedAt(x,z){
  const tile=sections.get(Math.floor(x/res)+nx*Math.floor(z/res));
  return !!tile?.foam?.image.data[x%res+(z%res)*res];
 }
 function cleanAt(x,z,energy,limit,now,foamFalloff,lift,product){
  const s=sections.get(Math.floor(x/res)+nx*Math.floor(z/res));
  if(!s)return 0;
  if(!s.values)prepare(s);
  const k=x%res+(z%res)*res,old=s.values[k];
  if(old===outside)return 0;
  if(foamFalloff&&!s.foam)addFoam(s);
  if(s.foam){
   const applied=s.foam.image.data;
   const cover=lift?0:foamAt(x,z,foamFalloff,applied[k],energy);
   if(cover!==applied[k]){applied[k]=cover;s.foamy=true;changed.add(s)}
   if(foamFalloff){
    if(cover&&(s.product?.[k]||0)!==product){
     if(!s.product)addProducts(s,new Uint8Array(res*res));
     s.product[k]=product;s.productMask.value.needsUpdate=true;
    }
    return 0;
   }
  }
  if(old===255)return 0;
  if(!lift)energy*=rinseRate(depositAt(x,z),s.foam?.image.data[k],s.product?.[k]);
  s.wet.value=now;
  const next=lift?Math.min(255,old+lift*255):Math.min(limit*255,old+energy*(.55+((x*293^z*317)&255)*.0027)*255);
  if(next<=old)return 0;
  s.values[k]=next>242&&limit===1?255:Math.max(2,Math.round(next));
  changed.add(s);
  return s.weight*(s.values[k]-old)/255;
 }
 function show(now,vision){
  clock.value=now;inspect.value=vision;
  for(const s of changed){
   if(s.foamy){s.foam.needsUpdate=true;s.foamy=false}
   s.tex.needsUpdate=true;s.dirty=true;
  }
  changed.clear();
 }
 function overview(ctx){
  // Only untouched tiles are solid pink. A pink base under the previews
  // would show through their transparent edges even after a perfect wash.
  ctx.save();ctx.beginPath();
  for(const s of sections.values())if(!s.values)ctx.rect(x0+s.left,z0+s.top,meters,meters);
  ctx.clip();
  plan(ctx,job,'#ff4175');
  ctx.restore();
  for(const s of sections.values())if(s.values){
   if(!s.preview)s.preview=canvas(64);
   if(s.dirty){
    const preview=s.preview.createImageData(64,64),stride=res/64;
    for(let j=0;j<res;j++)for(let i=0;i<res;i++){
     if(s.values[i+j*res]>=outside)continue;
     const k=4*(Math.floor(i/stride)+64*Math.floor(j/stride));
     if(!preview.data[k])preview.data.set([255,65,117,255],k);
    }
    s.preview.putImageData(preview,0,0);s.dirty=false;
   }
   ctx.drawImage(s.preview.canvas,x0+s.left,z0+s.top,meters,meters);
  }
 }
 // Reuse the clean prefix for inspection and scoring. Untouched slivers
 // along a tile boundary may have no playable pixels at all.
 function firstDirt(){
  for(const s of sections.values()){
   if(s.values){
    while(s.values[s.firstDirty]>=outside)s.firstDirty++;
   }else if(s.firstDirty===undefined){
    const alpha=coverage(s);
    s.firstDirty=0;
    while(s.firstDirty<res*res&&alpha[4*s.firstDirty+3]<128)s.firstDirty++;
   }
   const i=s.firstDirty;
   if(i<res*res)return {x:x0+s.left+(i%res+.5)/ppm,z:z0+s.top+(Math.floor(i/res)+.5)/ppm};
  }
  return null;
 }
 function reset(){
  for(const s of sections.values())if(s.values){
   parts[s.index].dispose();s.tex.dispose();parts[s.index]=fresh;
   s.foam?.dispose();s.foamy=false;
   if(s.product)s.productMask.value.dispose();
   s.productMask=null;
   s.firstDirty=undefined;
   s.values=s.tex=s.preview=s.foam=s.foamMask=s.product=null;
  }
  changed.clear();
 }
 // Only touched tiles have masks. Rebuild their materials on load.
 function snapshot(){
  const tiles=[];
  for(const [key,s] of sections)if(s.values)tiles.push([key,s.values,s.foam?.image.data,s.product]);
  return tiles;
 }
 function restore(tiles){
  for(const [key,values,suds,product] of tiles){
   const s=sections.get(key);prepare(s);s.values.set(values);
   if(product)addProducts(s,product);
   if(suds){addFoam(s);s.foam.image.data.set(suds);s.foamy=true}
   changed.add(s);
  }
 }
 return {mesh,primary,treatedAt,visibleMark,dirtyIn,cleanAt,show,overview,firstDirt,reset,snapshot,restore};
}
