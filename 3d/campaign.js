// Contract terms from the original campaign. All coordinates below are ground plans,
// independent of the perspective used to photograph the earlier jobs.
const contracts=[
 ["Red Roof Kennels","Ana Phelps","Kennel perimeter walk","Muddy paw prints","tile","mud",34,3,0],
 ["Two Slices","Mina Rossi","Courtyard around planters","Tomato stains","brick","food",37,5,3],
 ["Linden Elementary","School District","School crossings","Juice and road grit","tile","berry",41,4,0],
 ["Highway Plaza","Al Benson","Strip mall parking lot","Engine oil","road","oil",45,6,0],
 ["Regent Cinema","Casey Wells","Marquee steps","Gum and spilled cola","steps","gum",49,8,9],
 ["Lucky Lanes","Marie Lang","Bowling lanes","Lane oil and scuffs","wood","rubber",53,5,0],
 ["Maple Pool","Toby Banks","Pool surround","Algae and sunscreen","pool","algae",59,6,0],
 ["Westbrook High","School Athletics","Basketball court","Shoe marks","court","rubber",64,4,0],
 ["Cedar Grove School","School Transportation","School bus loop","Diesel soot and gum","road","soot",70,7,6],
 ["Glasshouse Row","Vera Fields","Nursery walk","Loam and moss","brick","moss",77,7,0],
 ["Wrench Works","Ray Porter","Workshop floor","Transmission fluid","metal","oil",84,6,0],
 ["Station 42","Chief Harris","Engine apron","Ash and rubber","concrete","soot",92,7,0],
 ["Rocket Park Elementary","City Schools","Painted schoolyard","Crushed berries","court","berry",101,7,5],
 ["The Wash Bay","Asha Bains","Drainage apron","Soap scale","tile","chalk",111,5,0],
 ["Sunday Market","Traders Guild","Market square","Fruit and grease","stone","food",121,8,6],
 ["Old Mill Orchard","Lin Family","Packing yard","Fermented apples","wood","berry",133,8,0],
 ["Eastfield Stables","Marta Grey","Stable aisle","Dried manure","brick","mud",145,8,0],
 ["Barrel House","Elena Vale","Cellar floor","Red wine","tile","berry",159,9,0],
 ["Lobster Point","North Wharf Co-op","Fishing pier","Fish oil and salt","wood","salt",174,10,0],
 ["Slipway Seven","Bayside Boatyard","Launch ramp","Barnacle residue","concrete","algae",191,10,0],
 ["Harbour Light","Quay Marina","Floating dock","Bird droppings","wood","chalk",209,14,0],
 ["Shellfish Market","Frank Doyle","Unloading slab","Oyster residue","stone","salt",228,11,0],
 ["North Beacon","Jules Waters","Keeper’s steps","Spray and mildew","steps","moss",250,19,0],
 ["Coral Sands","Sun Coast Hotels","Pool terrace","Sunscreen and sand","pool","sand",274,17,0],
 ["Alpine Lodge","Summit Inns","Arrival ramp","Winter road salt","stone","salt",300,19,0],
 ["Hillside Theatre","Festival Society","Amphitheatre tiers","Soda and gum","steps","gum",328,22,10],
 ["Gallery Square","Museum of Form","Sculpture court","City soot","tile","soot",360,21,0],
 ["College Green","Eastbrook College","Campus paths","Leaves and gum","brick","moss",394,24,7],
 ["Centre Court","Lawn Tennis Club","Practice court","Shoe scuffs","tennis","rubber",431,23,0],
 ["Polar Arena","Ice Sports Centre","Rink concourse","Skate grime","tile","rubber",472,26,6],
 ["Big Dipper","Atlas Amusements","Ride platform","Cotton candy and gum","metal","berry",517,25,8],
 ["Glacier Pass","Silverpeak Lifts","Gondola deck","Snowmelt and grit","wood","salt",566,26,0],
 ["Union Terminal","Central Rail","Platform edge","Brake dust","concrete","soot",620,30,5],
 ["Coastal Airfield","Harbour Aviation","Boarding stand","Fuel and rubber","road","oil",679,33,0],
 ["Island Crossing","Coast Ferries","Boarding ramp","Salt corrosion","metal","salt",743,20,0],
 ["Star Hill","Astronomy Society","Observatory ring","Red dust","stone","sand",814,43,0],
 ["Pier 19","Ocean Cargo","Container yard","Hydraulic fluid","road","oil",891,25,0],
 ["Banked Oval","Cycling Federation","Track boards","Tyre scuffs","wood","rubber",976,34,0],
 ["Grand Prix","Circuit Stewards","Pit lane","Burnt rubber","road","rubber",1069,54,0],
 ["Earth Movers","West Cut Civil","Plant yard","Clay and oil","metal","mud",1170,23,0],
 ["Tall Pines","River Sawmill","Sorting deck","Resin and sawdust","wood","sand",1282,24,0],
 ["Freight Junction","Western Rail","Service apron","Axle grease","concrete","oil",1403,32,0],
 ["Winter Reserve","County Roads","Salt depot","Hardened brine","road","salt",1537,29,0],
 ["Northwind Farm","Wind Cooperative","Turbine foundations","Mud and pollen","concrete","mud",1683,41,0],
 ["Copper Kettle","Valley Brewery","Brewhouse floor","Malt and yeast","tile","food",1842,29,0],
 ["Prairie Exchange","Grain Collective","Silo apron","Grain dust","concrete","chalk",2017,30,0],
 ["Steam Fields","Geothermal Works","Service catwalk","Mineral scale","metal","chalk",2209,47,0],
 ["Iron Quarter","North Foundry","Casting hall","Furnace soot","brick","soot",2419,37,0],
 ["Dry Dock 12","Anchor Shipyard","Keel platform","Rust and seaweed","metal","algae",2649,57,0],
 ["River Headworks","Cascade Power","Spillway crest","Mineral streaks","concrete","salt",2900,59,0],
 ["Red Rock Quarry","Stoneworks Ltd","Haul road","Crushed stone dust","road","sand",3176,38,0],
 ["Tank Farm","Peninsula Refining","Maintenance deck","Heavy oil","metal","oil",3478,50,0],
 ["Ocean Platform","Atlantic Drilling","Helipad","Crude oil and salt","helipad","oil",3808,77,0],
 ["Orbital Works","Propulsion Lab","Test stand","Exhaust deposits","metal","soot",4170,107,0],
 ["Opera Square","City Opera","Grand staircase","Foot traffic and gum","steps","gum",4566,122,12],
 ["Kyoto Garden","Temple Keepers","Lantern walk","Wet moss","stone","moss",5000,117,0],
 ["Roman Fountain","Piazza Trust","Fountain terrace","Calcium scale","tile","chalk",5475,111,0],
 ["Marrakesh Court","Medina Trust","Glazed courtyard","Sand drifts","mosaic","sand",5995,116,0],
 ["Crystal Gardens","Royal Conservatory","Glasshouse aisle","Soil and algae","brick","algae",6564,89,0],
 ["Jaipur Palace","Palace Estate","Sandstone court","Monsoon mud","stone","mud",7188,127,0],
 ["Ocean Voyager","Blue Line Cruises","Lido deck","Salt and sunscreen","pool","salt",7871,98,0],
 ["Skyline Plaza","Metropolitan Towers","Roof terrace","Airborne soot","tile","soot",8619,102,0],
 ["Cargo International","Air Freight Authority","Heavy cargo ramp","Jet exhaust","road","soot",9437,107,0],
 ["Atlantic Span","Harbour Bridges","Bridge deck","Salt and tyre marks","road","salt",10334,168,0],
 ["Grand Parterre","Château Grounds","Fountain walk","Algae and fallen fruit","mosaic","algae",11316,176,0],
 ["Westminster","River District","Embankment steps","Silt and gum","steps","mud",12391,200,6],
 ["Sydney Harbour","Performance Trust","Opera forecourt","Salt and gull stains","stone","salt",13568,256,0],
 ["Liberty Island","Harbour Monuments","Pedestal plaza","Copper runoff","stone","algae",14857,268,0],
 ["Champ de Mars","Paris Exhibitions","Tower esplanade","Soot and gum","tile","soot",16268,306,8],
 ["Pacific Titan","World Freight","Cargo deck","Rust and grease","metal","oil",17813,167,0],
 ["Golden Gate","Bay Crossing","Pedestrian deck","Salt fog","road","salt",19506,307,0],
 ["The Colosseum","Arena Conservators","Ancient terraces","Limestone dust","steps","sand",21359,322,0],
 ["Angkor Wat","Temple Estate","Processional path","Tropical moss","stone","moss",23388,336,0],
 ["Championship Bowl","National Stadium","Upper concourse","Food and gum","concrete","food",25610,264,14],
 ["The Acropolis","Athens Heritage","Marble approach","Windblown dust","steps","chalk",28042,368,0],
 ["Taj Mahal","Agra Gardens","Reflecting pool basin","Algae and silt","pool","algae",30706,386,0],
 ["Mount Rushmore","Monument Park","Viewing terrace","Pine resin","stone","mud",33624,367,0],
 ["Carrier Group","Fleet Services","Flight deck","Landing marks","helipad","rubber",36818,317,0],
 ["Tomorrow Station","Maglev Network","Transit platform","Brake residue","metal","soot",40316,221,0],
 ["The Great Wall","Mountain Pass Trust","Rampart walk","Moss and mud","brick","moss",44146,462,0],
 ["Petra","Canyon Museum","Treasury courtyard","Red sand","stone","sand",48339,440,0],
 ["Corcovado","Rio Parks","Summit terraces","Tropical growth","steps","algae",52932,552,0],
 ["Cape Launch Site","Launch Operations","Launch pad","Rocket soot","helipad","soot",57960,397,0],
 ["Luxor","Nile Heritage","Temple avenue","Desert sand","stone","sand",63466,504,0],
 ["Runway 27","Continental Airport","Main runway","Landing rubber","runway","rubber",69496,435,0],
 ["Canyon Dam","Water District","Dam face","Mineral deposits","dam","chalk",76098,621,0],
 ["Ocean Empress","Atlas Cruises","Ship’s bow","Salt and rust","ship","salt",83327,693,0],
 ["Falcon 9","SpaceX recovery crew","Returned booster","Re-entry soot","booster","soot",91243,967,0],
 ["St. Peter’s Basilica","Vatican City","Basilica steps","Foot traffic and stone dust","basilica","chalk",99911,632,0],
 ["Great Pyramid of Giza","Giza Plateau","Pyramid face","Centuries of desert dust","pyramid","sand",109403,992,0]
];
const pi=Math.PI;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const band=(outer,holes=[],y=0)=>({outer,holes,y});
const box=(w,h,x=0,z=0)=>[[x-w/2,z-h/2],[x+w/2,z-h/2],[x+w/2,z+h/2],[x-w/2,z+h/2]];
const oval=(a,b,x=0,z=0,n=64)=>repeat(n,i=>[x+a*Math.cos(2*pi*i/n),z+b*Math.sin(2*pi*i/n)]);
const cut=(w,h,k=1)=>[[-w+k,-h],[w-k,-h],[w,-h+k],[w,h-k],[w-k,h],[-w+k,h],[-w,h-k],[-w,-h+k]];
const slab=(w,h,holes=[])=>[band(box(w,h),holes)];
const ring=(a,b,c,d)=>[band(oval(a,b),[oval(c,d)])];
const row=(n,spacing,fn)=>repeat(n,i=>fn((i-(n-1)/2)*spacing,i));
const twins=(fn)=>[-1,1].map(fn);
function path(len,w,swing,turns){
 const side=s=>repeat(81,i=>[s*w/2+swing*Math.sin(2*pi*turns*i/80),len*(i/80-.5)]);
 return [band([...side(1),...side(-1).reverse()])];
}
function stairs(n,w,d,spread=0){
 return repeat(n,i=>band(box(w+spread*i,i===n-1?1.5*d:d,0,(i-(n-1)*.5)*d+(i===n-1?.25*d:0)),[],.146*(n-i-1)));
}
function cross(a,b,w){
 return [[-w,-b],[w,-b],[w,-w],[a,-w],[a,w],[w,w],[w,b],[-w,b],[-w,w],[-a,w],[-a,-w],[-w,-w]];
}
function deck(a,b,k,side){
 return [[-a,-b+k],[-a+k,-b],[a-k,-b],[a,-b+k],[a,-k],[a+side,-k],[a+side,k],[a,k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k]];
}
function plans(n){
 switch(n){
  case 11:return slab(10,7,[box(7.6,4.55)]);
  case 12:return [band(cut(5,4,.8),twins(s=>oval(1.15,1.15,s*2.1,0)))];
  case 13:return [band([[-5,-4],[5,-4],[5,-3],[3.8,-3],[3.8,3],[5,3],[5,4],[-5,4],[-5,3],[-3.8,3],[-3.8,-3],[-5,-3]],[box(5,6)])];
  case 14:return [band(cut(7,4,.68),twins(s=>box(1,1.9,4.9*s,.65)))];
  case 15:return stairs(6,8,.94,.62);
  case 16:return slab(4.7,15);
  case 17:return [band(cut(6,4.2,1.3),[oval(4.4,2.45)])];
  case 18:return slab(9,15.8);
  case 19:return [band(oval(8,4.6),[oval(5.25,2.5)])];
  case 20:return [band(box(8,9),row(3,2.38,x=>box(1.24,6.85,x,0)))];
  case 21:return [band(cut(5.2,5,.89),twins(s=>box(2.1,4.25,2.28*s,-1)))];
  case 22:return [band([[-6,-4],[6,-4],[6,1],[7.7,4],[-7.7,4],[-6,1]])];
  case 23:return [band(cut(6.5,5.8,1.2),[oval(1.25,1.25,-4,-3)])];
  case 24:return slab(6,12,[box(.46,9)]);
  case 25:return [band(cut(7,6,1.6),twins(s=>box(2.25,7.5,s*4,0)))];
  case 26:return [band([[-7,-4],[-2,-4],[-2,-6],[3,-6],[3,-4],[7,-4],[7,5],[-7,5]])];
  case 27:return [band(cross(5,10,1.75))];
  case 28:return [band(cut(5,8,1.5),row(3,4,z=>oval(.76,.76,0,z)))];
  case 29:return [band([[-7,-7],[7,-7],[7,-4],[1.7,-4],[1.7,9],[-1.7,9],[-1.7,-4],[-7,-4]])];
  case 30:return [band([[-5,-8],[5,-8],[3,8],[-3,8]])];
  case 31:return [band([[-7,-7],[-4.5,-7],[-4.5,3.2],[-1.25,3.2],[-1.25,-5],[1.25,-5],[1.25,3.2],[4.5,3.2],[4.5,-7],[7,-7],[7,6],[-7,6]])];
  case 32:return [band(deck(8,4.2,1.5,2.1))];
  case 33:return stairs(12,6,1,.3);
  case 34:return [band(oval(8.5,6.4),[oval(5.8,3.6,-.25,-.75)])];
  case 35:return [band([[-4,-9],[4,-9],[4,1],[6,5],[6,9],[-6,9],[-6,5],[-4,1]])];
  case 36:return repeat(10,i=>{
   const arc=r=>repeat(41,j=>[r*Math.sin((j-20)*.052),r*Math.cos((j-20)*.052)-10]);
   return band([...arc(6+i),...arc(7+i).reverse()],[],i*.146);
  });
  case 37:return [band(cut(6.7,6.1,1.98),[oval(1.9,1.9)])];
  case 38:return [band(cross(9,10,2.15),[oval(1.38,1.38)])];
  case 39:return slab(10,19.6);
  case 40:return [band(cut(11,7,2.9),[cut(8.4,4.6,2.1)])];
  case 41:return [band(deck(6.4,5.6,1.3,2.8),[oval(2.75,2.75)])];
  case 42:return [band(cut(5.3,8.5,2),[box(2.45,8,0,-1)])];
  case 43:return slab(4.6,33);
  case 44:return [band(cut(8.6,7.4,2.86))];
  case 45:return [band([[-2.6,-12],[2.6,-12],[2.6,5],[5,7],[5,11],[-5,11],[-5,7],[-2.6,5]])];
  case 46:return ring(8,8,5,5);
  case 47:return slab(15,14,row(3,4.6,x=>box(2.62,8.5,x,0)));
  case 48:return ring(8,15,5.4,12.4);
  case 49:return [band([[-3,-14],[3,-14],[3,10],[1,14],[-3,14]])];
  case 50:return [band(deck(8.2,5.3,2.1,3.84),[box(4.8,2.1,-3,-2)])];
  case 51:return [band(cut(8.2,6,1.26),twins(s=>box(3.1,8.65,s*4.9,0)))];
  case 52:return [band([[-4,-12],[4,-12],[4,-4],[6,-4],[6,4],[4,4],[4,12],[-4,12]])];
  case 53:return [band([[-8,-6],[8,-6],[8,4],[3,7],[-5,7],[-8,4]])];
  case 54:return [band(cut(8,5,1),twins(s=>oval(1.69,1.69,s*4,0)))];
  case 55:return slab(12,14,twins(s=>row(3,4,z=>oval(1.42,1.42,s*2.95,z))).flat());
  case 56:return [band(cut(10,6,1),row(4,4.42,x=>oval(1.65,1.65,x,-2)))];
  case 57:return [band([[-7,-10],[7,-10],[7,-7],[1.25,-7],[1.25,6],[7,6],[7,10],[-7,10],[-7,6],[-1.25,6],[-1.25,-7],[-7,-7]])];
  case 58:return [band(cut(7.2,10.2,.85),[box(5,11.3,0,-1)])];
  case 59:return [band(cut(6,12,2.6),[oval(2.93,9.24)])];
  case 60:return [band(cut(15,2.8,.9))];
  case 61:return path(26,5,4.8,1);
  case 62:return [band(cut(9,7,1.8),twins(s=>twins(t=>oval(2.1,2.1,s*4.2,t*3.3))).flat())];
  case 63:return [band(oval(8,8,0,0,8))];
  case 64:return [band(cut(7.2,8,1.72),[oval(2.42,2.42,0,-2)])];
  case 65:return stairs(22,22,.88,.49);
  case 66:return path(22,3.67,3.4,1.5);
  case 67:return [band(cut(10,7,2.3),[oval(3.9,3.9)])];
  case 68:return [band(cut(7,8,.8),[oval(2.3,2.3,0,0,8)])];
  case 69:return slab(13,19,row(3,4,x=>box(2.2,14.2,x,0)));
  case 70:return [band(cut(10,9,3.6),twins(s=>oval(1,1,s*5,0)))];
  case 71:return [band(cut(5,13,2),[oval(2.86,6.74)])];
  case 72:return [band(deck(8,6,1.7,2.36),[box(5.5,5,0,-1)])];
  case 73:return [band([[-9,-6],[7,-6],[10,-2],[10,4],[6,6],[-9,6]])];
  case 74:return slab(4.7,36);
  case 75:return [band(box(16,16),twins(s=>twins(t=>box(5.3,5.3,s*3.95,t*3.95))).flat())];
  case 76:return stairs(14,32,1,.14);
  case 77:return [band([[-10,-6],[2,-6],[10,-1],[10,4],[5,7],[-6,7],[-10,4]])];
  case 78:return [band(oval(9,8,0,0,12),[box(5.32,5.32)])];
  case 79:return [band(cut(10,11,2),twins(s=>twins(t=>box(2,2,s*6,t*6))).flat())];
  case 80:return [band([[-5,-8],[-2,-12],[2,-12],[5,-8],[5,11],[-5,11]],twins(s=>box(2.46,11,s*2.52,1)))];
  case 81:return slab(2.4,38);
  case 82:return repeat(5,i=>band(oval(11+i,8+i),[oval(10+i,7+i)],i*.146));
  case 83:return [band([[-5,-12],[5,-12],[5,-8],[2.3,-8],[2.3,7],[4,7],[4,12],[-4,12],[-4,7],[-2.3,7],[-2.3,-8],[-5,-8]])];
  case 84:return ring(13,10,10,7.3);
  case 85:return stairs(20,11,1,.19);
  case 86:return [band(cut(3.6,12,.73))];
  case 87:return [band([[-9,-3],[-4,-6],[4,-6],[9,-3],[9,4],[-9,4]])];
  case 88:return [band([[-4,-12],[4,-12],[4,0],[6,3],[5,11],[-2,11],[-7,5],[-7,2],[-4,0]])];
  case 89:return [band(cut(4.2,16,2),row(4,6,z=>box(2.2,3.3,0,z)))];
  case 90:return path(37,3.9,2.36,1.7);
  case 91:return [band(cut(9,11,3.72))];
  case 92:return stairs(17,16,1,.88);
  case 93:return [band(deck(9,8,3.4,2.5),[oval(2.25,2.25,0,-2.4)])];
  case 94:return slab(8.2,22,twins(s=>row(6,3.5,z=>oval(.53,.53,s*2.95,z))).flat());
  case 95:return slab(3.1,41);
  case 96:return [band([[-12,-6],[12,-6],[9,6],[-9,6]])];
  case 97:return [band([[-13,-5],[13,-5],[10,3],[6,5],[-9,5]])];
  case 98:return slab(5.2,23);
  case 99:return stairs(28,47,1,.74);
  case 100:return [band([[0,-8],[10,8],[-10,8]])];
 }
}

