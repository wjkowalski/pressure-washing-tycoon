import {floorBand} from './campaign.js?v=0.1.25';

// Pairs of crossings delimit the washable parts of a horizontal pass.
export function rowCuts(site,z){
 const cuts=[];
 for(const band of site.bands)for(const loop of [band.outer,...band.holes]){
  let [a,b]=loop[loop.length-1];
  for(const [x,y] of loop){
   if((b>z)!==(y>z))cuts.push(a+(x-a)*(z-b)/(y-b));
   a=x;b=y;
  }
 }
 return cuts.sort((a,b)=>a-b);
}

export function spiralRoute(site,radius,index,insideOut){
 const [left,right,top,bottom]=site.bounds;
 // Odd dimensions put a cell exactly at the centre for Inside Out.
 const cells=length=>{
  const n=Math.ceil(length/radius);
  return insideOut&&n%2===0?n+1:n;
 };
 const cols=cells(right-left),rows=cells(bottom-top);
 const dx=(right-left)/cols,dz=(bottom-top)/rows,stride=cols+2;
 // A one-cell border keeps all four neighbours in bounds. 0 is outside,
 // 1 is unvisited paving and 2 is a pass already made.
 const grid=new Uint8Array(stride*(rows+2));
 const column=x=>{
  // Preserve existing Outside in waypoint indices. For the new grid,
  // compare centres in world coordinates when a slope hits a cell exactly.
  if(!insideOut)return Math.ceil((x-left)/dx-.5)+1;
  const i=Math.floor((x-left)/dx);
  return i+(left+(i+.5)*dx<x?2:1);
 };
 const cx=(cols+1)/2,cz=(rows+1)/2;
 let remaining=0,centre,best=Infinity;
 for(let j=1;j<=rows;j++){
  const cuts=rowCuts(site,top+(j-.5)*dz);
  for(let i=0;i<cuts.length;i+=2){
   const a=column(cuts[i]),b=column(cuts[i+1]);
   grid.fill(1,j*stride+a,j*stride+b);
   remaining+=b-a;
   // The centre may be in a planter or outside a curved path.
   if(insideOut&&a<b){
    const x=Math.max(a,Math.min(cx,b-1));
    const distance=((x-cx)*dx)**2+((j-cz)*dz)**2;
    if(distance<best){best=distance;centre=j*stride+x}
   }
  }
 }
 if(!remaining)return [];
 const dirs=[1,stride,-1,-stride];
 let at=centre,heading=index%4;
 if(!insideOut){
  at=index%2?grid.indexOf(1):grid.lastIndexOf(1);
  heading=index%2?0:2;
  if(index%4>=2){
   while(grid[at+dirs[heading]])at+=dirs[heading];
   heading=(heading+1)%4;
  }
 }
 // Keep only bends, even on the largest jobs.
 const path=[at];
 let previous=0,side=3;
 function move(next){
  const delta=next-at;
  if(previous===delta)path[path.length-1]=next;
  else path.push(next);
  previous=delta;at=next;
 }
 while(--remaining>0){
  grid[at]=2;
  // Follow the last lap, initially turning left (3). When an outward
  // spiral meets a wall, switch sides to sweep the remaining ends.
  let turn=(heading+side)%4;
  if(grid[at+dirs[turn]]!==1)turn=heading;
  if(grid[at+dirs[turn]]!==1){
   turn=(heading+4-side)%4;
   if(insideOut)side=4-side;
  }
  if(grid[at+dirs[turn]]===1){
   heading=turn;move(at+dirs[turn]);continue;
  }
  // Islands can split a lap. Retrace the shortest paved connection to
  // unvisited ground, storing the way back in the grid during the search.
  const queue=[at],back=[];
  grid[at]=3;
  let next;
  for(let i=0;i<queue.length&&!next;i++)for(let d=0;d<4;d++){
   const cell=queue[i]+dirs[d];
   if(grid[cell]===1){
    next=cell;heading=d;
    for(let p=queue[i];p!==at;p-=dirs[grid[p]-3])back.push(p);
    break;
   }
   if(grid[cell]===2){grid[cell]=3+d;queue.push(cell)}
  }
  for(const cell of queue)grid[cell]=2;
  if(!next)break;
  for(const p of back.reverse())move(p);
  move(next);
  if(insideOut&&grid[at+dirs[(heading+side)%4]]!==1)side=4-side;
 }
 return path.map(p=>({x:left+(p%stride-.5)*dx,z:top+(Math.floor(p/stride)-.5)*dz}));
}

// Search outwards on connected paving. All robots can share the search grid:
// a patch found completely clean stays clean until the job is reset.
export function spotFinder(site,dirty){
 const [left,right,top,bottom]=site.bounds;
 const step=site.area<30?.12:.14;
 const cols=Math.ceil((right-left)/step),rows=Math.ceil((bottom-top)/step);
 const dx=(right-left)/cols,dz=(bottom-top)/rows,stride=cols+2;
 const grid=new Uint8Array(stride*(rows+2));
 const column=x=>Math.ceil((x-left)/dx-.5)+1;
 for(let j=1;j<=rows;j++){
  const cuts=rowCuts(site,top+(j-.5)*dz);
  for(let i=0;i<cuts.length;i+=2)grid.fill(1,j*stride+column(cuts[i]),j*stride+column(cuts[i+1]));
 }
 const dirs=[1,stride,-1,-stride],via=new Uint8Array(grid.length),queue=new Int32Array(grid.length);
 const point=p=>({x:left+(p%stride-.5)*dx,z:top+(Math.floor(p/stride)-.5)*dz});
 const cell=({x,z})=>(Math.floor((z-top)/dz)+1)*stride+Math.floor((x-left)/dx)+1;
 return ({x,z},gums=[])=>{
  const start=cell({x,z});
  // Gum targets belong to this search only. A robot without a scraper
  // can already have marked the paving underneath them as clean.
  const gumCells=new Map();
  gums.forEach((g,i)=>{if(g.visible)gumCells.set(cell(g.position),i)});
  const route=[{x,z}];
  let size=1;
  queue[0]=start;via[start]=5;
  for(let i=0;i<size;i++){
   const p=queue[i];
   const gum=gumCells.get(p);
   if(grid[p]===1||gum!==undefined){
    const target=point(p);
    if(gum!==undefined||dirty(target)){
     if(gum!==undefined)target.gum=gum;
     // Lift the brush and back off before a second pass on the same spot.
     if(gum===undefined&&p===start&&Math.hypot(target.x-x,target.z-z)<.001){
      const step=dirs.find(d=>grid[p+d]);
      if(step)route.push({...point(p+step),dry:true});
     }
     const turns=[];
     for(let q=p;q!==start;){
      const prev=q-dirs[via[q]-1];
      if(prev!==start&&via[prev]!==via[q])turns.push(point(prev));
      q=prev;
     }
     route.push(...turns.reverse(),target);
     break;
    }
    grid[p]=2;
   }
   for(let d=0;d<4;d++){
    const next=p+dirs[d];
    if(grid[next]&&!via[next]){via[next]=d+1;queue[size++]=next}
   }
  }
  for(let i=0;i<size;i++)via[queue[i]]=0;
  return route;
 };
}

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
