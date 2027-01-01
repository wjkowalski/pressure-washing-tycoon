"use strict";
// One row per contract. The area is a game scale, not a surveyed measurement.
// Location reputation is a property of the client site, independent of job order.
// Local, established business, premium property, destination, world landmark.
const locationsByTier=[
 [1,1,1,1,2,1,2,1,1,1],
 [1,2,2,2,3,2,2,1,2,2],
 [1,2,2,1,2,2,2,2,2,2],
 [3,2,3,3,3,3,3,3,3,3],
 [3,3,3,3,2,4,2,3,4,2],
 [2,2,2,3,2,2,3,2,3,3],
 [2,2,3,4,4,4,4,4,3,4],
 [3,3,3,4,4,4,5,5,5,3],
 [5,5,5,4,5,5,5,4,3,5],
 [5,5,4,5,4,4,4,5,5,5]
].flat();
const locationNames=['Local','Established','Premium','Destination','World landmark'];
const locationWeight=[1,1.35,2,3,4];
const locations=`Ortiz Bodega|Rosa Ortiz|Sidewalk|Gum and street grime|concrete|gum|5
Cedar Lane|Nora Bell|Garden path|Moss between stones|stone|moss
Alder Street|June Ellis|Driveway|Tyre marks and grit|concrete|rubber
Mill Road|Dante Ruiz|Garage apron|Old oil spills|concrete|oil
Dawn Bakery|Anika Roy|Front step|Flour paste and grease|stone|food
Spin Cycle|Marvin Hill|Laundry landing|Powder and gum|tile|chalk|4
Briar Florist|Lou Kim|Shop patio|Compost and pollen|brick|mud
Spoke & Saddle|Keira Bell|Repair bay|Chain grease|metal|oil
Taco Stop|Pablo León|Lunch pitch|Salsa and frying oil|concrete|food|3
The Corner Chair|Ben Cooper|Barbershop stoop|Footprints and gum|steps|gum|7
Red Roof Kennels|Ana Phelps|Dog run|Muddy paw prints|tile|mud
Two Slices|Mina Rossi|Pizza terrace|Tomato stains|brick|food|3
Sugar Cone|Fran Li|Ice cream patio|Melted sherbet|tile|berry
Highway Diner|Al Benson|Parking bays|Engine oil|road|oil
Regent Cinema|Casey Wells|Marquee steps|Gum and spilled cola|steps|gum|9
Lucky Lanes|Marie Lang|Approach boards|Lane oil and scuffs|wood|rubber
Maple Pool|Toby Banks|Pool surround|Algae and sunscreen|pool|algae
The Backcourt|Riverside Club|Street court|Shoe marks|court|rubber
Route Seven|East End Transit|Bus turnaround|Diesel soot and gum|road|soot|6
Glasshouse Row|Vera Fields|Nursery walk|Loam and moss|brick|moss
Wrench Works|Ray Porter|Workshop floor|Transmission fluid|metal|oil
Station 42|Chief Harris|Engine apron|Ash and rubber|concrete|soot
Rocket Park|City Recreation|Playground|Crushed berries|court|berry|5
The Wash Bay|Asha Bains|Drainage apron|Soap scale|tile|chalk
Sunday Market|Traders Guild|Market square|Fruit and grease|stone|food|6
Old Mill Orchard|Lin Family|Packing yard|Fermented apples|wood|berry
Eastfield Stables|Marta Grey|Stable aisle|Dried manure|brick|mud
Barrel House|Elena Vale|Cellar floor|Red wine|tile|berry
Lobster Point|North Wharf Co-op|Pier boards|Fish oil and salt|wood|salt
Slipway Seven|Bayside Boatyard|Launch ramp|Barnacle residue|concrete|algae
Harbour Light|Quay Marina|Floating dock|Bird droppings|wood|chalk
Shellfish Market|Frank Doyle|Unloading slab|Oyster residue|stone|salt
North Beacon|Jules Waters|Keeper’s steps|Spray and mildew|steps|moss
Coral Sands|Sun Coast Hotels|Pool terrace|Sunscreen and sand|pool|sand
Alpine Lodge|Summit Inns|Arrival ramp|Winter road salt|stone|salt
Hillside Theatre|Festival Society|Terraced seating|Soda and gum|steps|gum|10
Gallery Square|Museum of Form|Sculpture court|City soot|tile|soot
College Green|Eastbrook College|Quadrangle|Leaves and gum|brick|moss|7
Centre Court|Lawn Tennis Club|Practice court|Shoe scuffs|tennis|rubber
Polar Arena|Ice Sports Centre|Rink concourse|Skate grime|tile|rubber|6
Big Dipper|Atlas Amusements|Ride platform|Cotton candy and gum|metal|berry|8
Glacier Pass|Silverpeak Lifts|Gondola deck|Snowmelt and grit|wood|salt
Union Terminal|Central Rail|Platform edge|Brake dust|concrete|soot|5
Coastal Airfield|Harbour Aviation|Boarding stand|Fuel and rubber|road|oil
Island Crossing|Coast Ferries|Boarding ramp|Salt corrosion|metal|salt
Star Hill|Astronomy Society|Observation deck|Red dust|stone|sand
Pier 19|Ocean Cargo|Container yard|Hydraulic fluid|road|oil
Banked Oval|Cycling Federation|Track boards|Tyre scuffs|wood|rubber
Grand Prix|Circuit Stewards|Pit lane|Burnt rubber|road|rubber
Earth Movers|West Cut Civil|Plant yard|Clay and oil|metal|mud
Tall Pines|River Sawmill|Sorting deck|Resin and sawdust|wood|sand
Freight Junction|Western Rail|Service apron|Axle grease|concrete|oil
Winter Reserve|County Roads|Salt depot|Hardened brine|road|salt
Northwind Farm|Wind Cooperative|Turbine foundations|Mud and pollen|concrete|mud
Copper Kettle|Valley Brewery|Brewhouse floor|Malt and yeast|tile|food
Prairie Exchange|Grain Collective|Silo apron|Grain dust|concrete|chalk
Steam Fields|Geothermal Works|Service catwalk|Mineral scale|metal|chalk
Iron Quarter|North Foundry|Casting hall|Furnace soot|brick|soot
Dry Dock 12|Anchor Shipyard|Keel platform|Rust and seaweed|metal|algae
River Headworks|Cascade Power|Spillway crest|Mineral streaks|concrete|salt
Red Rock Quarry|Stoneworks Ltd|Haul road|Crushed stone dust|road|sand
Tank Farm|Peninsula Refining|Maintenance deck|Heavy oil|metal|oil
Ocean Platform|Atlantic Drilling|Helipad|Crude oil and salt|helipad|oil
Orbital Works|Propulsion Lab|Test stand|Exhaust deposits|metal|soot
Opera Square|City Opera|Grand staircase|Foot traffic and gum|steps|gum|12
Kyoto Garden|Temple Keepers|Lantern walk|Wet moss|stone|moss
Roman Fountain|Piazza Trust|Fountain terrace|Calcium scale|tile|chalk
Marrakesh Court|Medina Trust|Glazed courtyard|Sand drifts|mosaic|sand
Crystal Gardens|Royal Conservatory|Glasshouse aisle|Soil and algae|brick|algae
Jaipur Palace|Palace Estate|Sandstone court|Monsoon mud|stone|mud
Ocean Voyager|Blue Line Cruises|Lido deck|Salt and sunscreen|pool|salt
Skyline Plaza|Metropolitan Towers|Roof terrace|Airborne soot|tile|soot
Cargo International|Air Freight Authority|Heavy cargo ramp|Jet exhaust|road|soot
Atlantic Span|Harbour Bridges|Bridge deck|Salt and tyre marks|road|salt
Grand Parterre|Château Grounds|Fountain walk|Algae and fallen fruit|mosaic|algae
Westminster|River District|Embankment steps|Silt and gum|steps|mud|6
Sydney Harbour|Performance Trust|Opera forecourt|Salt and gull stains|stone|salt
Liberty Island|Harbour Monuments|Pedestal plaza|Copper runoff|stone|algae
Champ de Mars|Paris Exhibitions|Tower esplanade|Soot and gum|tile|soot|8
Pacific Titan|World Freight|Cargo deck|Rust and grease|metal|oil
Golden Gate|Bay Crossing|Pedestrian deck|Salt fog|road|salt
The Colosseum|Arena Conservators|Ancient terraces|Limestone dust|steps|sand
Angkor Wat|Temple Estate|Processional path|Tropical moss|stone|moss
Championship Bowl|National Stadium|Upper concourse|Food and gum|concrete|food|14
The Acropolis|Athens Heritage|Marble approach|Windblown dust|steps|chalk
Taj Mahal|Agra Gardens|Reflecting pool|Algae and silt|pool|algae
Mount Rushmore|Monument Park|Viewing terrace|Pine resin|stone|mud
Carrier Group|Fleet Services|Flight deck|Landing marks|helipad|rubber
Tomorrow Station|Maglev Network|Transit platform|Brake residue|metal|soot
The Great Wall|Mountain Pass Trust|Rampart walk|Moss and mud|brick|moss
Petra|Canyon Museum|Treasury courtyard|Red sand|stone|sand
Corcovado|Rio Parks|Summit terraces|Tropical growth|steps|algae
Cape Launch Site|Launch Operations|Launch pad|Rocket soot|helipad|soot
Luxor|Nile Heritage|Temple avenue|Desert sand|stone|sand
Runway 27|Continental Airport|Main runway|Landing rubber|runway|rubber
Canyon Dam|Water District|Dam face|Mineral deposits|dam|chalk
Ocean Empress|Atlas Cruises|Ship’s bow|Salt and rust|ship|salt
Falcon 9|SpaceX recovery crew|Returned booster|Re-entry soot|booster|soot
St. Peter’s Basilica|Vatican City|Basilica steps|Foot traffic and stone dust|basilica|chalk
Great Pyramid of Giza|Giza Plateau|Pyramid face|Centuries of desert dust|pyramid|sand`.split('\n');
const assetPath=name=>'assets/'+name+'.webp';
const panorama=['local','county','regional','industrial','world','icons'];
const jobs=locations.map((line,i)=>{
 const [street,client,surface,soil,material,stain,gum]=line.split('|');
 const area=[4,8,13,18][i]||Math.round(18*1.095**(i-3));
 const tier=locationsByTier[i]-1;
 const elevated=[95,96,97,99].includes(i);
 const difficulty=1+(elevated?.5:0)+(material==='steps'?.1:0)+(gum?.1:0)+
   (stain==='oil'?.25:['moss','algae','soot','rubber','salt'].includes(stain)?.1:0);
 const points=Math.max(1,Math.round(Math.sqrt(area/4)*locationWeight[tier]*difficulty));
 const art=assetPath(i<4?['bodega','cedar','alder','mill'][i]:i<94?panorama[Math.floor((i-4)/15)]:i<98?'giants':i===98?'rome':'giza');
 const slot=i<4||i>=98?-1:i<94?(i-4)%15:i-94;
 const rect=i<4?[[-100,-120,1812,1280],[-492,-403,2520,1795],[-483,-365,2520,1714],[-269,-389,2050,1723]][i]:
  i<94?[-490,-380,2516,1784]:[0,0,1536,1024];
 const tap=[[1338,107],[1326,-119],[1317,116],[1579,-100]][i];
 const crop=slot<0?[0,0,1536,1024]:i<94?[slot%3*512+4,Math.floor(slot/3)*204.8+4,504,197]:[slot%2*768+3,Math.floor(slot/2)*512+3,762,506];
 return {street,client,surface,soil,material,stain,gum:Number(gum)||0,area,tier,points,difficulty,elevated,art,rect,tap,crop};
});