function inside(loop,x,z){
 let inPoly=false;
 for(let i=0,k=loop.length-1;i<loop.length;k=i++){
  const [a,b]=loop[k],[c,d]=loop[i];
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inPoly=!inPoly;
 }
 return inPoly;
}
export function floorBand(job,x,z){
 return job.bands.find(b=>inside(b.outer,x,z)&&!b.holes.some(h=>inside(h,x,z)));
}
function measure(loop){
 return Math.abs(loop.reduce((sum,[x,z],i)=>{
  const [a,b]=loop[(i+1)%loop.length];return sum+x*b-a*z
 },0)/2);
}
function makeSite([name,client,surface,dirt,material,stain,area,points,total],index){
 const id=index+11,bands=plans(id),elevated=[96,97,98,100].includes(id);
 const scale=Math.sqrt(area/bands.reduce((s,b)=>s+measure(b.outer)-b.holes.reduce((s,h)=>s+measure(h),0),0));
 for(const b of bands)for(const loop of [b.outer,...b.holes])for(const p of loop){p[0]*=scale;p[1]*=scale}
 const all=bands.flatMap(b=>b.outer),xs=all.map(p=>p[0]),zs=all.map(p=>p[1]);
 const bounds=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
 const [x0,x1,z0,z1]=bounds;
 const lip=all.filter(p=>p[1]>z1-.0001);
 const x=lip.reduce((s,p)=>s+p[0],0)/lip.length;
 const start={x,z:elevated?z1:z1+1.07,yaw:0,pitch:elevated?-1.23:-.34};
 const job={id,name,client,surface,dirt,stain,area,points,material,start,bands,bounds,elevated,gum:[]};
 let seed=83*id;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<10000&&job.gum.length<total;i++){
  const x=x0+rnd()*(x1-x0),z=z0+rnd()*(z1-z0);
  const b=floorBand(job,x,z);
  if(b&&[[-.09,0],[.09,0],[0,-.09],[0,.09]].every(([u,v])=>floorBand(job,x+u,z+v)===b)&&
    job.gum.every(([u,v])=>Math.hypot(u-x,v-z)>.36))job.gum.push([x,z]);
 }
 return job;
}
export const laterJobs=contracts.map(makeSite);
