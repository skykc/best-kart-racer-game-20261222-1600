// MARBLE HEAT — named world data.
// Every drift loads the rear tires with heat: hotter tires grip harder and boost
// longer, but past 118°C they blister and shed rubber marbles that cut grip for
// whoever runs over them — including you on the next lap.
//
// The scale the title advertises is counted from these tables, never typed by
// hand into the HUD: 24 tracks x 12 karts x 8 conditions = 2,304 race setups,
// 144 named corners, 36 items, 6 cups and 48 feats.

export const BLISTER_C = 118;
export const TITLE = 'MARBLE HEAT';
export const TAGLINE = 'drift loads your tires, blistering sheds marbles that bite back';
export const MECHANIC =
  'Every drift loads the rear tires with heat: hotter tires grip harder and boost longer, ' +
  'but past 118°C they blister and shed rubber marbles that cut grip for whoever runs over ' +
  'them — including you on the next lap.';

// ---------------------------------------------------------------------------
// 8 conditions. grip multiplies cornering grip; heatRate multiplies how fast
// drifting loads the rear tires; coolRate is how fast straight running sheds
// heat. All three numbers are printed in the codex counter wheel.
// ---------------------------------------------------------------------------
export const CONDITIONS = [
  { id: 'dry-dusk',   name: 'Dry Dusk',        icon: 'sun',    grip: 1.00, heatRate: 1.00, coolRate: 1.00,
    sky: ['#2b1a4d', '#7a2e5e', '#e8703a', '#ffc46b'], ground: '#3d6b35', road: '#4a4a52', note: 'Baseline rubber. Heat loads exactly as the gauge promises.' },
  { id: 'heatwave',   name: 'Heatwave Noon',   icon: 'flame',  grip: 1.04, heatRate: 1.35, coolRate: 0.70,
    sky: ['#1d4e89', '#3f8fd2', '#a8dcf0', '#fff3c4'], ground: '#8a9a4a', road: '#55525a', note: 'Tarmac already hot: drifts load 35% faster, cooling crawls.' },
  { id: 'monsoon',    name: 'Monsoon Sheet',   icon: 'rain',   grip: 0.78, heatRate: 0.55, coolRate: 1.60,
    sky: ['#16202e', '#2c4258', '#4a6a86', '#8fb2c9'], ground: '#274a33', road: '#363c46', note: 'Standing water scrubs heat away but grip falls to 78%.' },
  { id: 'drizzle',    name: 'Greasy Drizzle',  icon: 'drizzle',grip: 0.88, heatRate: 0.80, coolRate: 1.25,
    sky: ['#2a3444', '#4a5a70', '#7d93a8', '#c3d2dd'], ground: '#33573a', road: '#40444e', note: 'The marbles you shed stay slick twice as long.' },
  { id: 'frost',      name: 'Frost Dawn',      icon: 'frost',  grip: 0.84, heatRate: 0.70, coolRate: 1.45,
    sky: ['#1c2a52', '#4a5f9e', '#9db8dd', '#f2e3c8'], ground: '#b9c8c4', road: '#4c5260', note: 'Cold rubber needs a long drift before it bites at all.' },
  { id: 'sandstorm',  name: 'Sand on Line',    icon: 'sand',   grip: 0.90, heatRate: 1.15, coolRate: 0.90,
    sky: ['#6b3a1e', '#b06a2e', '#e0a458', '#f7d9a0'], ground: '#c29a58', road: '#5c5348', note: 'Blown sand polishes the racing line and loads heat 15% faster.' },
  { id: 'night-neon', name: 'Neon Night',      icon: 'moon',   grip: 0.97, heatRate: 0.92, coolRate: 1.10,
    sky: ['#070b26', '#141b4d', '#2c2a72', '#6a3d9e'], ground: '#1d2b3a', road: '#2e2e3e', note: 'Cool air, glowing marbles: shed rubber is easy to spot.' },
  { id: 'volcanic',   name: 'Volcanic Ash',    icon: 'ash',    grip: 0.93, heatRate: 1.28, coolRate: 0.78,
    sky: ['#2e1410', '#5e2418', '#a04a24', '#e88a4a'], ground: '#4a3a34', road: '#443c3c', note: 'Ash in the tread: grip 93%, heat loads 28% faster.' },
];