// Keep a choice of contracts open as the business grows. Prestige from a
// more ambitious contract can move the next introduction forward.
let threshold=0;
jobs.forEach((job,i)=>{
 if(i===1)threshold=jobs[0].points;
 if(i>=5)threshold+=jobs[i-4].points;
 job.required=threshold;
});

// Site plans, keyed by the job number. Coordinates are percentages of the
// paving grid. Inner loops are unwashable islands (planting beds, pools, etc.).
const plans = {
 2:'M20 0 L96 0 C95 27 60 31 67 52 Q74 73 99 100 L14 100 C0 81 1 60 11 41 Q31 20 20 0 Z',
 3:'M0 0 L100 0 100 36 Q100 45 90 45 L68 45 Q58 45 58 56 L58 100 0 100 Z',
 4:'M10 0 L90 0 90 16 100 27 100 74 86 74 86 100 14 100 14 74 0 74 0 27 10 16 Z',
 5:'M14 0 L86 0 86 42 100 42 Q96 100 50 100 Q4 100 0 42 L14 42 Z',
 6:'M0 0 L100 0 100 34 76 34 76 100 38 100 38 65 0 65 Z',
 7:'M0 24 Q0 0 18 0 L80 0 Q100 0 100 24 L100 100 0 100 Z M55 46 Q55 25 72 25 Q89 25 89 46 Q89 67 72 67 Q55 67 55 46 Z',
 8:'M0 0 L41 0 41 49 59 49 59 0 100 0 100 83 84 100 16 100 0 83 Z',
 9:'M0 0 L50 0 50 20 100 20 100 63 80 63 80 100 0 100 Z',
 10:'M24 0 L76 0 76 27 88 27 88 63 100 63 100 100 0 100 0 63 12 63 12 27 24 27 Z',
 11:'M23 0 L77 0 Q100 0 100 33 L100 67 Q100 100 77 100 L23 100 Q0 100 0 67 L0 33 Q0 0 23 0 Z',
 12:'M0 0 L100 0 100 100 73 100 73 40 27 40 27 100 0 100 Z',
 13:'M0 0 L85 0 Q100 0 100 18 L100 43 Q54 43 54 100 L0 100 Z',
 14:'M0 0 L100 0 100 56 86 56 86 100 66 100 66 56 42 56 42 100 22 100 22 56 0 56 Z',
 15:'M0 0 L100 0 100 28 85 28 85 48 70 48 70 100 30 100 30 48 15 48 15 28 0 28 Z',
 16:'M0 0 L20 0 20 33 26 33 26 0 47 0 47 33 53 33 53 0 74 0 74 33 80 33 80 0 100 0 100 100 0 100 Z',
 17:'M0 0 L100 0 100 100 0 100 Z M22 22 L78 22 Q86 22 86 36 L86 63 Q86 78 78 78 L22 78 Q14 78 14 63 L14 36 Q14 22 22 22 Z',
 18:'M7 0 L93 0 100 11 100 89 93 100 7 100 0 89 0 11 Z',
 19:'M0 100 L0 49 C0 13 26 0 50 0 C82 0 100 18 100 49 L100 100 72 100 72 54 C72 27 28 27 28 54 L28 100 Z',
 20:'M0 0 L28 0 50 33 72 0 100 0 68 59 68 100 32 100 32 59 Z',
 21:'M0 15 L30 15 30 0 70 0 70 15 100 15 100 100 66 100 66 65 34 65 34 100 0 100 Z',
 22:'M0 0 L100 0 100 32 74 86 74 100 26 100 26 86 0 32 Z',
 23:'M2 33 C2 2 35 0 51 17 C77 0 100 14 99 43 C100 78 77 100 50 96 C20 100 0 66 2 33 Z',
 24:'M0 0 L100 0 100 100 0 100 Z M17 42 L83 42 83 58 17 58 Z',
 25:'M0 19 L19 19 19 0 81 0 81 19 100 19 100 81 81 81 81 100 19 100 19 81 0 81 Z',
 26:'M0 0 L100 0 100 24 69 24 69 45 88 45 88 100 22 100 22 60 0 60 Z',
 27:'M0 0 L100 0 100 24 68 24 68 76 100 76 100 100 0 100 0 76 32 76 32 24 0 24 Z',
 28:'M0 0 L100 0 100 100 0 100 Z M15 17 L32 17 32 78 15 78 Z M68 17 L85 17 85 78 68 78 Z',
 29:'M0 0 L100 0 100 33 65 33 65 100 35 100 35 33 0 33 Z',
 30:'M0 0 L68 0 100 100 32 100 Z',
 31:'M0 0 L100 0 100 25 32 25 32 42 87 42 87 65 32 65 32 100 0 100 Z',
 32:'M0 0 L66 0 66 29 100 29 100 100 47 100 47 69 0 69 Z',
 33:'M0 0 L100 0 100 100 54 100 54 70 31 70 31 39 0 39 Z',
 34:'M0 0 L100 0 100 100 0 100 Z M14 40 C8 11 48 10 59 26 C74 42 94 40 85 68 C75 96 45 82 42 66 Q17 66 14 40 Z',
 35:'M0 0 L38 0 38 30 100 30 100 100 62 100 62 67 0 67 Z',
 36:'M0 0 L100 0 Q99 91 50 100 Q1 91 0 0 Z M28 14 Q50 65 72 14 Z',
 37:'M8 0 L92 0 100 100 0 100 Z M50 17 L72 50 50 83 28 50 Z',
 38:'M0 0 L100 0 100 100 0 100 Z M15 16 L40 16 40 39 15 39 Z M60 16 L85 16 85 39 60 39 Z M15 61 L40 61 40 84 15 84 Z M60 61 L85 61 85 84 60 84 Z',
 39:'M0 0 L100 0 100 84 77 84 77 100 23 100 23 84 0 84 Z',
 40:'M0 0 L77 0 Q100 0 100 39 L100 100 65 100 65 55 Q65 36 49 36 L0 36 Z',
 41:'M50 0 C117 0 117 100 50 100 C-17 100 -17 0 50 0 Z',
 42:'M0 14 L14 0 78 0 100 32 100 100 25 100 25 63 0 63 Z',
 43:'M0 0 L100 0 100 52 60 52 60 100 39 100 39 52 0 52 Z',
 44:'M0 0 L67 0 100 48 81 100 16 100 0 75 Z',
 45:'M0 0 L31 0 80 59 100 59 100 100 69 100 21 41 0 41 Z',
 46:'M50 0 Q100 0 100 45 Q100 78 67 78 L67 100 33 100 33 78 Q0 78 0 45 Q0 0 50 0 Z',
 47:'M0 0 L100 0 100 100 0 100 Z M14 18 L57 18 57 37 14 37 Z M43 63 L86 63 86 82 43 82 Z',
 48:'M27 0 L73 0 C109 0 109 100 73 100 L27 100 C-9 100 -9 0 27 0 Z M30 30 L70 30 C86 30 86 70 70 70 L30 70 C14 70 14 30 30 30 Z',
 49:'M0 0 L58 0 58 16 100 16 100 45 42 45 42 100 0 100 Z',
 50:'M0 0 L100 0 100 72 80 100 0 100 Z M18 18 L42 18 42 66 18 66 Z',
 51:'M0 0 L100 0 100 35 75 35 75 65 100 65 100 100 0 100 0 65 25 65 25 35 0 35 Z',
 52:'M0 0 L34 0 34 18 66 18 66 0 100 0 100 69 75 69 75 100 25 100 25 69 0 69 Z',
 53:'M0 0 L100 0 100 100 66 100 Q50 35 34 100 L0 100 Z',
 54:'M0 50 Q0 0 28 0 L72 0 Q100 0 100 50 Q100 100 72 100 L28 100 Q0 100 0 50 Z M50 23 C73 23 73 77 50 77 C27 77 27 23 50 23 Z',
 55:'M0 0 L100 0 100 100 0 100 Z M27 20 C44 20 44 67 27 67 C10 67 10 20 27 20 Z M73 33 C90 33 90 80 73 80 C56 80 56 33 73 33 Z',
 56:'M0 0 Q20 58 40 0 L60 0 Q80 58 100 0 L100 100 0 100 Z',
 57:'M0 0 L100 0 100 23 27 23 27 39 100 39 100 100 0 100 0 77 73 77 73 60 0 60 Z',
 58:'M0 0 L100 0 100 100 0 100 Z M28 23 L72 23 72 43 51 43 51 78 28 78 Z',
 59:'M35 0 L65 0 100 41 100 76 76 76 76 100 24 100 24 76 0 76 0 41 Z',
 60:'M0 0 Q50 70 100 0 L100 54 Q50 128 0 54 Z',
 61:'M0 0 L39 0 C39 47 97 25 100 100 L61 100 C61 59 3 87 0 0 Z',
 62:'M0 0 L100 0 100 40 77 40 77 100 0 100 Z M18 21 L57 21 57 68 18 68 Z',
 63:'M22 0 L78 0 100 24 100 76 78 100 22 100 0 76 0 24 Z',
 64:'M0 0 L100 0 100 43 80 43 80 100 57 100 57 43 43 43 43 100 20 100 20 43 0 43 Z',
 65:'M29 0 L71 0 71 22 89 22 89 49 100 49 100 100 58 100 58 66 42 66 42 100 0 100 0 49 11 49 11 22 29 22 Z',
 66:'M56 0 L94 0 C93 36 9 48 84 100 L34 100 C-24 44 58 31 56 0 Z',
 67:'M11 0 L89 0 Q100 0 100 17 L100 83 Q100 100 89 100 L11 100 Q0 100 0 83 L0 17 Q0 0 11 0 Z M50 18 C83 18 83 82 50 82 C17 82 17 18 50 18 Z',
 68:'M0 0 L100 0 100 100 0 100 Z M41 18 L59 18 59 37 77 37 77 63 59 63 59 82 41 82 41 63 23 63 23 37 41 37 Z',
 69:'M0 0 L100 0 100 100 0 100 Z M12 17 L40 17 40 35 12 35 Z M60 40 L88 40 88 60 60 60 Z M12 65 L40 65 40 83 12 83 Z',
 70:'M21 0 L79 0 100 50 79 100 21 100 0 50 Z M32 32 L68 32 68 68 32 68 Z',
 71:'M0 18 Q50 -15 100 18 L100 100 0 100 Z M28 32 Q50 16 72 32 L72 68 Q50 84 28 68 Z',
 72:'M0 0 L100 0 100 100 0 100 Z M15 20 L49 20 49 79 15 79 Z M69 54 L86 54 86 79 69 79 Z',
 73:'M18 0 L82 0 82 18 100 39 100 100 0 100 0 39 18 18 Z',
 74:'M25 0 L75 0 75 26 100 52 100 100 0 100 0 52 25 26 Z',
 75:'M0 0 L100 0 100 100 0 100 Z M20 50 C20 15 45 15 50 37 C55 15 80 15 80 50 C80 85 55 85 50 63 C45 85 20 85 20 50 Z',
 76:'M0 0 L100 0 100 100 46 100 46 80 30 80 30 61 15 61 15 35 0 35 Z',
 77:'M0 0 L100 0 100 100 0 100 Z M19 61 Q50 0 81 61 L81 76 19 76 Z',
 78:'M50 0 L100 50 50 100 0 50 Z M38 38 L62 38 62 62 38 62 Z',
 79:'M0 0 L23 0 23 28 77 28 77 0 100 0 100 100 77 100 77 72 23 72 23 100 0 100 Z',
 80:'M14 0 L86 0 100 30 100 100 0 100 0 30 Z M32 27 L68 27 68 69 32 69 Z',
 81:'M0 0 L27 0 50 48 73 0 100 0 68 65 100 100 65 100 50 80 35 100 0 100 32 65 Z',
 82:'M0 0 L100 0 100 100 0 100 Z M17 19 Q50 69 83 19 L83 48 Q50 99 17 48 Z',
 83:'M0 0 L100 0 100 100 0 100 Z M18 13 L36 13 36 87 18 87 Z M64 13 L82 13 82 87 64 87 Z',
 84:'M0 0 L100 0 100 100 0 100 Z M12 27 L36 27 36 71 12 71 Z M45 27 L55 27 55 71 45 71 Z M64 27 L88 27 88 71 64 71 Z',
 85:'M0 0 L100 0 100 100 0 100 Z M12 31 L31 31 31 69 12 69 Z M69 31 L88 31 88 69 69 69 Z',
 86:'M0 0 L100 0 100 100 0 100 Z M35 9 L65 9 65 91 35 91 Z',
 87:'M0 0 L100 0 100 64 82 64 Q50 132 18 64 L0 64 Z',
 88:'M5 0 L70 0 70 20 96 20 100 79 80 79 80 100 0 100 0 70 16 65 Z',
 89:'M0 0 L100 0 100 100 0 100 Z M14 28 L86 28 86 43 14 43 Z M14 57 L86 57 86 72 14 72 Z',
 90:'M0 0 L27 0 27 15 73 15 73 0 100 0 100 42 81 42 81 77 97 77 97 100 3 100 3 77 19 77 19 42 0 42 Z',
 91:'M0 0 L100 0 100 100 0 100 Z M9 17 L26 17 26 43 9 43 Z M74 17 L91 17 91 43 74 43 Z M39 66 L61 66 61 82 39 82 Z',
 92:'M0 0 L100 0 100 43 76 43 76 67 63 67 63 100 37 100 37 67 24 67 24 43 0 43 Z M38 12 L62 12 62 31 38 31 Z',
 93:'M12 0 L88 0 100 20 100 80 88 100 12 100 0 80 0 20 Z M14 29 L26 29 26 71 14 71 Z M74 29 L86 29 86 71 74 71 Z',
 94:'M16 0 L84 0 84 18 100 18 100 82 84 82 84 100 16 100 16 82 0 82 0 18 16 18 Z M23 31 L36 31 36 69 23 69 Z M64 31 L77 31 77 69 64 69 Z'
};

