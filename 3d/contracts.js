import { laterJobs } from './campaign.js?v=0.1.16';
// Plan coordinates are metres on the ground. These outlines also draw the job board.
const pi=Math.PI;
const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export const cedar=z=>.8*Math.sin(z*2*pi/5);
export const lakeside=z=>1.26*Math.sin(z*2*pi/13);
const ribbon=(len,w,fn)=>[...samples(96,t=>[fn(t*len)-w/2,t*len]),...samples(96,t=>[fn(t*len)+w/2,t*len]).reverse()];
const corner=r=>samples(30,t=>[1.5-r*Math.cos(pi*t/2),5.5+r*Math.sin(pi*t/2)]);
const band=(outer,holes=[],y=0)=>({outer,holes,y});
function measure(loop){
 return Math.abs(loop.reduce((s,[x,z],i)=>{const [a,b]=loop[(i+1)%loop.length];return s+x*b-a*z},0)/2);
}
const footway=[[-1,0],...corner(2.5),[6.6,8],[6.6,6.5],...corner(1).reverse(),[.5,0]];
const extension=(20-measure(footway))/1.5;
footway[32][0]+=extension;footway[33][0]+=extension;
const angle=Math.asin(1/2.75);
// Extend the lower edge of the round plaza into a two-metre approach.
const bowl=samples(90,t=>[2.75*Math.sin(angle+t*(2*pi-2*angle)),2.75*Math.cos(angle+t*(2*pi-2*angle))]);
const entry=bowl[0][1]+(28-measure(bowl))/2;
const arc=bowl.filter(([x,z])=>z>=0||Math.abs(x)>1.28);
arc.splice(arc.length/2,0,[1.28,-2.755],[-1.28,-2.755]);
// Dimensions in metres shared by the collision props, washing masks and meshes.
export const stall={inner:1.25,outer:2.67,front:1.11,sill:.195,curb:1.795};
const {inner:aisle,outer:shop,front,sill,curb}=stall;
const frontage=[[-aisle,sill],[aisle,sill],[aisle,front],[shop,front],[shop,curb],[-shop,curb],[-shop,front],[-aisle,front]];
export const drive={jamb:1.55,apron:2,flare:3.65,street:4.65};
const {jamb,apron,flare,street}=drive;
const driveway=[[-jamb,0],[jamb,0],[jamb,flare],[apron,street],[-apron,street],[-jamb,flare]];
export const alley={wall:1.75,end:6,pallet:[.98,2.06,1],bin:[3.18,4.9,.86]};
const {wall,end,pallet:[p0,p1,p],bin:[b0,b1,q]}=alley;
const service=[[-wall,0],[wall,0],[wall,b0],[q,b0],[q,b1],[wall,b1],[wall,end],[-wall,end],[-wall,p1],[-p,p1],[-p,p0],[-wall,p0]];
const platform=[[-3.5,-3.5],[.5,-3.5],[.5,-1.5],[3.5,-1.5],[3.5,3.5],[.6,3.5],[.6,5.02],[-.6,5.02],[-.6,3.5],[-3.5,3.5]];
const house=[[-2.5,-2.5],[-.5,-2.5],[-.5,-.5],[2.5,-.5],[2.5,2.5],[-2.5,2.5]];
const steps=[[5,0,1.6,.6],[5.5,1.6,2.1,.48],[6,2.1,2.6,.36],[6.5,2.6,3.1,.24],[7,3.1,3.6,.12],[7,3.6,5.1,0]];
const firstGum=[[-.88,.49],[-.37,1.52],[.08,.78],[.80,.54],[.72,1.39]];
const clients=['Rosa Ortiz','Nora Bell','June Ellis','Dante Ruiz','Parkside Residents','Marvin Hill','Lou Kim','Keira Bell','Pablo León','Ben Cooper'];
export const jobs=[
 ['Ortiz Bodega','Sidewalk','Gum and street grime',1,'concrete',[0,2.8,0,-.52],[band(frontage)],firstGum],
 ['Cedar Lane','Garden path','Moss between stones',2,'stone',[.08,5.85,0,-.40],[band(ribbon(5,1.6,cedar))]],
 ['Alder Street','Garage driveway','Tyre marks and grit',2,'concrete',[-.55,street+1.12,-.1,-.37],[band(driveway)]],
 ['Mill Road','Workshop service alley','Old oil spills',3,'concrete',[.28,end+1.25,.05,-.36],[band(service)]],
 ['Willow Crescent','Corner sidewalk','Leaves and street grime',3,'stone',[-1.12,8.55,-.64,-.43],[band(footway)]],
 ['Spin Cycle','Strip mall sidewalk','Powder and gum',3,'tile',[-4.95,2.94,-1.09,-.31],[band(rect(-5.5,0,5.5,2))],[[-4.7,.8],[-2.65,1.57],[.28,.47],[4.7,1.05]]],
 ['Rosewood Close','Whole-house walkway','Compost and pollen',3,'brick',[3.98,4.68,.69,-.36],[band(platform,[house])]],
 ['Spoke & Saddle','Lakeside bike trail','Chain grease',3,'asphalt',[.16,14.32,.08,-.305],[band(ribbon(13,2,lakeside))]],
 ['Taco Stop','Food truck plaza','Salsa and frying oil',3,'paving',[.1,entry+.86,0,-.30],[band([...arc,[-1,entry],[1,entry]])],[[-1.28,-1.68],[.79,-.42],[-.45,3.57]]],
 ['The Corner Chair','Corner steps','Footprints and gum',3,'steps',[-1.45,6.3,-.24,-.24],steps.map(([w,a,b,h])=>band(rect(-w/2,a,w/2,b),[],h)),[[-2,.84],[.68,.36],[1.84,1.82],[-.39,2.37],[2.23,2.89],[-2.83,3.36],[-1.45,4.35]]]
].map(([name,surface,dirt,points,material,start,bands,gum=[]],i)=>{
 const area=Math.round(100*bands.reduce((sum,b)=>sum+measure(b.outer)-b.holes.reduce((a,h)=>a+measure(h),0),0))/100;
 const all=bands.flatMap(b=>b.outer),xs=all.map(p=>p[0]),zs=all.map(p=>p[1]);
 const bounds=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
 const [x,z,yaw,pitch]=start;
 return {id:i+1,client:clients[i],name,surface,dirt,area,points,material,start:{x,z,yaw,pitch},bands,gum,bounds};
});
jobs.push(...laterJobs);

// Debris sits above the grime. These sites include garden paths, shopfronts,
// school crossings, a cinema, an open-air market and festival seating.
for(const id of [5,7,20,38])jobs[id-1].loose='Leaves';
for(const id of [6,9,13,15,25,36,41])jobs[id-1].loose='Light trash';