// ---------------------------------------------------------------------------
// 24 tracks, 6 named corners each = 144 named corners. lengthM is one lap,
// corners carry the drift direction and the heat a clean drift loads there.
// ---------------------------------------------------------------------------
export const TRACKS = [
  { id: 'pasar-lantern', name: 'Pasar Lantern Loop', place: 'Old market rooftops', lengthM: 1840, laps: 3, hue: 18,
    corners: [
      { name: 'Lantern Hairpin', dir: 'R', heat: 16 }, { name: 'Spice Alley Kink', dir: 'L', heat: 9 },
      { name: 'Awning Sweep', dir: 'R', heat: 12 }, { name: 'Becak Crossing', dir: 'L', heat: 11 },
      { name: 'Minaret Elbow', dir: 'R', heat: 14 }, { name: 'Night-Market Chicane', dir: 'L', heat: 13 } ] },
  { id: 'senja-harbour', name: 'Senja Harbour GP', place: 'Fishing harbour at dusk', lengthM: 2120, laps: 3, hue: 205,
    corners: [
      { name: 'Breakwater Bend', dir: 'L', heat: 13 }, { name: 'Net-Mender Hairpin', dir: 'R', heat: 17 },
      { name: 'Salt Pan Sweep', dir: 'L', heat: 10 }, { name: 'Lighthouse Elbow', dir: 'R', heat: 12 },
      { name: 'Tide-Gate Kink', dir: 'L', heat: 9 }, { name: 'Auction Hall Chicane', dir: 'R', heat: 14 } ] },
  { id: 'bromo-ash', name: 'Bromo Ash Circuit', place: 'Volcanic caldera rim', lengthM: 2360, laps: 3, hue: 8,
    corners: [
      { name: 'Crater Lip', dir: 'R', heat: 18 }, { name: 'Ashfall Hairpin', dir: 'L', heat: 16 },
      { name: 'Sulphur Sweep', dir: 'R', heat: 11 }, { name: 'Pony-Track Kink', dir: 'L', heat: 10 },
      { name: 'Sea-of-Sand Elbow', dir: 'R', heat: 13 }, { name: 'Caldera Chicane', dir: 'L', heat: 15 } ] },
  { id: 'rice-terrace', name: 'Rice Terrace Climb', place: 'Flooded terraces', lengthM: 1980, laps: 3, hue: 95,
    corners: [
      { name: 'Irrigation Hairpin', dir: 'L', heat: 15 }, { name: 'Buffalo Bend', dir: 'R', heat: 11 },
      { name: 'Mirror-Paddy Sweep', dir: 'L', heat: 9 }, { name: 'Bamboo Elbow', dir: 'R', heat: 12 },
      { name: 'Sluice-Gate Kink', dir: 'L', heat: 10 }, { name: 'Harvest Chicane', dir: 'R', heat: 14 } ] },
  { id: 'monas-ring', name: 'Monas Ring', place: 'Capital monument ring', lengthM: 1720, laps: 3, hue: 42,
    corners: [
      { name: 'Flame Monument Hairpin', dir: 'R', heat: 14 }, { name: 'Flag-Plaza Kink', dir: 'L', heat: 8 },
      { name: 'Museum Sweep', dir: 'R', heat: 11 }, { name: 'Fountain Elbow', dir: 'L', heat: 12 },
      { name: 'Parade Chicane', dir: 'R', heat: 13 }, { name: 'Old-Town Gate', dir: 'L', heat: 10 } ] },
  { id: 'komodo-coast', name: 'Komodo Coast Run', place: 'Pink-sand coastline', lengthM: 2240, laps: 3, hue: 330,
    corners: [
      { name: 'Dragon Lookout', dir: 'L', heat: 15 }, { name: 'Pink-Sand Hairpin', dir: 'R', heat: 16 },
      { name: 'Coral Sweep', dir: 'L', heat: 10 }, { name: 'Savanna Elbow', dir: 'R', heat: 12 },
      { name: 'Manta Kink', dir: 'L', heat: 9 }, { name: 'Harbour Chicane', dir: 'R', heat: 13 } ] },
  { id: 'banyan-shade', name: 'Banyan Shade Park', place: 'Ancient banyan grove', lengthM: 1660, laps: 3, hue: 130,
    corners: [
      { name: 'Root-Arch Hairpin', dir: 'R', heat: 14 }, { name: 'Firefly Kink', dir: 'L', heat: 8 },
      { name: 'Canopy Sweep', dir: 'R', heat: 11 }, { name: 'Well Elbow', dir: 'L', heat: 12 },
      { name: 'Hanging-Root Chicane', dir: 'R', heat: 13 }, { name: 'Offering Gate', dir: 'L', heat: 10 } ] },
  { id: 'tramline-city', name: 'Tramline City GP', place: 'Old tram streets', lengthM: 1890, laps: 3, hue: 265,
    corners: [
      { name: 'Depot Hairpin', dir: 'L', heat: 15 }, { name: 'Catenary Kink', dir: 'R', heat: 9 },
      { name: 'Arcade Sweep', dir: 'L', heat: 12 }, { name: 'Clocktower Elbow', dir: 'R', heat: 13 },
      { name: 'Market-Tram Chicane', dir: 'L', heat: 14 }, { name: 'Canal Bridge', dir: 'R', heat: 10 } ] },
  { id: 'sulphur-springs', name: 'Sulphur Springs', place: 'Hot-spring terraces', lengthM: 2050, laps: 3, hue: 55,
    corners: [
      { name: 'Steam-Vent Hairpin', dir: 'R', heat: 16 }, { name: 'Mineral Kink', dir: 'L', heat: 9 },
      { name: 'Turquoise Sweep', dir: 'R', heat: 11 }, { name: 'Boardwalk Elbow', dir: 'L', heat: 12 },
      { name: 'Geyser Chicane', dir: 'R', heat: 15 }, { name: 'Bathhouse Gate', dir: 'L', heat: 10 } ] },
  { id: 'teak-forest', name: 'Teak Forest Trail', place: 'Teak plantation roads', lengthM: 1930, laps: 3, hue: 80,
    corners: [
      { name: 'Sawmill Hairpin', dir: 'L', heat: 14 }, { name: 'Sapling Kink', dir: 'R', heat: 8 },
      { name: 'Canopy-Gap Sweep', dir: 'L', heat: 11 }, { name: 'River-Ford Elbow', dir: 'R', heat: 13 },
      { name: 'Charcoal Chicane', dir: 'L', heat: 12 }, { name: 'Ranger Gate', dir: 'R', heat: 10 } ] },
  { id: 'pearl-lagoon', name: 'Pearl Lagoon Circuit', place: 'Lagoon causeways', lengthM: 2180, laps: 3, hue: 185,
    corners: [
      { name: 'Causeway Hairpin', dir: 'R', heat: 15 }, { name: 'Pearl-Farm Kink', dir: 'L', heat: 9 },
      { name: 'Stilt-Village Sweep', dir: 'R', heat: 12 }, { name: 'Tide-Pool Elbow', dir: 'L', heat: 11 },
      { name: 'Mangrove Chicane', dir: 'R', heat: 14 }, { name: 'Lighthouse Gate', dir: 'L', heat: 10 } ] },
  { id: 'coffee-highland', name: 'Coffee Highland GP', place: 'Coffee estate switchbacks', lengthM: 2290, laps: 3, hue: 28,
    corners: [
      { name: 'Roastery Hairpin', dir: 'L', heat: 17 }, { name: 'Drying-Bed Kink', dir: 'R', heat: 9 },
      { name: 'Arabica Sweep', dir: 'L', heat: 12 }, { name: 'Mist Elbow', dir: 'R', heat: 13 },
      { name: 'Estate Chicane', dir: 'L', heat: 14 }, { name: 'Weighbridge Gate', dir: 'R', heat: 10 } ] },
  { id: 'salt-flats', name: 'Salt Flats Sprint', place: 'White salt pans', lengthM: 2410, laps: 3, hue: 48,
    corners: [
      { name: 'Brine-Channel Hairpin', dir: 'R', heat: 13 }, { name: 'Windmill Kink', dir: 'L', heat: 8 },
      { name: 'Mirror Sweep', dir: 'R', heat: 10 }, { name: 'Salt-Pyramid Elbow', dir: 'L', heat: 12 },
      { name: 'Evaporation Chicane', dir: 'R', heat: 12 }, { name: 'Harvest Gate', dir: 'L', heat: 9 } ] },
  { id: 'orchid-garden', name: 'Orchid Garden Loop', place: 'Botanical gardens', lengthM: 1580, laps: 3, hue: 300,
    corners: [
      { name: 'Glasshouse Hairpin', dir: 'L', heat: 14 }, { name: 'Fern-Gully Kink', dir: 'R', heat: 8 },
      { name: 'Lotus Sweep', dir: 'L', heat: 10 }, { name: 'Aviary Elbow', dir: 'R', heat: 11 },
      { name: 'Topiary Chicane', dir: 'L', heat: 13 }, { name: 'Palm Gate', dir: 'R', heat: 9 } ] },
  { id: 'iron-bridge', name: 'Iron Bridge GP', place: 'Riveted river bridges', lengthM: 2010, laps: 3, hue: 215,
    corners: [
      { name: 'Truss Hairpin', dir: 'R', heat: 15 }, { name: 'Rivet Kink', dir: 'L', heat: 9 },
      { name: 'Girder Sweep', dir: 'R', heat: 12 }, { name: 'Tollhouse Elbow', dir: 'L', heat: 11 },
      { name: 'Span Chicane', dir: 'R', heat: 14 }, { name: 'Abutment Gate', dir: 'L', heat: 10 } ] },
  { id: 'coconut-grove', name: 'Coconut Grove Run', place: 'Palm grove lanes', lengthM: 1740, laps: 3, hue: 110,
    corners: [
      { name: 'Copra Hairpin', dir: 'L', heat: 14 }, { name: 'Frond Kink', dir: 'R', heat: 8 },
      { name: 'Shade Sweep', dir: 'L', heat: 10 }, { name: 'Well Elbow', dir: 'R', heat: 11 },
      { name: 'Hammock Chicane', dir: 'L', heat: 12 }, { name: 'Beach Gate', dir: 'R', heat: 9 } ] },
  { id: 'tin-mines', name: 'Tin Mines Circuit', place: 'Old tin-mining terraces', lengthM: 2140, laps: 3, hue: 35,
    corners: [
      { name: 'Dredge Hairpin', dir: 'R', heat: 16 }, { name: 'Tailings Kink', dir: 'L', heat: 10 },
      { name: 'Pit-Lake Sweep', dir: 'R', heat: 11 }, { name: 'Conveyor Elbow', dir: 'L', heat: 13 },
      { name: 'Sluice Chicane', dir: 'R', heat: 14 }, { name: 'Assay Gate', dir: 'L', heat: 10 } ] },
  { id: 'wayang-theatre', name: 'Wayang Theatre GP', place: 'Shadow-puppet theatre quarter', lengthM: 1690, laps: 3, hue: 275,
    corners: [
      { name: 'Puppet-Screen Hairpin', dir: 'L', heat: 15 }, { name: 'Gamelan Kink', dir: 'R', heat: 9 },
      { name: 'Lantern-Shadow Sweep', dir: 'L', heat: 11 }, { name: 'Stage-Door Elbow', dir: 'R', heat: 12 },
      { name: 'Curtain Chicane', dir: 'L', heat: 13 }, { name: 'Ticket Gate', dir: 'R', heat: 9 } ] },
  { id: 'mangrove-maze', name: 'Mangrove Maze', place: 'Tidal mangrove channels', lengthM: 1960, laps: 3, hue: 150,
    corners: [
      { name: 'Prop-Root Hairpin', dir: 'R', heat: 15 }, { name: 'Mudskipper Kink', dir: 'L', heat: 9 },
      { name: 'Channel Sweep', dir: 'R', heat: 11 }, { name: 'Heron Elbow', dir: 'L', heat: 12 },
      { name: 'Tide-Chicane', dir: 'R', heat: 14 }, { name: 'Boardwalk Gate', dir: 'L', heat: 10 } ] },
  { id: 'observatory-hill', name: 'Observatory Hill', place: 'Hilltop observatory', lengthM: 2220, laps: 3, hue: 240,
    corners: [
      { name: 'Dome Hairpin', dir: 'L', heat: 16 }, { name: 'Telescope Kink', dir: 'R', heat: 10 },
      { name: 'Star-Chart Sweep', dir: 'L', heat: 11 }, { name: 'Meridian Elbow', dir: 'R', heat: 13 },
      { name: 'Comet Chicane', dir: 'L', heat: 14 }, { name: 'Zenith Gate', dir: 'R', heat: 10 } ] },
  { id: 'fish-market', name: 'Fish Market Sprint', place: 'Dawn fish market', lengthM: 1610, laps: 3, hue: 195,
    corners: [
      { name: 'Ice-House Hairpin', dir: 'R', heat: 14 }, { name: 'Crate Kink', dir: 'L', heat: 8 },
      { name: 'Auction Sweep', dir: 'R', heat: 11 }, { name: 'Gull Elbow', dir: 'L', heat: 11 },
      { name: 'Cold-Store Chicane', dir: 'R', heat: 13 }, { name: 'Quay Gate', dir: 'L', heat: 9 } ] },
  { id: 'clove-island', name: 'Clove Island GP', place: 'Spice-island roads', lengthM: 2080, laps: 3, hue: 65,
    corners: [
      { name: 'Fort Hairpin', dir: 'L', heat: 15 }, { name: 'Clove-Grove Kink', dir: 'R', heat: 9 },
      { name: 'Nutmeg Sweep', dir: 'L', heat: 12 }, { name: 'Harbour Elbow', dir: 'R', heat: 12 },
      { name: 'Drying-Mat Chicane', dir: 'L', heat: 13 }, { name: 'Customs Gate', dir: 'R', heat: 10 } ] },
  { id: 'aurora-valley', name: 'Aurora Valley Run', place: 'High valley under aurora', lengthM: 2330, laps: 3, hue: 165,
    corners: [
      { name: 'Icefall Hairpin', dir: 'R', heat: 16 }, { name: 'Pine Kink', dir: 'L', heat: 9 },
      { name: 'Frozen-Lake Sweep', dir: 'R', heat: 11 }, { name: 'Cabin Elbow', dir: 'L', heat: 12 },
      { name: 'Aurora Chicane', dir: 'R', heat: 14 }, { name: 'Summit Gate', dir: 'L', heat: 10 } ] },
  { id: 'marble-quarry', name: 'Marble Quarry Final', place: 'White marble quarry', lengthM: 2470, laps: 3, hue: 0,
    corners: [
      { name: 'Blister Hairpin', dir: 'L', heat: 18 }, { name: 'Saw-Blade Kink', dir: 'R', heat: 10 },
      { name: 'Terrace Sweep', dir: 'L', heat: 12 }, { name: 'Crane Elbow', dir: 'R', heat: 13 },
      { name: 'Marble-Chicane', dir: 'L', heat: 15 }, { name: 'Kiln Gate', dir: 'R', heat: 11 } ] },
];

