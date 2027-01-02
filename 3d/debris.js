import * as T from './three.module.min.js';
import {floorBand} from './campaign.js?v=0.1.23';

// One folded shape, instanced across the job. Paper has crimped ends and
// a printed stripe. Each leaf has two sloping halves and a narrow stem.
function shape(leaves){
 const xyz=[],colors=[];
 function panel(a,b,c,d,shade){
  for(const point of [a,b,c,a,c,d]){
   xyz.push(...point);colors.push(shade,shade,shade);
  }
 }
 if(leaves){
  const widths=[.002,.035,.047,.036,.001],heights=[.009,.015,.021,.016,.003];
  for(const side of [-1,1])for(let i=0;i<4;i++){
   const a=i*.047-.09,b=a+.047;
   panel([a,heights[i],0],[b,heights[i+1],0],[b,.002,widths[i+1]*side],[a,.002,widths[i]*side],side<0?.68:1);
  }
  panel([-.128,0,-.002],[-.128,0,.002],[-.065,.014,.002],[-.065,.014,-.002],.46);
 }else{
  const folds=[.003,.029,.02,.015,.031,.002];
  for(let i=0;i<5;i++){
   const x=i*.034-.085,y=i%2?.01:.003;
   panel([x,y,-.048],[x+.034,.013-y,-.048],[x+.034,folds[i+1],.048],[x,folds[i],.048],
    [.5,1,.32,.9,.5][i]);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();return geo;
}

export function scatterDebris(job,scene){
 if(!job.loose)return null;
 const leaves=job.loose==='Leaves',pieces=[],flying=new Set(),matrix=new T.Object3D();
 const palette=leaves?[0xe48f25,0x99562a,0xc6aa36,0x9d441c,0x8a923a]:[0xf9edd8,0xd73922,0x5d9ccc,0xf5bb41,0xf0efdb];
 const [l,r,t,b]=job.bounds;
 let seed=7919*job.id;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const count=Math.min(360,Math.ceil(job.area*(leaves?3.5:.65)));
 for(let n=0;n<12000&&pieces.length<count;n++){
  const x=l+rnd()*(r-l),z=t+rnd()*(b-t),band=floorBand(job,x,z);
  if(!band||[[.11,0],[-.11,0],[0,.11],[0,-.11]].some(([a,c])=>floorBand(job,x+a,z+c)!==band))continue;
  if(job.gum.some(([a,c])=>Math.hypot(x-a,z-c)<.2))continue;
  pieces.push({x,y:band.y+.006,z,size:.79+rnd()*.49,angle:rnd()*Math.PI*2,spin:rnd()-.5});
 }
 if(!pieces.length)return null;
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91});
 const mesh=new T.InstancedMesh(shape(leaves),material,pieces.length);
 mesh.frustumCulled=false;mesh.receiveShadow=true;scene.add(mesh);
 pieces.forEach((p,i)=>mesh.setColorAt(i,new T.Color(palette[i%palette.length])));
 let remaining=pieces.length;
 function place(p,i,u=0){
  const lift=Math.sin(Math.PI*u);
  matrix.position.set(p.x+(p.vx||0)*u,p.y+lift*(.48+p.spin*.4),p.z+(p.vz||0)*u);
  matrix.rotation.set(u*9,p.angle+u*p.spin*12,lift*3);
  matrix.scale.setScalar(p.size*Math.min(1,5*(1-u)));
  matrix.updateMatrix();mesh.setMatrixAt(i,matrix.matrix);mesh.instanceMatrix.needsUpdate=true;
 }
 function reset(saved){
  remaining=0;flying.clear();
  pieces.forEach((p,i)=>{
   p.cleared=!!saved?.[i];p.wet=0;p.vx=p.vz=0;
   if(!p.cleared)remaining++;
   place(p,i,p.cleared?1:0);
  });
 }
 function launch(p,i,dx,dz,dist){
  p.cleared=true;p.age=0;remaining--;flying.add(i);
  p.vx=(dx+dz*p.spin*.7)*dist;p.vz=(dz-dx*p.spin*.7)*dist;
 }
 function blow(player,reach){
  const dx=-Math.sin(player.yaw),dz=-Math.cos(player.yaw);
  pieces.forEach((p,i)=>{
   if(p.cleared)return;
   const x=p.x-player.x,z=p.z-player.z,along=x*dx+z*dz;
   if(along<-.23||along>reach||Math.abs(x*dz-z*dx)>.4+along*.37)return;
   launch(p,i,dx,dz,3+p.spin*2);
  });
 }
 function rinse(hit,origin,dt,rx,rz,c,s,force,instant){
  pieces.forEach((p,i)=>{
   if(p.cleared||Math.abs(hit.y-p.y)>.07)return;
   const x=hit.x-p.x,z=hit.z-p.z;
   if(((x*c-z*s)/(rx+.055))**2+((x*s+z*c)/(rz+.055))**2>1)return;
   const dx=p.x-origin.x,dz=p.z-origin.z,d=Math.max(.1,Math.hypot(dx,dz));
   p.wet+=dt*force;
   if(instant||p.wet>=.28)launch(p,i,dx/d,dz/d,.9);
  });
 }
 function animate(dt,vision){
  material.emissive.setHex(vision?0x33b6d4:0);
  for(const i of flying){
   const p=pieces[i];p.age+=dt;
   const u=Math.min(1,p.age/.62);
   place(p,i,u);
   if(u===1)flying.delete(i);
  }
 }
 function map(ctx,scale){
  ctx.fillStyle='#64e7ff';
  for(const p of pieces)if(!p.cleared){
   ctx.beginPath();ctx.arc(p.x,p.z,3/scale,0,Math.PI*2);ctx.fill();
  }
 }
 return {reset,blow,rinse,animate,map,get moving(){return flying.size>0},
  get remaining(){return remaining},count:pieces.length,snapshot:()=>pieces.map(p=>p.cleared)};
}
