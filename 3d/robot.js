import {floorBand} from './campaign.js?v=0.1.18';

// Sample along the run, not just at its end, so a turn cannot cut across a bed.
export function randomRun(site,bot){
 const {x,z}=bot,start=Math.random()*2*Math.PI;
 for(let attempt=0;attempt<24;attempt++){
  // Try all directions around a corner before giving up.
  const angle=start+attempt*5*Math.PI/6,dx=Math.cos(angle),dz=Math.sin(angle);
  const length=1+Math.random()*4;
  let run=0;
  for(let d=.08;d<=length;d+=.08){
   if(!floorBand(site,x+dx*d,z+dz*d))break;
   run=d;
  }
  if(run>.3||(run&&attempt>=12))return [{x,z},{x:x+dx*run,z:z+dz*run}];
 }
 return [{x,z}];
}

// Single-line lettering on a 4 by 6 grid. Each pair is x,y. Spaces between
// strokes tell the robot to lift the brush until the next starting point.
const letters={
 A:'062046 1333', B:'06003041423303 3344453606', C:'401001051646',
 D:'06002041452606', E:'40000646 0333', F:'060040 0333',
 G:'411001051636454323', H:'0006 0343 4046', I:'0040 2026 0646',
 J:'004045361605', K:'0006 400346', L:'000646', M:'0600234046',
 N:'06004640', O:'103041453616050110', P:'06003041423303',
 Q:'103041453616050110 2446', R:'06003041423303 2346',
 S:'40100102133344453606', T:'0040 2026', U:'000516364540',
 V:'002640', W:'0016233640', X:'0046 4006', Y:'002340 2326',
 Z:'00400646', 0:'103041453616050110 0541', 1:'022026 0646',
 2:'01103041420646', 3:'0040233344453606', 4:'3036 300444',
 5:'4000033344453606', 6:'40100105163645443303', 7:'004016',
 8:'103041423313020110 1304051636454433', 9:'43130201103041453606'
};

// Find a flat rectangle of dirty ground that fits the whole line. The
// search cost stays bounded even on the largest sites.
export function lettering(site,text,ppm,dirty){
 const [left,right,top,bottom]=site.bounds,n=128;
 const dx=(right-left)/n,dz=(bottom-top)/n,units=6*text.length;
 const height=new Uint16Array(n),prior=[];
 let scale=0,cx,cz;
 for(let j=0;j<n;j++){
  const z=top+(j+.5)*dz;
  for(let i=0;i<n;i++){
   const x=left+(i+.5)*dx,band=floorBand(site,x,z);
   height[i]=band&&dirty(x,z)?(band===prior[i]?height[i]+1:1):0;
   prior[i]=band;
   let rows=height[i];
   for(let k=i;k>=0&&rows&&prior[k]===band;k--){
    rows=Math.min(rows,height[k]);
    const size=Math.min((i-k)*dx/units,(rows-1)*dz/8);
    if(size>scale){
     scale=size;cx=x-(i-k)*dx/2;cz=z-(rows-1)*dz/2;
    }
   }
  }
 }
 if(scale*ppm<1.65)return null;
 scale=Math.min(scale,.34);
 const route=[];
 for(let i=0;i<text.length;i++){
  if(text[i]===' ')continue;
  for(const stroke of letters[text[i]].split(' ')){
   for(let k=0;k<stroke.length;k+=2){
    route.push({x:cx+(i*6+1+Number(stroke[k])-units/2)*scale,
     z:cz+(Number(stroke[k+1])-3)*scale,dry:k===0});
   }
  }
 }
 return {route,pen:Math.max(1/ppm,.54*scale)};
}