// ---------------------------------------------------------------------------
// 12 named racers in 12 named karts. heatBias is how eagerly the AI drifts
// (and therefore how fast its rear tires load); memory is the counted grudge
// the forecast panel quotes back at you.
// ---------------------------------------------------------------------------
export const RACERS = [
  { id: 'you',    name: 'YOU — Senja',      kart: 'Ember Kart',      color: '#ff7847', suit: '#2b3a67', skill: 1.00, heatBias: 1.00, quirk: 'Your own right foot.', memory: 0, incident: '—' },
  { id: 'sari',   name: 'Sari Wulandari',   kart: 'Lantern Dart',    color: '#e83e6b', suit: '#ffffff', skill: 1.03, heatBias: 1.18, quirk: 'Drifts a beat early, every corner.', memory: 7, incident: 'slid on your marbles at Lantern Hairpin, lap 2' },
  { id: 'bimo',   name: 'Bimo Prasetyo',    kart: 'Breakwater Bug',  color: '#2e9be6', suit: '#123a5e', skill: 1.01, heatBias: 0.92, quirk: 'Lifts early, never blisters twice.', memory: 3, incident: 'lifted to dodge your trap at Tide-Gate Kink' },
  { id: 'laras',  name: 'Laras Ayu',        kart: 'Terrace Glide',   color: '#37c978', suit: '#0d3b24', skill: 1.02, heatBias: 1.05, quirk: 'Saves boost for the last straight.', memory: 5, incident: 'lost a photo finish to your marble line' },
  { id: 'dimas',  name: 'Dimas Raharjo',    kart: 'Ash Runner',      color: '#8a8f98', suit: '#2b2e33', skill: 1.04, heatBias: 1.28, quirk: 'Runs at 116°C on purpose.', memory: 9, incident: 'blistered onto your line at Crater Lip' },
  { id: 'putri',  name: 'Putri Maharani',   kart: 'Pearl Skimmer',   color: '#f2f2f2', suit: '#7a4a9e', skill: 1.01, heatBias: 0.98, quirk: 'Items first, drift second.', memory: 2, incident: 'wasted a Coolant Mist on your decoy marbles' },
  { id: 'rendra', name: 'Rendra Kurnia',    kart: 'Tramline Special',color: '#f5b921', suit: '#5e3a08', skill: 1.00, heatBias: 1.10, quirk: 'Brakes where nobody brakes.', memory: 4, incident: 'clipped the chicane avoiding your shed rubber' },
  { id: 'maya',   name: 'Maya Kirana',      kart: 'Orchid Wasp',     color: '#b04ae0', suit: '#2e0d4d', skill: 1.03, heatBias: 1.22, quirk: 'Holds drift past the apex.', memory: 8, incident: 'shed 14 marbles into your braking zone' },
  { id: 'fajar',  name: 'Fajar Nugroho',    kart: 'Dawn Patrol',     color: '#ff9e2c', suit: '#4d2c05', skill: 0.99, heatBias: 0.88, quirk: 'Cool tires, clean lines.', memory: 1, incident: 'noted your trap and said nothing' },
  { id: 'intan',  name: 'Intan Permata',    kart: 'Quarry Cutter',   color: '#d9d9d9', suit: '#8a1f2d', skill: 1.05, heatBias: 1.32, quirk: 'The blister gambler.', memory: 11, incident: 'won by 0.041s after your tires gave up' },
  { id: 'galih',  name: 'Galih Saputra',    kart: 'Teak Timber',     color: '#9e6a3a', suit: '#2e1f0d', skill: 0.98, heatBias: 0.95, quirk: 'Heavy kart, late boost.', memory: 3, incident: 'ran wide on your marbles at Sawmill Hairpin' },
  { id: 'ratna',  name: 'Ratna Sari',       kart: 'Aurora Comet',    color: '#2ce0c8', suit: '#083b36', skill: 1.02, heatBias: 1.08, quirk: 'Reads your heat gauge aloud.', memory: 6, incident: 'called your blister 6 seconds early — correctly' },
];