const totalPrestige=jobs.reduce((sum,job)=>sum+job.points,0);

// Washable boundaries in the original aerial photographs, in source pixels.
// The even-odd outlines exclude buildings, planted islands, water and fixtures.
function mapSheet(name,columns,ids,paths){
 const width=1536/columns,height=1024/columns;
 ids.forEach((n,i)=>{
  const x=Math.round(i%columns*width)+3,y=Math.round(Math.floor(i/columns)*height)+3;
  jobs[n-1].map={image:assetPath(name),crop:[x,y,Math.round(width)-6,Math.round(height)-6],outline:paths[n]};
 });
}
mapSheet('blocks',3,[11,5,14,6,2,23,17,19,3],{
 11:'M63 42H458L460 308H63Z M94 67H426L428 242 416 263 415 280H291V264H224V280H104V260L94 242Z',
 5:'M515 99L551 118 560 117 743 220Q775 233 806 216L1021 49 1021 69 844 236 868 249Q782 297 699 250L714 242 515 117Z',
 14:'M1027 78H1533V125L1517 142 1504 85 1472 83 1459 106 1471 155Q1494 176 1518 154L1533 166V275L1517 211 1485 202 1471 220 1486 283Q1504 302 1533 287V338H1027V282Q1063 304 1072 277L1090 215 1050 197 1027 215V133L1036 151Q1062 174 1097 156L1111 104 1095 83 1066 81 1048 102 1038 134 1027 115Z',
 6:'M68 635L479 408 509 393V478L499 481 499 445 466 459 462 497 223 679H90L88 661Z',
 2:'M515 469C568 492 605 528 669 524C744 526 793 451 872 426Q945 398 1021 425L1021 487Q943 453 858 509C772 568 728 603 640 595Q587 590 515 545Z',
 23:'M1092 401L1457 398 1466 422 1525 624 1044 624Z',
 17:'M42 864 C43 783 110 721 186 739 Q238 752 282 737 C393 708 460 774 454 866 C446 965 378 1002 291 988 Q235 971 181 983 C95 987 41 941 42 864 Z M99 859C100 804 143 771 196 788 Q234 803 275 785C355 749 413 815 393 878C382 925 338 953 274 925Q231 907 191 923C141 939 96 902 99 859Z',
 19:'M539 884C518 807 593 758 687 757H878C991 757 1054 875 985 933L949 946 958 972 590 973 594 934 560 925 555 904Z M618 852C620 824 645 822 649 815L648 790 685 789 699 811H748L755 785 793 779 804 810H860L865 786 903 791 909 814C946 822 951 889 882 887H669Q612 889 618 852Z M790 916H919L933 960 927 968H789Z',
 3:'M1234 793L1372 792 1385 942H1533V967H1390L1407 989H1206L1224 967H1027V943H1228L1232 839H1165L1169 790H1190L1187 820H1233Z'
});
mapSheet('district',3,[4,7,8,9,12,18,29,13,22],{
 4:'M4 3H77L90 24 145 46 149 51 194 77 200 83 251 108 255 119 320 158 322 184 369 211 393 209 402 220 455 239 508 266V337H276L50 120 52 84 4 42Z',
 7:'M574 34L594 13H771L784 27V89H940L960 107 963 300 943 320H590L569 300Z M600 45L607 31H727V27H745L757 48V104L769 117H921L937 133V277L926 289H606L594 277Z',
 8:'M1027 303C1103 258 1237 261 1277 211C1304 181 1266 142 1405 102C1508 74 1378 38 1447 25L1483 25C1432 45 1557 87 1442 127C1296 170 1438 218 1252 285Q1104 322 1090 337H1027Z',
 9:'M42 681Q64 624 113 560Q140 522 72 510L63 501 206 445 209 417 254 403 258 418 299 430 C386 394 498 434 501 501 C500 598 298 616 257 529 Q181 550 162 681Z M331 433C332 414 385 415 382 437C377 462 332 460 331 433Z M409 459C407 428 468 434 464 461C461 486 403 482 409 459Z M302 484C299 456 358 454 355 483C350 512 300 511 302 484Z M392 519C390 486 458 485 454 518C452 553 393 548 392 519Z',
 12:'M534 469L576 427 580 389 628 386 636 408 697 399 703 385H884L896 409 940 413 951 389 971 390 981 449 1004 463V590L966 611 961 649 926 675H588L570 651 568 611 532 581Z M601 525A68 68 0 1 0 737 525A68 68 0 1 0 601 525Z M813 525A65 68 0 1 0 943 525A65 68 0 1 0 813 525Z',
 18:'M1074 410H1462L1482 472 1461 469 1450 438 1438 468 1424 477 1435 486 1452 498 1464 480 1487 485 1489 535 1501 539 1522 655H1474L1454 634 1414 646 1414 655H1046Z',
 29:'M34 707H201L202 714 211 714 211 706H470L480 748H294V740H287V760L291 1020H221V749H27Z',
 13:'M515 706H690V686H857V706H1020V734H515Z M538 858H634Q713 858 715 927V1020H670V934Q670 904 637 904H553Z M828 1020V928Q829 857 902 857H1020V905H903Q865 906 868 936V1020Z M636 741H713L710 855H633Z M827 741H894L904 855H829Z M720 878H819V944H719Z',
 22:'M1055 779H1077L1082 785 1086 775H1187V783H1195V775H1210V784H1217V776H1338V782H1349V777H1358V783H1367V776H1406L1429 867 1447 900 1512 898 1514 843 1532 879V1020H1027V855L1046 821 1027 817V793H1044Z'
});
mapSheet('neighbourhoods',4,[10,15,16,20,21,24,25,26,27,28,30,31,32,33,34,35],{
 10:'M4 4H14L21 21 36 20 42 38 56 35 94 54 84 58 87 76 104 75 107 69 198 110 208 104 251 127 247 149 267 157 276 145 306 154 381 94 381 156 310 253H4Z',
 15:'M473 66Q570 74 678 66L680 76 694 87 696 96 712 104 727 117 746 130 765 141V253H387V140L409 128 426 117 443 108 452 95 462 86 471 76Z',
 16:'M771 66L816 4H1103L1149 69V253H771Z',
 20:'M1290 3H1388L1505 253H1193Z',
 21:'M187 259H278L283 268 289 271 284 293 321 298 320 320 293 325 332 334 349 302 356 331 332 374 302 380 302 389 373 387 373 380 352 374 381 325V509H3V423L31 409 68 368 61 349 82 342 78 332 119 282 146 283 161 261Z',
 24:'M452 269H714L743 508H409Z M484 372H670V387H484Z',
 25:'M883 259H1027L1040 285 1070 287 1083 304 1082 327 1127 372 1149 369 1149 385 1124 386 1106 428 1126 509H800L813 452 793 407 790 386 771 381 771 377 796 379 820 341 835 335 831 313 839 290 869 292Z',
 26:'M1242 259H1351V278H1494L1493 332 1509 351 1518 417 1486 419 1478 509H1201L1210 430 1168 426 1172 384 1195 370 1204 304 1181 298 1178 283 1240 284Z',
 27:'M140 515H246L355 765H40Z',
 28:'M547 548H608L628 566 643 565 644 603 686 636 681 651 696 666 703 695 759 765H402L450 695 459 662 505 608 513 598 511 562Z',
 30:'M771 696L865 583 1098 631 1109 765H771Z',
 31:'M1207 515H1287V541H1487L1485 555 1502 560 1503 562H1289V660H1507L1503 678H1290V765H1158L1188 571H1155V557H1191Z',
 32:'M36 776L106 798 120 804 229 835 252 841 360 871 381 877V1020H96L102 999 84 948 60 946 50 866 45 837 62 826 55 800 42 791Z',
 33:'M573 817Q707 810 710 860Q644 933 745 1020H478Q486 952 575 892Q651 843 573 817Z',
 34:'M824 791L849 785 851 779 910 785 991 780 1036 790 1100 783 1148 832V938L1121 969 1081 980 1093 1013 1033 1012 1011 990 988 1013 833 1011 848 965 813 990 801 947 771 938V840L789 819 794 791Z M826 821H1095L1108 961H812Z',
 35:'M1199 910Q1203 883 1276 861L1340 840 1318 861C1244 912 1353 949 1391 918Q1487 877 1412 837L1411 826Q1505 826 1517 881L1454 937 1436 977 1528 1020H1298Q1199 973 1199 910Z'
});
mapSheet('venues',4,[36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51],{
 36:'M19 164C-7 82 102 26 190 23C310 23 380 93 368 152L340 180 373 209 355 237 287 210 267 217Q189 273 120 220L49 239 50 205 16 197Z',
 37:'M389 14L457 46 523 13 498 3H594L764 68V150L689 251H477L503 230 429 170 439 150 404 112 394 70 387 67Z M532 125C540 83 573 54 605 43Q653 27 647 76L629 91Q683 126 638 161C587 191 528 159 532 125Z',
 38:'M808 28H847L950 105H975L1078 28H1107V38H1091L990 116V140L1094 217V234L975 151H947L844 222 837 208 931 137V116L832 40H808Z',
 39:'M1177 18H1511V242H1176Z',
 40:'M157 259H170Q146 398 330 509H111Q-64 345 157 259Z',
 41:'M416 378C410 318 467 292 510 281L529 305Q508 326 526 357C548 391 609 361 590 316L580 305 597 280C738 312 744 463 575 475C470 481 421 427 416 378Z',
 42:'M862 314H944V335H959V314H985L1136 508H928L860 481 855 475 839 471 835 404 848 375 846 362 858 353Z',
 43:'M1297 259H1339V281L1352 285 1353 357 1361 357 1361 259H1397L1483 509H1216Z',
 44:'M31 515L281 515 306 533 303 547 328 556 337 538 349 553 371 582 372 604 381 633V765H4V581L39 578 38 572 12 572Z',
 45:'M512 566H639L706 700 764 732V765H418Z',
 46:'M958 548Q921 656 1017 646Q1072 637 1066 561C1160 599 1188 697 1014 744L980 765H912L918 737C765 678 819 567 958 548Z',
 47:'M1277 515H1411L1428 565 1470 565 1488 615 1522 617 1467 634 1465 679 1481 765H1181L1204 675 1195 630 1215 603 1228 569 1216 555 1270 550Z',
 48:'M7 896C7 837 76 793 163 793H222C305 793 377 838 377 895S314 1001 221 1001H161C71 1001 7 960 7 896Z M67 892C67 852 113 831 167 831H222C277 831 318 855 318 892S276 952 213 952H166C110 952 67 932 67 892Z',
 49:'M594 771H725L692 1020H397Z',
 50:'M909 771H1094L1095 806 1109 819 1148 820V859L1132 853 1114 827 1126 869 1149 883 1148 914 1126 923 1134 983 1148 978V1020H771V970L823 940 807 906 790 915 775 878 771 874V846L821 876 866 850 856 826 815 812 817 803 873 829 916 811Z',
 51:'M1209 771L1219 795 1270 801 1364 773 1389 785 1381 832 1532 916 1510 921 1489 950 1483 972 1495 993 1455 1016 1422 1020H1285L1232 940 1215 936 1183 895 1155 883V871L1187 863 1204 858 1237 851 1233 818 1208 802 1188 799Z'
});
mapSheet('works',4,[52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67],{
 52:'M142 3H245L366 253H32Z',
 53:'M388 146L457 123 455 100 545 74 526 49 587 59 702 51 704 75 764 80V146Q600 206 636 252H388Z',
 54:'M927 27V75C890 105 914 157 975 147L991 163 1008 153 994 129Q1014 95 982 73V26C1131 52 1162 230 963 241C794 244 761 58 927 27Z',
 55:'M1321 4H1382L1421 94 1446 156 1493 253H1199L1259 156 1287 90Z',
 56:'M121 320H291L280 373 314 428 318 475 365 509H65L111 470 110 405 124 367Z',
 57:'M580 312H596L761 508H513Z',
 58:'M944 292L999 287 991 267 1028 276 1094 282 1130 300 1148 303V509H771V462L825 426 822 404 877 371 911 360 946 340Z',
 59:'M1265 316H1426L1532 495V509H1156V499Z',
 60:'M293 516H314L164 765H29L190 625 195 600Z',
 61:'M624 522C367 541 730 596 517 665L388 748V765H604C661 672 838 612 584 555Q560 548 632 525Z',
 62:'M847 550Q857 613 992 620Q1084 593 1078 520L1132 597 1124 612 1144 620 1147 649C1119 782 880 815 789 686L806 619 821 620 832 566Z',
 63:'M1251 534H1436L1473 705H1211Z',
 64:'M4 902L38 879 43 859 98 861 102 871 150 871 161 857 235 856 245 871 285 871 294 857 344 865 375 893 381 894V1020H4Z M176 873H216L258 1002H127Z',
 65:'M405 929Q455 909 465 849H679Q700 906 749 934Q566 977 405 929Z',
 66:'M996 839C806 872 1074 883 831 951L790 1020H1042C977 921 1163 924 1004 866Q988 859 1033 846Z',
 67:'M1250 773L1262 809 1272 807 1277 791 1263 772H1425L1430 803 1449 808 1455 791 1457 775 1527 855 1511 885 1516 903 1532 904 1507 964 1481 997 1469 1000 1464 1020H1247L1244 1001 1215 994 1210 1011 1160 945 1156 906 1176 904 1169 874 1155 878 1161 847Z M1257 886C1258 843 1298 820 1326 818L1342 786 1366 817C1443 833 1453 932 1350 959Q1265 955 1257 886Z'
});
mapSheet('destinations',4,[68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83],{
 68:'M134 75H252L278 103 290 113 314 155 329 179 346 191 380 253H56L93 168 89 141Z',
 69:'M627 105C680 139 544 123 497 252H697Q650 170 688 125Q685 116 627 105Z',
 70:'M771 193L818 139 838 148 855 104 948 66 1010 69 1079 85 1063 183 1149 209V253H771Z',
 71:'M1156 113L1266 62 1267 36Q1480 66 1532 192V253H1199L1156 180Z M1205 131Q1203 110 1287 84L1398 132Q1412 146 1349 209Q1324 232 1248 169L1235 173 1231 156Z',
 72:'M6 390L77 362 95 375 11 409 40 465 70 456 114 509H304L350 473 355 486 381 462V437L325 403 344 382 266 326 256 329 231 320 254 354 257 366 278 398 198 450 137 387 179 370 159 322Z',
 73:'M387 340L474 319 482 325 510 311 492 307 565 294 574 314 606 309 594 293 663 277 696 284 765 269V509H387Z',
 74:'M771 421L985 259H1149V277L936 509H771Z',
 75:'M1319 308H1371L1378 360H1393V370H1533V401H1428V420H1388L1404 509H1289L1304 419H1282L1260 403H1156V370H1294V362H1312Z',
 76:'M80 516L370 699 381 700V765H4V619L91 575Z',
 77:'M389 697L428 687 435 633 495 592 509 605 637 584 716 576 760 606 389 704Z',
 78:'M895 568L871 706H1028L1012 579 1117 657 1122 677 1085 692 1081 755 1053 765H866L801 677 819 606Z',
 79:'M1241 549L1439 547 1456 591 1441 601 1447 620 1480 651 1480 672 1493 673 1483 703 1494 765H1188L1202 745 1171 720 1156 709V680H1203L1216 618 1238 611 1226 595Z',
 80:'M155 772H201L369 1021H4V894L166 846Z',
 81:'M422 1020L724 787H736L719 1020Z',
 82:'M824 1021C755 873 976 793 1149 786V843Q978 858 985 950L991 1021Z',
 83:'M1341 872H1361L1531 1021H1156V1008Z'
});
mapSheet('monuments',4,[84,85,86,87,88,89,90,91,92,93,94],{
 84:'M154 29L187 29 248 52 309 93 367 126 381 159V252H4V242Q177 121 154 29Z',
 85:'M389 183L516 113 569 92 707 87 765 139V252H389Z',
 86:'M931 10H986L1000 252H922Z',
 87:'M1156 161L1226 141 1271 131 1344 115 1422 117 1532 149V252H1156Z',
 88:'M183 260H247L381 509H4V500L87 381 72 375 95 346 139 345 158 314 169 286Z',
 89:'M389 431L572 337 581 344 594 349 617 365 674 397 677 408 695 405 764 462V508H389Z',
 90:'M1071 293L1080 292 1055 319 1018 340Q1012 395 1109 509H849L972 353 1018 341Z',
 91:'M1204 366H1490L1532 398V509H1155V398Z',
 92:'M4 718L67 641 69 607 202 578 317 605 336 655 381 734V765H339L279 740 257 704 229 703 256 765H104L142 691 129 692 91 737 4 757Z',
 93:'M397 711L434 558 447 538H627L629 547 679 547 674 596 634 609 657 672 702 684 712 701 735 701 742 676 764 687V754H432V716Z M525 632A50 40 0 1 0 625 632A50 40 0 1 0 525 632Z',
 94:'M953 560H993L1149 710V765H773V710Z'
});
Object.assign(jobs[2],{"surface":"Driveway and sidewalk"});
Object.assign(jobs[3],{"surface":"Workshop service alley"});
Object.assign(jobs[4],{"street":"Willow Crescent","client":"Parkside Residents","surface":"Corner sidewalk","soil":"Leaves and street grime"});
Object.assign(jobs[5],{"street":"Spin Cycle","surface":"Strip mall sidewalk"});
Object.assign(jobs[6],{"street":"Rosewood Close","client":"Lou Kim","surface":"Whole-house walkway"});
Object.assign(jobs[7],{"surface":"Lakeside bike trail"});
Object.assign(jobs[8],{"surface":"Food truck plaza"});
Object.assign(jobs[9],{"surface":"Corner steps"});
Object.assign(jobs[10],{"surface":"Kennel perimeter walk"});
Object.assign(jobs[11],{"surface":"Courtyard around planters"});
Object.assign(jobs[12],{"street":"Linden Elementary","client":"School District","surface":"School crossings","soil":"Juice and road grit"});
Object.assign(jobs[13],{"street":"Highway Plaza","client":"Al Benson","surface":"Strip mall parking lot"});
Object.assign(jobs[15],{"surface":"Bowling lanes"});
Object.assign(jobs[17],{"street":"Westbrook High","client":"School Athletics","surface":"Basketball court"});
Object.assign(jobs[18],{"street":"Cedar Grove School","client":"School Transportation","surface":"School bus loop"});
Object.assign(jobs[22],{"street":"Rocket Park Elementary","client":"City Schools","surface":"Painted schoolyard"});
Object.assign(jobs[28],{"surface":"Fishing pier"});
Object.assign(jobs[35],{"surface":"Amphitheatre tiers"});
Object.assign(jobs[37],{"surface":"Campus paths"});
Object.assign(jobs[45],{"surface":"Observatory ring"});
Object.assign(jobs[85],{"surface":"Reflecting pool basin"});
