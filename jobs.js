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