// ---------------------------------------------------------------------------
// 36 items: 12 families x 3 tiers. effect is what the engine applies; the
// codex prints name, tier and the numbered effect for every one.
// ---------------------------------------------------------------------------
export const ITEM_FAMILIES = [
  { id: 'coolant',  name: 'Coolant Mist',   icon: 'snow',  kind: 'cool',   blurb: 'Spray the rears cold, keep the grip.' },
  { id: 'heatpack', name: 'Heat Pack',      icon: 'flame', kind: 'heat',   blurb: 'Instant tire temperature, instant bite.' },
  { id: 'boost',    name: 'Boost Can',      icon: 'bolt',  kind: 'boost',  blurb: 'Straight-line shove, no questions.' },
  { id: 'shield',   name: 'Marble Shield',  icon: 'shield',kind: 'shield', blurb: 'Marbles bounce off for a while.' },
  { id: 'sweeper',  name: 'Track Sweeper',  icon: 'broom', kind: 'sweep',  blurb: 'Clears shed rubber ahead of you.' },
  { id: 'magnet',   name: 'Grip Magnet',    icon: 'magnet',kind: 'grip',   blurb: 'Grip up, whatever the surface says.' },
  { id: 'decoy',    name: 'Decoy Marbles',  icon: 'dots',  kind: 'decoy',  blurb: 'Fake rubber that still bites.' },
  { id: 'slipstream',name: 'Slipstream Sail',icon: 'wind', kind: 'draft',  blurb: 'Draft anyone, from further back.' },
  { id: 'anchor',   name: 'Heat Anchor',    icon: 'anchor',kind: 'anchor', blurb: 'Locks temperature where it is.' },
  { id: 'mirror',   name: 'Mirror Polish',  icon: 'mirror',kind: 'mirror', blurb: 'Your marbles hurt rivals double.' },
  { id: 'secondwind',name: 'Second Wind',   icon: 'leaf',  kind: 'repair', blurb: 'Fresh tread: blister damage undone.' },
  { id: 'photo',    name: 'Photo-Finish Lens',icon: 'lens',kind: 'lens',   blurb: 'See gaps to the thousandth.' },
];
const TIER_WORDS = ['Pocket', 'Pro', 'Grand'];
const TIER_POWER = [1, 1.7, 2.6];
export const ITEMS = ITEM_FAMILIES.flatMap((fam) =>
  TIER_WORDS.map((word, t) => ({
    id: `${fam.id}-${t + 1}`,
    family: fam.id,
    name: `${word} ${fam.name}`,
    icon: fam.icon,
    kind: fam.kind,
    tier: t + 1,
    power: TIER_POWER[t],
    blurb: fam.blurb,
    effect:
      fam.kind === 'cool' ? `−${Math.round(14 * TIER_POWER[t])}°C rear tires` :
      fam.kind === 'heat' ? `+${Math.round(12 * TIER_POWER[t])}°C rear tires` :
      fam.kind === 'boost' ? `${(1.2 * TIER_POWER[t]).toFixed(1)}s boost` :
      fam.kind === 'shield' ? `${Math.round(4 * TIER_POWER[t])}s marble immunity` :
      fam.kind === 'sweep' ? `clears ${Math.round(30 * TIER_POWER[t])}m of marbles` :
      fam.kind === 'grip' ? `+${Math.round(6 * TIER_POWER[t])}% grip, 6s` :
      fam.kind === 'decoy' ? `drops ${Math.round(8 * TIER_POWER[t])} decoy marbles` :
      fam.kind === 'draft' ? `draft range ×${TIER_POWER[t].toFixed(1)}` :
      fam.kind === 'anchor' ? `heat locked ${Math.round(5 * TIER_POWER[t])}s` :
      fam.kind === 'mirror' ? `your marbles cut grip ×${TIER_POWER[t].toFixed(1)}` :
      fam.kind === 'repair' ? `restores ${Math.round(40 * TIER_POWER[t])}% tread` :
      `gap readout to 0.001s, ${Math.round(20 * TIER_POWER[t])}s`,
  })),
);

