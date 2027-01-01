"use strict";
// One row per contract. The area is a game scale, not a surveyed measurement.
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
 const pay=[25,25,28,32][i]||Math.round(34*1.092**(i-4)/5)*5;
 const elevated=[95,96,97,99].includes(i);
 const art=assetPath(i<4?['bodega','cedar','alder','mill'][i]:i<94?panorama[Math.floor((i-4)/15)]:i<98?'giants':i===98?'rome':'giza');
 const slot=i<4||i>=98?-1:i<94?(i-4)%15:i-94;
 const rect=i<4?[[-100,-120,1812,1280],[-492,-403,2520,1795],[-483,-365,2520,1714],[-269,-389,2050,1723]][i]:
  i<94?[-490,-380,2516,1784]:[0,0,1536,1024];
 const tap=[[1338,107],[1326,-119],[1317,116],[1579,-100]][i];
 const crop=slot<0?[0,0,1536,1024]:i<94?[slot%3*512+4,Math.floor(slot/3)*204.8+4,504,197]:[slot%2*768+3,Math.floor(slot/2)*512+3,762,506];
 return {street,client,surface,soil,material,stain,gum:Number(gum)||0,area,pay,elevated,art,rect,tap,crop};
});
