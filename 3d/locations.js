// Each location places its props relative to the measured work edges.
// Furniture in courtyards is confined to the actual openings in the mesh.
export function landmark(env){
 const {T,scene,site,span,box,pole,orb,geo,item,block,wall,slant,tree,bush,label,shop,garage,home,car,lamp,
  planter,bollard,shade,upper,shutter,brick,wood,concrete,steel,road,lawn,roof,green,coal,bone,limits,fixed,pose}=env;
 const [l,r,t,b]=site.bounds,w=r-l,d=b-t,x=(r+l)/2,z=(t+b)/2,n=site.id,pi=Math.PI;
 const has=(...nums)=>nums.includes(n),sides=[-1,1];
 const yard=Math.max(20,span*1.45),s=Math.max(.88,Math.min(30,span/12));
 const water=has(29,30,31,32,33,34,45,59,60,63,71,74,76,77,78,80,81,88,97);
 const desert=has(61,68,70,91,94,100),snow=has(35,42,53);
 const park=has(11,12,13,17,18,19,20,23,25,26,27,37,38,39,46,54,66,67,69,75,79,83,85,86,87,90,92);
 const indoors=has(16,21,27,28,40,55,58,69,89);
 const sea=0x277789,sand=0xd9af78,gold=0xe6ad33,rust=0xab452b,red=0xb2252c,navy=0x233e58,ice=0xe6ecf2;
 const sun=desert?0xe7c599:snow?0xcce1ee:water?0xbcdbe9:indoors?0x555960:0xc5deec;
 scene.background.setHex(sun);scene.fog.color.setHex(sun);
 if(n>40)scene.fog.density*=.49;
 // Paved parking and runway surfaces end at verges or gravel, never a
 // second sheet of unwashable asphalt continuing beneath the same markings.
 const verge=has(14,44,47,49,73,95);
 const base=water?sea:desert?sand:snow?ice:indoors?0x57493f:park||verge?lawn:road;
 if(base.isMaterial)base.map.repeat.set(yard/2,yard/2);
 const groundY=water?-.52:-.025;
 box(base,x,groundY-.16,z,2*yard,.32,2*yard);
 if(water){
  for(let j=0;j<135;j++){
   const px=(fixed()-.5)*yard*1.7,pz=(fixed()-.5)*yard*1.7;
   box(j%2?0x438992:0x6ba1ae,px,groundY,pz,.37*s+fixed()*s,.009,.045*s);
  }
 }
 if(site.elevated){
  limits.splice(0,4,l,r,t,b);
 }else{
  // Short retaining sides under stairs, islands and elevated decks.
  for(const band of site.bands){
   const deep=band.y-groundY;
   if(deep<=0)continue;
   for(const loop of [band.outer,...band.holes])for(let i=0;i<loop.length;i++){
    const [a,u]=loop[i],[c,v]=loop[(i+1)%loop.length];
    box(water?steel:0x9f8e7a,(a+c)/2,(band.y+groundY)/2,(u+v)/2,Math.hypot(a-c,u-v),deep,.005,0,-Math.atan2(v-u,c-a));
   }
  }
 }
 // Fill every cutout to the exact outline of the island, pedestal, drain
 // or pool it represents. Tiered seating already fills the next ring.
 function insert(loop,col,y){
  const path=new T.Shape(loop.map(([a,c])=>new T.Vector2(a,-c)));
  const g=new T.ExtrudeGeometry(path,{depth:y-groundY+.01,bevelEnabled:false});
  g.rotateX(-pi/2);
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:col,roughness:.82}));
  m.position.y=groundY-.01;m.receiveShadow=true;scene.add(m);
 }
 const plan=site.bands[0];
 if(!site.elevated&&site.bands.length===1){
  for(const hole of plan.holes){
   if(has(17,34,71))insert(hole,0x22a1bc,-.012);
   else if(has(13,14,19,48,75,84))insert(hole,0x678040,.028);
   else if(has(21,24,42,58,59,89))insert(hole,0x303536,.009);
   else if(n===40)insert(hole,ice,.036);
   else if(n===28){
    const [a,c]=hole.reduce(([x,z],[u,v])=>[x+u/hole.length,z+v/hole.length],[0,0]);
    const R=Math.abs(hole[0][0]-a);
    pole(wood,a,.71,c,R,1.42);for(const y of [.21,1.16])pole(coal,a,y,c,R,.085);
   }else insert(hole,has(20,25,69)?0x72563d:has(47,50,51,55,62,80)?steel:0x978977,.084);
  }
 }
 // Offset each run outwards. This leaves the full surface accessible and
 // puts curbs, gutters and foundation courses on the other side of the joint.
 function edgeRun(loop,width,height,color,opening=()=>false){
  const winding=Math.sign(T.ShapeUtils.area(loop.map(([u,v])=>new T.Vector2(u,v))));
  for(let i=0;i<loop.length;i++){
   const [a,c]=loop[i],[A,C]=loop[(i+1)%loop.length],dx=A-a,dz=C-c,len=Math.hypot(dx,dz);
   if(!len||opening(a,c,A,C))continue;
   const off=winding*width/(2*len);
   box(color,(a+A)/2+dz*off,(height+groundY)/2,(c+C)/2-dx*off,len,height-groundY,width,0,-Math.atan2(dz,dx));
  }
 }
 if(!site.elevated&&site.bands.length===1){
  const street=(a,c,A,C)=>c===b&&C===b;
  const ends=(a,c,A,C)=>c===C&&(c===b||c===t);
  if(has(14,19,47,53))edgeRun(plan.outer,.18,.096,0xb5ad9e,street);
  if(has(14,19,47)){
   box(road,x,-.038,b+4,w+8,.076,8);
   if(n===14||n===47){
    // A single driveway opening interrupts the street curb.
    const limit=plan.outer.find(p=>p[1]===b)[0],entry=Math.min(3,limit*.55);
    for(const dir of sides)box(0xb5ad9e,dir*(limit+entry)/2,.036,b+.09,limit-entry,.122,.18);
    box(steel,0,.003,b+.08,entry*2,.008,.16);
   }
  }
  if(has(21,22,24,35,49))edgeRun(plan.outer,.17,.012,steel,ends);
  if(has(16,27,28,40,55,58,69))edgeRun(plan.outer,n===16?.25:.14,n===16?.035:.19,n===16?coal:brick,street);
  if(has(12,23,25,26,37,41,64,72,78,79,86,87,91,93,94))edgeRun(plan.outer,.16,.075,0xa19277,street);
  if(has(43,52,57,74,81,89))edgeRun(plan.outer,.23,.049,steel,ends);
 }
 geo.cone=new T.CylinderGeometry(0,1,1,24);
 geo.arch=new T.TorusGeometry(1,.055,6,32);
 const cone=(col,a,y,c,rad,h)=>item('cone',col,a,y,c,rad,h,rad);
 const ring=(col,a,y,c,rad)=>item('arch',col,a,y,c,rad,rad,rad);
 const row=(count,fn)=>{for(let j=0;j<count;j++)fn(j-(count-1)/2,j)};
 const edge=t-1.62;
 const top=Math.max(...site.bands.map(k=>k.y));
 const holes=site.bands[0].holes.map(loop=>{
  const xs=loop.map(p=>p[0]),zs=loop.map(p=>p[1]),u=Math.min(...xs),v=Math.min(...zs),a=Math.max(...xs),c=Math.max(...zs);
  return [(a+u)/2,(v+c)/2,a-u,c-v];
 });
 if(!indoors){
  if(park||snow||desert||water||has(35,41,51,96)){
   row(23,(j,i)=>{
    const a=Math.sin(i*2*pi/23)*yard*.72,c=Math.cos(i*2*pi/23)*yard*.72;
    if(c>b&&a>-yard*.3&&a<yard*.65)return;
    item('leaf',desert?0xb98459:snow?0xa8bcc9:water?0x739699:0x78935c,a,-.5*s,c,yard*.23,(.06+.17*fixed())*yard,yard*.24);
   });
   if(park||snow)for(const dir of sides)row(6,j=>tree(dir*(Math.max(r,-l)+3+fixed()*3),z+j*(d+8)/5,1.1+fixed()));
  }else{
   for(const dir of sides)row(6,(j,i)=>{
    const y=(2+fixed()*4)*s,a=dir*(Math.max(r,-l)+8*s);
    box(upper,a,y/2,z+j*yard*.21,6*s,y,yard*.193);
   });
  }
 }
 if(indoors){
  const h=Math.max(5,.39*span);
  box(brick,x,h/2,t-2,w+5,h,.24);box(roof,x,h+.1,z,w+5,.2,d+6);
  for(const dir of sides)box(brick,x+dir*(w/2+2.3),h/2,z,.25,h,d+6);
  row(7,j=>{
   box(steel,x,h-.23,z+j*d/6,w+5,.37,.19);
   for(const side of sides)box(0xfff8d9,x+side*w*.26,h-.475,z+j*d/6,w*.23,.094,.31);
  });
 }
 const mark=(title,px,y,pz,size=1,c='#16463e')=>label(title,px,y,pz,4*size,.72*size,c);
 const sign=(title,c='#245a4b')=>{
  const a=Math.min(3,s);
  for(const k of sides)pole(steel,k*1.45*a,.89*a,edge,.058*a,1.87*a);
  mark(title,0,1.72*a,edge+.06,a,c);
 };
 if(n===11){
  const [a,c,W,D]=holes[0];wall(0xe5d3a8,a,c,W-.34,D-.34,2.46);
  box(red,a,2.53,c,W,.16,D);
  for(const side of sides)box(0x384954,a+side*W*.29,1.36,c+D/2-.15,W*.25,.91,.1);
  box(0x624635,a,1,c+D/2-.128,.94,2,.111);
  mark('RED ROOF KENNELS',a,2.2,c+D/2-.06,.7,'#90271d');
  row(11,i=>pole(steel,a+i*.44,.53,t-.27,.024,1.08));box(steel,a,1.04,t-.27,4.48,.06,.064);
 }

 // Things seen repeatedly along a route have one physical scale on that site.
 const k=Math.min(s,2.8);
 function truck(a,c,paint=red,K=k){
  box(paint,a,1.2*K,c,2.7*K,1.56*K,5.2*K);
  box(paint,a,2.43*K,c+1.36*K,2.68*K,1.24*K,2.35*K);
  box(navy,a,2.44*K,c+2.57*K,2.45*K,.86*K,.08*K);
  box(steel,a,.66*K,c+2.66*K,2.87*K,.29*K,.21*K);
  box(bone,a,1.49*K,c+2.63*K,1.46*K,.52*K,.106*K);
  for(const u of sides){
   box(ice,a+u*1.04*K,1.44*K,c+2.67*K,.45*K,.31*K,.086*K);
   for(const v of sides)item('pole',coal,a+u*1.29*K,.49*K,c+v*1.58*K,.52*K,.28*K,.52*K,0,0,pi/2);
  }
 }
 function column(a,c,h,col=bone){
  const f=h*.083;pole(col,a,h/2,c,f,h);
  for(const y of [.046,.935])pole(col,a,h*y,c,f*1.43,h*.092);
 }
 function hall(style,sandstone=false){
  const h=Math.max(3,Math.min(46,w*.26)),col=sandstone?0xe0a974:bone;
  const y=top,depth=h*.71;
  box(sandstone?0xaf6c42:brick,0,y+h*.52,t-depth-.91*h,1.05*w,1.05*h,1.81*h);
  for(const u of sides){
   box(col,0,y+(u===1?1.05:.06)*h,t-.46*h,w*1.1,h*.104,h*.91);
   box(col,u*w*.489,y+.61*h,t-.56*h,h*.29,1.27*h,h*.76);
  }
  row(8,(i,j)=>{
   const a=i*w*.122;
   column(a,t-.24*h,h+top,col);
   if(j!==3&&j!==4)box(navy,a,y+.58*h,t-depth+.003,h*.173,.43*h,.042);
  });
  box(coal,0,y+h*.351,t-depth+.05,w*.15,h*.71,.112);
  if(style==='dome'){
   orb(col,0,y+1.08*h,t-depth,w*.226,h*.72,w*.226);
   pole(gold,0,y+1.84*h,t-depth,h*.014,h*.32);
  }else if(style==='temple'){
   for(const u of sides)slant(col,[0,y+h*1.5,t-.15*h],[u*w*.54,y+1.095*h,t-.15*h],h*.19,h*.084);
  }else mark(site.name.toUpperCase(),0,y+h*1.11,t-.034,Math.min(w/6,4));
 }
 function crate(a,c,A,C,h,col=wood,y=0){
  box(col,a,y+h*.5,c,A,h,C);
  for(const u of sides)box(steel,a+u*A*.42,y+h*.5,c,A*.047,h*1.04,C*1.018);
  for(let i=0;i<4;i++)box(0x181d1c,a,y+h*(.16+i*.217),c+C*.503,A*.77,h*.017,.012);
 }
 function crossbar(a,y,c,size){
  const beam=Math.min(.36,.07*size);
  box(steel,a,y,c,size,beam*1.25,beam);
  for(const u of sides)box(steel,a+u*(size-beam)/2,y/2,c,beam,y,beam);
 }
 function container(a,c,A,C){
  for(let i=0;i<3;i++)crate(a,c,A*.91,C*.935,A*.64,[rust,navy,0x648066][(i+n)%3],i*A*.65);
 }
 function pierPost(a,c,y=0){
  pole(wood,a,y+.39,c,.116*k,1.59*k);pole(bone,a,y+.39+.79*k,c,.123*k,.106*k);
 }
 function waterLine(){
  for(const dir of sides)row(7,j=>pierPost(dir*(w/2+.23*k),z+j*d*.157));
 }
 function fountain(a,c,size){
  pole(bone,a,.13*size,c,size,.26*size);
  pole(sea,a,.264*size,c,size*.93,.022*size);
  pole(bone,a,.652*size,c,.118*size,.91*size);
  for(let j=0;j<3;j++)pole(0xded1b3,a,(.55+j*.29)*size,c,(.56-j*.145)*size,.09*size);
  orb(gold,a,1.25*size,c,.121*size);
 }
 function parasol(a,c,size){
  pole(wood,a,1.06*size,c,.048*size,2.14*size);
  cone(red,a,2.26*size,c,1.37*size,.62*size);
  pole(wood,a,.72*size,c,.55*size,.075*size);
  for(const u of sides)pole(green,a+.69*size*u,.4*size,c,.213*size,.15*size);
 }
 function ship(a,c,size){
  box(navy,a,.37*size,c,1.8*size,.96*size,4.38*size);
  box(ice,a,.96*size,c,1.85*size,.24*size,4.42*size);
  box(bone,a,1.34*size,c-.57*size,1.31*size,.83*size,1.85*size);
  box(navy,a,1.58*size,c+.37*size,1.22*size,.32*size,.058*size);
  pole(steel,a,2.14*size,c-.92*size,.045*size,2.82*size);
  box(red,a+.21*size,3.29*size,c-.92*size,.46*size,.24*size,.031*size);
 }
 function terminal(title){
  const col=n%2?red:navy;
  const width=plan.outer.filter(p=>p[1]===t).reduce((m,[a])=>Math.max(m,Math.abs(a)),0)*2;
  const bay=width/3,threshold=n===32?edge:t-.20;
  row(3,(i,j)=>shop(i*bay,threshold,bay,j===1?title:['CAFE','', 'MARKET'][j],col,j===1?'#173844':'#8f4725'));
  if(n!==32)box(coal,0,.025,t-.10,width,.06,.20);
 }
 if(n===11){
  for(const side of sides)for(const j of [-1,1])bush(side*(w/2+.424),j*1.55,.422,0xf8c66a);
  label('RECEPTION',0,1.44,holes[0][3]*.5-.052,.76,.216);
  box(0xaa8755,.36,1,holes[0][3]*.5-.04,.092,.175,.049);
 }
 if(n===12){
  terminal('TWO SLICES');
  for(const [a,c,A] of holes){
   pole(brick,a,.19,c,A*.496,.38);bush(a,c,A*.35,0xf5d168);
   block(a,c,A*.64,A*.64);
  }
  for(const dir of sides)parasol(dir*(r+1.5),-.9,1);
 }
 if(n===13||n===19||n===23){
  wall(brick,0,t-4,w*1.62,5,4.7);
  row(11,i=>box(navy,i*w*.133,2.65,t-1.43,w*.115,1.45,.16));
  box(steel,0,1.32,t-1.34,2.15,2.64,.21);
  mark(site.name.toUpperCase(),0,3.967,t-1.29,1.27);
  if(n===13||n===19){
   const [a,c,A,D]=holes[0];
   if(n===13)box(lawn,a,0,c,A-.08,.008,D-.08);else pole(lawn,a,.008,c,Math.min(A,D)*.46,.024);
   bush(a,c,.55,0xf07153);tree(a,c,.97);lamp(l-.6,0);
   truck(r+2,0,0xedb333,.98);
   box(0xe2a424,r+2,2.19,-.84,2.61,.69,3.32);
   row(6,j=>box(coal,r+.68,2.19,-.88+j*.492,.054,.51,.386));
  }else for(const dir of sides)crossbar(dir*(r+1),2.61,-2,1.56);
 }
 if(n===14){terminal('HIGHWAY PLAZA');for(const [a,c,A,D] of holes){box(lawn,a,0,c,A*.97,.069,D*.96);tree(a,c,.68)}
  for(const dir of sides){
   box(road,dir*(r+1.49),-.034,b-2.38,2.54,.067,4.76);
   car(dir*(r+1.48),b-2.38,dir===1?red:navy);
  }
 }
 if(n===15){
  shop(0,t-.20,w,'REGENT',red,'#83211a',top);
  box(coal,0,top/2,t-.10,w,top,.20);
  box(0xebc679,0,top+3.3,t-1.04,w*.91,1.21,1.83);
  mark('REGENT   •   TONIGHT',0,top+3.3,t-.11,1.62,'#6d1e18');
  row(21,j=>orb(0xfff1ad,j*w*.042,top+2.76,t-.081,.054));
  for(const u of sides)box(0x76232b,u*(r+.41),1.6,0,.167,3.22,d);
 }
 if(n===16){
  row(4,j=>{
   for(let m=0;m<4;m++)row(m+1,p=>{
    const a=j*w/4+p*.205,c=t-.17-.205*m;
    orb(bone,a,.14,c,.081,.146,.081);pole(red,a,.269,c,.039,.094);orb(bone,a,.336,c,.064);
   });
   box(coal,j*w/4,2.19,t-1.31,w*.237,.85,.445);
   label('LUCKY LANES',j*w/4,2.19,t-1.078,w*.208,.39,'#243466');
  });
 }
 if(has(17,34,71,86)){
  if(holes.length){
   const [a,c,A,D]=holes[0];
   for(const u of sides)pole(steel,a+u*.31,.44,c+D*.48,.033,.97);
  }
  if(n!==86)for(const side of sides)row(3,j=>parasol(side*(r+1.51*k),j*d*.33,k));
  if(n===71){ship(-w,0,w*.16);box(ice,0,5,t-8,w*.54,10,15);row(10,j=>box(navy,j*w*.044,7,t-.46,w*.029,2,.15))}
  if(n===86)hall('dome');
 }
 if(n===18)for(const dir of sides){
  const c=dir*(d/2+.64);
  pole(steel,0,1.659,c,.063,3.317);box(bone,0,2.934,c,1.7,1.018,.104);
  box(red,0,2.874,c-dir*.065,.65,.482,.021);
  item('arch',rust,0,2.708,c-dir*.426,.227,.227,.221,pi/2);
  for(const u of sides)row(6,j=>pole(steel,u*(r+.367),1.59,j*d*.198,.039,3.18));
 }
 if(n===20||n===69){
  for(const [a,c,A,D] of holes){
   wall(wood,a,c,A*.95,D*.991,.42*k);
   row(10,j=>bush(a,c+j*D*.093,Math.min(A*.4,1.2),j%2?0xedab48:0xa84c60));
  }
  for(const u of sides)row(7,j=>{
   const px=u*(r+.64),pz=j*d/6,ht=2.99*k;
   pole(steel,px,ht/2,pz,.055*k,ht);
   slant(bone,[px,ht,pz],[0,ht+w*.193,pz],.081*k);
   box(green,px,ht*.62,pz,w*.015,.08*k,d*.164);
  });
  sign('GLASSHOUSE');
 }
 if(n===21||n===22||n===24){
  const bays=n===22?3:2;
  const face=plan.outer[1][0]-plan.outer[0][0];
  wall(brick,0,t-1.73,w+2,3,4.9);
  row(bays,i=>garage(i*(face/bays),t-.224,face/bays*.84));
  box(coal,0,.025,t-.1,face,.055,.2);
  mark(n===22?'FIRE STATION 42':site.name.toUpperCase(),0,3.53,t-.01,1.35,'#752d23');
  for(const u of sides)bollard(u*(r+.58),0);
  if(n===21)for(const [a,c,A,D] of holes){car(a,c,red);block(a,c,A,D)}
  if(n===22){truck(r+1.91,0);box(bone,r+1.91,3.22,0,.93,.155,6.26)}
  if(n===24){row(3,j=>crossbar(0,3.69,j*d*.35,w+1.1))}
 }
 if(has(25,26,27,28,32)){
  if(n===25)for(const [a,c,A,D] of holes){
   wall(wood,a,c,A*.84,D*.96,.82);
   row(11,(j,i)=>box(i%2?red:bone,a,2.288,c+j*D/11,A*1.07,.19,D/11));
   for(const u of sides)pole(wood,a,1.185,c+u*D*.432,.063,2.314);
   row(28,(j,i)=>orb(i%3?0xcc421f:0x91a433,a+.33*Math.sin(i),.917,c+j*D*.032,.127));
  }
  if(n===26){for(const u of sides)row(5,j=>tree(u*(r+1.95),z+j*d*.21));sign('OLD MILL ORCHARD')}
  if(n===27)for(const u of sides)for(const v of sides)row(3,j=>wall(wood,u*w*.32,v*d*.309+j*d*.121,w*.213,d*.105,1.36));
  if(n===28)for(const u of sides)row(5,j=>{
   const px=u*(r+.85),pz=z+j*d*.195;
   pole(wood,px,.71,pz,.66,1.42);for(const y of [.21,1.16])pole(coal,px,y,pz,.682,.096);
  });
  if(n===32){ship(l-3.4,z,1.94);terminal('SHELLFISH')}
  if(n!==27)row(6,j=>crate(j*w*.153,t-.795,1.11,1.15,.861,wood));
 }
 if(has(29,30,31,33,45)){
  waterLine();ship(l-4*k,z,1.95*k);ship(r+3.85*k,z-.4*d,1.8*k);
  if(n===33){
   const a=t-4.4;pole(bone,0,7.5,a,2.18,15);pole(red,0,8,a,2.198,3.94);
   pole(coal,0,15,a,2.81,.45);pole(0xffdd84,0,16.1,a,1.54,1.95);cone(red,0,17.7,a,2.5,1.62);
  }
  if(n===45)ship(0,t-15,5.6);
 }

 function arches(a,c,H,W,num,levels){
  for(let j=0;j<levels;j++)row(num,i=>{
   const dx=a+i*W;
   pole(bone,dx,H*j+H/2,c,W*.12,H);
   box(sand,dx,H*(j+.973),c,W*1.016,H*.14,W*.43);
  });
 }
 function fountainTree(){for(const [a,c,A,D] of holes)fountain(a,c,.462*Math.min(A,D))}
 function stadium(){
  row(5,j=>{
   const a=Math.min(w,d)*.057;
   box(0x56493d,j*w*.223,top+a*1.86,t-1-a,a*.86,a*3.75,a*1.4);
  });
  box(navy,0,top+w*.16,t-1-w*.145,w*1.16,w*.32,w*.086);
  mark(site.name.toUpperCase(),0,top+w*.202,t-.1*w-1,w*.18);
 }
 function train(a){
  row(6,(i,j)=>{
   const c=z+i*d/6;
   box(j%2?0x923d2d:steel,a,1.74*k,c,2.38*k,2.88*k,d*.163);
   box(bone,a,2.24*k,c,2.418*k,.17*k,d*.163);
   row(5,m=>box(navy,a,2.57*k,c+m*d*.028,2.448*k,.497*k,d*.023));
   for(const side of sides)box(steel,a+side*.743*k,.082,c,.093*k,.21,d/6);
  });
 }
 function aircraft(a,c,K=1){
  orb(ice,a,1.8*K,c,1.26*K,1.27*K,9.6*K);
  box(0xd7d9d2,a,1.7*K,c,16*K,.24*K,2.02*K);
  box(0xb8bfbf,a,2.02*K,c-7.62*K,6.3*K,.22*K,1.43*K);
  box(red,a,3.286*K,c-7.49*K,.207*K,3.45*K,2.011*K,.28);
  for(const dir of sides){
   orb(steel,a+dir*3.57*K,1.182*K,c+K,.664*K,.66*K,1.321*K);
   orb(coal,a+dir*3.57*K,1.182*K,c+2.1*K,.457*K,.447*K,.157*K);
   row(11,j=>orb(navy,a+dir*1.217*K,2.123*K,c+j*.67*K,.108*K,.143*K,.14*K));
   pole(coal,a+.79*K*dir,.38*K,c,.196*K,.86*K);
  }
 }
 function tank(a,c,R,H,col){
  pole(col,a,H/2,c,R,H);orb(col,a,H,c,R,R*.39,R);
  for(const y of [.12,.49,.87])pole(steel,a,H*y,c,R*1.012,.042*H);
  pole(steel,a,H+R*.45,c,R*.119,R*.3);
 }
 function rocket(a,c,H){
  pole(bone,a,H*.44,c,.041*H,.88*H);
  cone(bone,a,H*.93,c,.041*H,.14*H);
  for(const f of [.13,.646,.75])pole(coal,a,H*f,c,.0417*H,H*.043);
  const tx=a+H*.103;
  box(steel,tx,H*.427,c,H*.069,H*.86,H*.069);
  row(6,(i,j)=>box(rust,tx-H*.063,(j+1)*H*.129,c,.149*H,.015*H,.082*H));
 }
 if(n===35){home(0,t-.2,10,6,0x986843);box(wood,0,.025,t-.1,10,.055,.2);row(5,j=>tree(j*2.6,-d*.64,1.25));mark('ALPINE LODGE',0,2.45,t+.11)}
 if(n===36||n===84)stadium();
 if(n===37){const A=holes[0][2];for(let j=0;j<4;j++)item('arch',j%2?rust:gold,0,A*.57,0,A*.442,A*.442,A*.43,j*.56,j*.942,.34);hall('modern')}
 if(n===38){fountainTree();hall('temple');row(6,j=>tree(w*.27+j*w*.04,z+d*.28,1.21))}
 if(n===39){
  for(const u of sides)for(const v of sides)lamp(u*(r+.439),v*d*.45);
  row(9,j=>pole(green,j*w*.134,2.03,t-.99,.071,4.06));
  box(0x265347,x,1.321,t-.95,1.06*w,2.65,.058);mark('CENTRE COURT',0,1.774,t-.89,1.34);
 }
 if(n===40||n===84||n===82){
  const [a,c,A,D]=holes[0];
  if(n===82)item('pole',sand,a,.032,c,A*.495,.11,D*.49);
  row(54,(_,j)=>{
   const angle=pi*2*j/54,C=Math.cos(angle),S=Math.sin(angle);
   const px=a+A*.44*C,pz=c+D*.442*S,H=n===82?6:1.08;
   if(n===82)column(px,pz,H);else box(j%3?bone:red,px,.592,pz,A*.052,H,.23,0,-angle-pi/2);
  });
  if(n===82)for(const u of sides)arches(0,u*(d/2+6),9,w/22,21,3);
 }
 if(n===41){
  const radius=w*.51,py=radius*1.15;
  ring(rust,0,py,0,radius);pole(steel,0,py/2,0,.39,py);
  row(14,(_,i)=>{
   const a=i*pi/7,A=radius*Math.cos(a),B=py+radius*Math.sin(a);
   slant(bone,[0,py,0],[A,B,0],.127);box([red,gold,navy][i%3],A,B-.56,0,1.46,1.28,1.43);
  });
  for(const u of sides)slant(steel,[0,py,0],[u*w*.14,0,0],.34);
 }
 if(n===42){crossbar(0,8,t-1.7,w);
  for(const u of sides)slant(coal,[0,8,t],[u*w,16,b*1.6],.077);
  box(red,0,2.28,0,holes[0][2]*.78,3.61,5);box(navy,0,2.74,0,holes[0][2]*.8,1.53,5.1);sign('GLACIER PASS')}
 if(n===43||n===52||n===89){
  train(l-1.72*k);
  if(n!==43)train(r+1.72*k);
  for(const [a,c,A,D] of holes)crossbar(a,4.68,c,A*.72);
  mark(site.name.toUpperCase(),0,3.15,edge,k);
  row(5,j=>crossbar(x,5,j*d*.217,w+1.5));box(roof,x,5.37,0,w+2,.14,d*.99);
 }
 if(has(44,73,88,95)){
  const K=Math.min(5,w/18);
  aircraft(0,t-11*K,K);
  for(const side of sides){
   if(n===88||n===73)row(3,j=>aircraft(side*(r+8*K),j*d*.293,K*.76));
   else row(11,j=>pole(0xfacc51,side*(r+.85),.228,j*d/11,.125,.48));
  }
  if(n===95){pole(ice,l-24,14,0,4,28);pole(navy,l-24,31,0,8,6)}
 }
 if(n===46){
  const R=holes[0][2]*.44;
  pole(bone,0,R*.36,0,R,R*.72);orb(ice,0,R*.72,0,R);
  box(coal,0,1.41*R,.528*R,.253*R,.487*R,.626*R,-.62);
 }
 if(n===47||n===80)for(const h of holes)container(...h);
 if(n===48){
  const [a,c,A,D]=holes[0];item('pole',lawn,a,.009,c,A*.496,.048,D*.497);
  for(const u of sides)row(3,j=>lamp(u*(r+.786),j*d*.29));
  sign('BANKED OVAL');
 }
 if(n===49){
  row(9,(i,j)=>{
   wall(j%2?navy:rust,r+3,z+i*d/9,5,d*.105,3.68);
   label('PIT '+(j+1),r+2.91,3.17,z+i*d/9+d*.056,3.53,.68);
   box(steel,l-.4,.74,z+i*d/9,.54,1.52,d/9);
  });
  crossbar(x,5,edge,w+1.24);mark('GRAND PRIX',0,5,edge+.579,1.71,'#942e1e');
 }
 if(n===50||n===61||n===53){
  truck(r+4.6,z,gold,2.53);
  for(const dir of sides)row(4,(i,j)=>cone(n===53?ice:0xb66a37,dir*(r+w*.22),w*.129,i*d*.28,w*.206,w*(.52+j*.071)));
  sign(site.name.toUpperCase());
 }
 if(n===51)for(const [a,c,A,D] of holes)row(6,(i,j)=>row(3,(_,q)=>item('pole',wood,a+i*A/6,(q+.5)*A*.142,c,A*.074,D*.951,A*.074,pi/2)));
 if(n===54){
  for(const [a,c,A] of holes){
   const h=A*2.55;pole(ice,a,h/2,c,A*.105,h);orb(ice,a,h,c,A*.185);
   row(3,(_,j)=>slant(bone,[a,h,c+A*.135],[a+h*.77*Math.cos(j*pi*2/3),h+h*.77*Math.sin(j*pi*2/3),c+A*.135],A*.068));
  }
 }
 if(has(55,56,62))for(const [a,c,A] of holes)tank(a,c,A*.467,A*(n===56?2.71:1.245),n===55?0xc87c41:0xcbd5d5);
 if(n===57||n===58)for(const side of sides){
  row(4,j=>tank(side*(r+3.4),j*d*.249,3.14,8,n===57?steel:rust));
  if(n===58)for(let i=0;i<5;i++)box(i%2?0xfe721c:coal,0,.65,i*3-6,holes[0][2]*.75,1.46,2.89);
  slant(steel,[side*(r+3.51),6,t],[side*(r+3.51),6,b],1);
 }
 if(n===59)ship(0,0,Math.min(holes[0][2]*.35,holes[0][3]*.15));
 if(n===60){row(13,j=>box(concrete,j*w*.079,1.76,t-2,3.27,3.69,3.1));waterLine()}
 if(n===63){tank(r+7,0,6,15,rust);waterLine()}
 if(n===64||n===93){
  const [a,c,A]=holes[0];rocket(a,c,A*3.36);
  for(const u of sides)crossbar(u*w*.33,w*.28,edge,3.34*k);
 }

 if(n===65||n===85||n===99){hall(n===85?'temple':'dome');if(n===99)for(const u of sides)arches(u*w*.37,edge,14,6,18,2)}
 if(n===66){
  row(13,(j,i)=>{
   const a=(i%2?1:-1)*(r+1.47),c=j*d/13;
   pole(steel,a,.94,c,.24,1.88);box(gold,a,2.09,c,.87,.76,.87);cone(coal,a,2.88,c,.92,.88);
   tree(a+(i%2?3.3:-3.3),c,2.5);
  });
  for(const u of sides)pole(red,u*6,5.6,t-5,.59,11.28);
  for(const y of [9,11])box(red,0,y,t-5,18,.63,.96);
 }
 if(has(67,68,70,75)){
  if(n===75)for(const [a,c,A,D] of holes){box(lawn,a,.23,c,A*.94,.49,D*.94);fountain(a,c,A*.35)}
  else fountainTree();
  if(n===70)hall('dome',true);else arches(0,edge,8,w/12,13,n===68?2:1);
  if(n===68)for(const dir of sides)row(10,j=>column(dir*(r+3),j*d/10,9,sand));
 }
 if(n===72){const [a,c,A,D]=holes[0];box(upper,a,13,c,A*.93,26,D*.96);for(const u of sides)box(steel,u*(r+.29),.6,0,.16,1.2,d)}
 if(n===74||n===81){
  const color=n===81?rust:steel,h=w*(n===81?3.6:1.85);
  for(const u of sides){
   const a=u*(r+w*.044+.04);box(color,u*(r+.145),.68,0,.289,1.42,d);
   for(const v of sides){
    box(color,a,h*.44,v*d*.28,w*.088,h*1.135,w*.14);
    row(3,(_,j)=>box(color,0,h*(.4+.23*j),v*d*.28,2*Math.abs(a),h*.051,w*.079));
   }
   const line=q=>[a,h*(.26+.71*Math.sin(q*pi/.56)**2),q*d];
   row(64,j=>{slant(color,line(j/64-.008),line(j/64+.008),.28);if(Math.floor(j)%2===0)slant(color,[a,1,j*d/64],line(j/64),.112)});
  }
 }
 if(n===76){for(const side of sides)row(5,i=>lamp(side*(r+1),i*d*.2));arches(0,edge,12,9,21,2)}
 if(n===77){
  for(let j=0;j<5;j++)item('leaf',ice,(j-2)*w*.16,w*.046,t-w*.25,w*.14,w*(.177+j*.042),w*.198,-.28,.14,-.49);
  box(0x997660,0,3,t-.126*w,w,6,w*.248);
 }
 if(n===78||n===92){
  const c=n===78?0:t-12,U=Math.min(w,d)*.11;
  const verdigris=n===78?0x579484:bone;
  box(0x867057,0,top+U*.51,c,U*1.4,U,U*1.38);
  cone(verdigris,0,top+2.23*U,c,U*.434,2.55*U);
  orb(verdigris,0,top+3.44*U,c,.238*U,.315*U,.24*U);
  if(n===92)box(verdigris,0,top+2.98*U,c,3.6*U,.24*U,.31*U);
  else{
   slant(verdigris,[0,top+2.48*U,c],[-.68*U,top+4.26*U,c],U*.167);
   orb(gold,-.68*U,top+4.37*U,c,.097*U,.19*U,.12*U);
   row(7,j=>slant(verdigris,[0,top+3.55*U,c],[.446*U*Math.sin(j*.51),top+U*(3.58+.41*Math.cos(j*.51)),c],U*.063));
  }
 }
 if(n===79){
  for(const [a,c,A] of holes){
   const H=w*1.33;
   const p=u=>[a*(1-u)**2,u*H,c*(1-u)**2];
   for(let j=0;j<17;j++){
    const u=j/17,q=(j+1)/17;
    slant(0x615349,p(u),p(q),A*(.41*(1-u)+.061));
    if(j%2===0&&j<11)slant(steel,p(u),[-p(q)[0],p(q)[1],p(q)[2]],.58);
   }
   for(const u of [.232,.446])box(steel,0,H*u,0,Math.abs(p(u)[0])*2.55,3,Math.abs(p(u)[2])*2.55);
  }
 }
 if(n===83){
  row(5,j=>{
   const h=w*(.71-.187*Math.abs(j));
   for(let q=0;q<8;q++)box(0x79705d,j*w*.176,h*(q+.5)/8,t-w*.122,w*(.17-q*.014),h/8,w*(.18-q*.015));
  });
 }
 if(n===87){
  item('leaf',0x877f76,0,20,t-62,141,70,58);
  row(4,(j,i)=>{
   const a=j*29,c=t-30,h=43-i*2;
   orb(0xa89e91,a,h,c,15,21,12);orb(0x998d7d,a,h,c+11,3.1,7,5);
   for(const u of sides)orb(0x6f685d,a+u*5,h+4,c+10,3.6,1.56,1.69);
   box(0x786857,a,h-8,c+10,8.4,.813,1.1);
  });
 }
 if(n===90){
  for(const u of sides)for(let j=0;j<=80;j++){
   const [a,c]=site.bands[0].outer[u===1?j:161-j];
   const [A,C]=site.bands[0].outer[u===1?Math.min(80,j+1):161-Math.min(80,j+1)];
   slant(brick,[a+u,1,c],[A+u,1,C+.01],1.46,2);
   if(j%2)box(brick,a+u*1.1,2.46,c,1.5,1.1,2.9);
  }
  hall('temple',true);
 }
 if(n===91){
  for(const u of sides)row(8,i=>item('leaf',0xb76a43,u*w*.76,14,i*d*.151,w*.23,43+fixed()*31,.177*d));
  hall('temple',true);
 }
 if(n===94)for(const [a,c,A] of holes)column(a,c,A*3.49,sand);
 if(has(96,97)){
  // Return the sides of the dam and bow from the exact washable face.
  const rim=plan.outer.map(([px,pz])=>pose(site,px,pz));
  const depth=n===96?d*.55:d*.46;
  const verts=[];
  rim.forEach((p,i)=>{
   const q=rim[(i+1)%rim.length],back=([a,h,c])=>[a,h,c-depth];
   verts.push(...p,...q,...back(q),...p,...back(q),...back(p));
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();
  const surround=new T.Mesh(g,new T.MeshStandardMaterial({color:n===96?0x897f6e:navy,side:T.DoubleSide}));
  surround.receiveShadow=true;scene.add(surround);
 }
 if(n===96){
  for(const side of sides)row(6,j=>item('leaf',0x856954,side*(r+35),17,j*52,57,74+fixed()*90,68));
  for(const u of sides)tank(u*w*.32,b-76,13,218,concrete);
 }
 if(n===97){
  const h=d;
  box(ice,0,h+12,b-27,w*.64,24,52);
  for(let q=0;q<4;q++)box(navy,0,h+2+q*5,b-.86,w*.648,2.1,.84);
  for(const u of sides)pole(red,u*w*.15,h+37,b-20,14,47);
 }
 if(n===98){const R=w/(2*pi);cone(bone,0,d+R*1.31,0,R,R*2.62);pole(coal,0,-.15,0,R*1.15,.239);
  for(const u of sides)box(steel,u*R*2.1,d*.267,-R*2.6,R*.48,d*.56,R*.48)}
 if(n===100){
  const h=d*Math.sin(.906),c=b-d*Math.cos(.906);
  const peak=[0,h,c],back=2*c-b;
  for(const [p,q] of [[[r,0,b],[r,0,back]],[[r,0,back],[l,0,back]],[[l,0,back],[l,0,b]]]){
   const g=new T.BufferGeometry().setFromPoints([p,q,peak].map(a=>new T.Vector3(...a)));
   g.computeVertexNormals();scene.add(new T.Mesh(g,new T.MeshStandardMaterial({color:sand,side:T.DoubleSide})));
  }
  geo.pyramid=new T.CylinderGeometry(0,1,1,4);
  for(let i=0;i<3;i++)item('pyramid',0xc8a070,r+176+i*188,81-i*16,-140+i*92,198-i*32,162-i*32,198-i*32);
 }
}