// ---------------------------------------------------------------------------
// 6 cups x 4 tracks. Every track belongs to exactly one cup.
// ---------------------------------------------------------------------------
export const CUPS = [
  { id: 'lantern',  name: 'Lantern Cup',  tracks: ['pasar-lantern', 'banyan-shade', 'wayang-theatre', 'orchid-garden'], medalC: 112 },
  { id: 'harbour',  name: 'Harbour Cup',  tracks: ['senja-harbour', 'komodo-coast', 'pearl-lagoon', 'fish-market'], medalC: 114 },
  { id: 'highland', name: 'Highland Cup', tracks: ['rice-terrace', 'coffee-highland', 'observatory-hill', 'aurora-valley'], medalC: 111 },
  { id: 'ember',    name: 'Ember Cup',    tracks: ['bromo-ash', 'sulphur-springs', 'tin-mines', 'marble-quarry'], medalC: 116 },
  { id: 'capital',  name: 'Capital Cup',  tracks: ['monas-ring', 'tramline-city', 'iron-bridge', 'teak-forest'], medalC: 113 },
  { id: 'island',   name: 'Island Cup',   tracks: ['coconut-grove', 'clove-island', 'mangrove-maze', 'salt-flats'], medalC: 110 },
];

// ---------------------------------------------------------------------------
// 48 feats. Each names the numbered condition that earns it; the codex and
// the results ledger tick them from the race state, never from a menu click.
// ---------------------------------------------------------------------------
export const FEATS = [
  'First Drift — hold one drift for 1.0s', 'Warm Hands — reach 90°C without blistering',
  'Sweet Spot — finish a lap peaking at 110–117°C', 'On The Edge — peak at exactly 117°C',
  'First Blister — cross 118°C and shed marbles', 'Marble Gardener — shed 25 marbles in a race',
  'Marble Farmer — shed 60 marbles in a race', 'Own Medicine — hit your own marble',
  'Trap Setter — a rival hits your marble', 'Trap Master — 5 rivals hit your marbles',
  'Clean Hands — win with 0 marbles shed', 'Ice Blood — win peaking under 100°C',
  'Photo Finish — win by under 0.050s', 'Dead Heat — finish within 0.010s of a rival',
  'Grid To Glory — win from 12th on the grid', 'Wire To Wire — lead every lap',
  'Last-Lap Heist — take the lead on lap 3', 'Boost Banker — bank a 2.4s drift boost',
  'Boost Baron — 8.0s of boost in one race', 'Cool Head — use Coolant Mist above 115°C',
  'Heat Thief — use a Heat Pack below 70°C', 'Shield Wall — block 3 marbles with one shield',
  'Sweeper — clear 20 marbles with one sweep', 'Decoy Artist — a rival hits a decoy marble',
  'Grip Gremlin — hold 96% grip through a corner', 'Monsoon Proof — win in Monsoon Sheet',
  'Heatwave Proof — win in Heatwave Noon', 'Frost Proof — win in Frost Dawn',
  'Neon Proof — win in Neon Night', 'Ash Proof — win in Volcanic Ash',
  'Cup Starter — finish any cup race', 'Cup Collector — medal in all 6 cups',
  'Corner Reader — drift all 6 corners of a track', 'Atlas Walker — race on 12 different tracks',
  'Atlas Master — race on all 24 tracks', 'Setup Tinkerer — try 25 race setups',
  'Setup Scholar — try 100 race setups', 'Setup Sage — try 500 race setups',
  'Rival Reader — heed a blister forecast and lift', 'Forecast Prophet — forecast proves exact',
  'Grudge Settled — beat a rival who remembers 8+ traps', 'Mercy — shed no marbles near a rookie',
  'Second Wind — repair a blistered tire and podium', 'Anchor Drop — lock heat at 115°C+ and win',
  'Mirror Polish — your marble cuts a rival to 70% grip', 'Lens Bearer — read a 0.001s gap at the line',
  'Marble Heat — win the Marble Quarry Final', 'Champion of Heat — win a cup peaking 110–117°C',
];

// Medals: gold/silver/bronze peak-temperature windows per track, printed in
// the atlas so the target is a number, not a vibe.
export function medalFor(track, peakC, won) {
  if (!won) return null;
  if (peakC >= 110 && peakC <= 117) return 'GOLD — peak in the 110–117°C window';
  if (peakC >= 100 && peakC <= 122) return 'SILVER — peak in the 100–122°C window';
  return 'BRONZE — won, peak outside the windows';
}

// The counted scale, derived from the tables above.
export const SCALE = {
  tracks: TRACKS.length,
  corners: TRACKS.reduce((n, t) => n + t.corners.length, 0),
  karts: RACERS.length,
  conditions: CONDITIONS.length,
  setups: TRACKS.length * RACERS.length * CONDITIONS.length,
  items: ITEMS.length,
  itemFamilies: ITEM_FAMILIES.length,
  cups: CUPS.length,
  feats: FEATS.length,
};
export const SCALE_LINE =
  `${SCALE.setups.toLocaleString('en-US')} race setups · ${SCALE.corners} named corners · ` +
  `${SCALE.karts} karts · ${SCALE.items} items`;
