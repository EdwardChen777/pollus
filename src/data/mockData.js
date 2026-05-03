// Deterministic pseudo-noise: integer in [-10, 10]
function noise(abbr, seed) {
  const h = Math.abs(abbr.charCodeAt(0) * 17 + abbr.charCodeAt(1) * 31 + seed * 13);
  return (h % 21) - 10;
}

function clamp(v) { return Math.max(5, Math.min(95, Math.round(v))); }

const COASTAL     = new Set(['CA','OR','WA','AK','HI','ME','NH','MA','RI','CT','NY','NJ','DE','MD','VA','NC','SC','GA','FL']);
const WEST_COAST  = new Set(['CA','OR','WA']);
const DEEP_SOUTH  = new Set(['AL','MS','LA','AR','TN','KY','WV','OK','SC']);
const RURAL       = new Set(['MT','WY','ND','SD','NE','KS','IA','ID','VT','ME','NH','NM']);
const URBAN_DENSE = new Set(['CA','NY','IL','WA','MA','NJ','MD','CT','RI','CO','NV','AZ','GA']);

// ─── Base state scores (8 categories) ──────────────────────────────────────
const BASE = {
  AL:{ name:'Alabama',        housing:50, healthcare:80, education:72, safety:58, economy:62, guns:38, climate:42, immigration:30 },
  AK:{ name:'Alaska',         housing:58, healthcare:72, education:55, safety:48, economy:65, guns:38, climate:70, immigration:28 },
  AZ:{ name:'Arizona',        housing:72, healthcare:70, education:62, safety:60, economy:68, guns:50, climate:65, immigration:55 },
  AR:{ name:'Arkansas',       housing:48, healthcare:80, education:70, safety:58, economy:65, guns:40, climate:50, immigration:32 },
  CA:{ name:'California',     housing:92, healthcare:65, education:55, safety:62, economy:85, guns:62, climate:78, immigration:62 },
  CO:{ name:'Colorado',       housing:78, healthcare:62, education:50, safety:55, economy:72, guns:52, climate:68, immigration:50 },
  CT:{ name:'Connecticut',    housing:80, healthcare:60, education:48, safety:55, economy:75, guns:55, climate:68, immigration:50 },
  DE:{ name:'Delaware',       housing:72, healthcare:62, education:50, safety:55, economy:70, guns:55, climate:65, immigration:48 },
  FL:{ name:'Florida',        housing:78, healthcare:68, education:58, safety:60, economy:72, guns:55, climate:75, immigration:55 },
  GA:{ name:'Georgia',        housing:65, healthcare:70, education:62, safety:65, economy:62, guns:55, climate:62, immigration:50 },
  HI:{ name:'Hawaii',         housing:95, healthcare:62, education:50, safety:48, economy:88, guns:42, climate:80, immigration:55 },
  ID:{ name:'Idaho',          housing:65, healthcare:68, education:52, safety:42, economy:62, guns:35, climate:52, immigration:30 },
  IL:{ name:'Illinois',       housing:72, healthcare:68, education:62, safety:72, economy:70, guns:62, climate:65, immigration:55 },
  IN:{ name:'Indiana',        housing:52, healthcare:68, education:58, safety:55, economy:62, guns:45, climate:48, immigration:35 },
  IA:{ name:'Iowa',           housing:50, healthcare:65, education:50, safety:45, economy:58, guns:40, climate:55, immigration:38 },
  KS:{ name:'Kansas',         housing:50, healthcare:68, education:55, safety:45, economy:58, guns:38, climate:50, immigration:38 },
  KY:{ name:'Kentucky',       housing:52, healthcare:78, education:68, safety:55, economy:65, guns:42, climate:45, immigration:32 },
  LA:{ name:'Louisiana',      housing:52, healthcare:80, education:72, safety:72, economy:65, guns:52, climate:65, immigration:38 },
  ME:{ name:'Maine',          housing:62, healthcare:68, education:45, safety:38, economy:65, guns:42, climate:58, immigration:35 },
  MD:{ name:'Maryland',       housing:78, healthcare:60, education:52, safety:62, economy:75, guns:60, climate:68, immigration:55 },
  MA:{ name:'Massachusetts',  housing:85, healthcare:58, education:45, safety:52, economy:78, guns:55, climate:70, immigration:55 },
  MI:{ name:'Michigan',       housing:62, healthcare:70, education:60, safety:65, economy:68, guns:55, climate:60, immigration:45 },
  MN:{ name:'Minnesota',      housing:65, healthcare:62, education:48, safety:52, economy:62, guns:50, climate:60, immigration:45 },
  MS:{ name:'Mississippi',    housing:45, healthcare:85, education:78, safety:65, economy:68, guns:40, climate:48, immigration:28 },
  MO:{ name:'Missouri',       housing:55, healthcare:70, education:60, safety:62, economy:62, guns:50, climate:52, immigration:38 },
  MT:{ name:'Montana',        housing:60, healthcare:70, education:50, safety:40, economy:62, guns:35, climate:55, immigration:28 },
  NE:{ name:'Nebraska',       housing:50, healthcare:65, education:52, safety:42, economy:55, guns:35, climate:50, immigration:35 },
  NV:{ name:'Nevada',         housing:75, healthcare:68, education:60, safety:62, economy:70, guns:55, climate:65, immigration:52 },
  NH:{ name:'New Hampshire',  housing:65, healthcare:62, education:42, safety:35, economy:63, guns:40, climate:55, immigration:38 },
  NJ:{ name:'New Jersey',     housing:85, healthcare:60, education:52, safety:60, economy:80, guns:62, climate:68, immigration:58 },
  NM:{ name:'New Mexico',     housing:58, healthcare:78, education:72, safety:65, economy:68, guns:55, climate:60, immigration:48 },
  NY:{ name:'New York',       housing:88, healthcare:62, education:55, safety:65, economy:82, guns:65, climate:72, immigration:62 },
  NC:{ name:'North Carolina', housing:62, healthcare:70, education:60, safety:58, economy:62, guns:52, climate:60, immigration:45 },
  ND:{ name:'North Dakota',   housing:45, healthcare:62, education:48, safety:38, economy:52, guns:32, climate:45, immigration:30 },
  OH:{ name:'Ohio',           housing:58, healthcare:72, education:58, safety:60, economy:65, guns:52, climate:55, immigration:40 },
  OK:{ name:'Oklahoma',       housing:52, healthcare:76, education:68, safety:55, economy:62, guns:40, climate:48, immigration:35 },
  OR:{ name:'Oregon',         housing:82, healthcare:65, education:50, safety:58, economy:75, guns:52, climate:70, immigration:52 },
  PA:{ name:'Pennsylvania',   housing:68, healthcare:65, education:52, safety:58, economy:68, guns:58, climate:60, immigration:48 },
  RI:{ name:'Rhode Island',   housing:78, healthcare:62, education:52, safety:58, economy:72, guns:58, climate:65, immigration:52 },
  SC:{ name:'South Carolina', housing:58, healthcare:72, education:65, safety:62, economy:60, guns:48, climate:58, immigration:40 },
  SD:{ name:'South Dakota',   housing:45, healthcare:65, education:50, safety:38, economy:52, guns:32, climate:45, immigration:28 },
  TN:{ name:'Tennessee',      housing:60, healthcare:72, education:65, safety:60, economy:62, guns:50, climate:52, immigration:38 },
  TX:{ name:'Texas',          housing:68, healthcare:70, education:60, safety:62, economy:65, guns:48, climate:58, immigration:55 },
  UT:{ name:'Utah',           housing:72, healthcare:62, education:48, safety:42, economy:68, guns:38, climate:55, immigration:38 },
  VT:{ name:'Vermont',        housing:60, healthcare:55, education:38, safety:30, economy:62, guns:35, climate:65, immigration:42 },
  VA:{ name:'Virginia',       housing:72, healthcare:62, education:50, safety:55, economy:68, guns:52, climate:62, immigration:50 },
  WA:{ name:'Washington',     housing:85, healthcare:62, education:48, safety:55, economy:78, guns:55, climate:72, immigration:55 },
  WV:{ name:'West Virginia',  housing:48, healthcare:82, education:72, safety:52, economy:75, guns:38, climate:42, immigration:32 },
  WI:{ name:'Wisconsin',      housing:60, healthcare:65, education:52, safety:52, economy:62, guns:48, climate:58, immigration:42 },
  WY:{ name:'Wyoming',        housing:52, healthcare:68, education:48, safety:38, economy:55, guns:30, climate:45, immigration:28 },
};

// ─── Sub-issue definitions ─────────────────────────────────────────────────
// Each fn(base, abbr) → clamped score
export const CATEGORY_SUBISSUES = {
  housing: [
    { id:'housing_rent',     label:'Rent affordability',        fn:(b,a)=>clamp(b+(COASTAL.has(a)?8:0)+noise(a,1)) },
    { id:'housing_homeless', label:'Homelessness',              fn:(b,a)=>clamp(b*0.88+(WEST_COAST.has(a)?18:URBAN_DENSE.has(a)?8:-8)+noise(a,2)) },
    { id:'housing_zoning',   label:'Zoning restrictions',       fn:(b,a)=>clamp(b*0.82+noise(a,3)) },
    { id:'housing_buyers',   label:'First-time buyer access',   fn:(b,a)=>clamp(b+noise(a,4)) },
    { id:'housing_public',   label:'Public housing quality',    fn:(b,a)=>clamp(b*0.9+(URBAN_DENSE.has(a)?6:0)+noise(a,5)) },
  ],
  healthcare: [
    { id:'health_insurance', label:'Insurance costs',           fn:(b,a)=>clamp(b+noise(a,6)) },
    { id:'health_mental',    label:'Mental health access',      fn:(b,a)=>clamp(b+6+noise(a,7)) },
    { id:'health_drugs',     label:'Prescription drug prices',  fn:(b,a)=>clamp(b+4+noise(a,8)) },
    { id:'health_rural',     label:'Rural healthcare access',   fn:(b,a)=>clamp(b+(RURAL.has(a)?14:URBAN_DENSE.has(a)?-12:0)+noise(a,9)) },
    { id:'health_er',        label:'ER wait times',             fn:(b,a)=>clamp(b*0.9+(URBAN_DENSE.has(a)?9:0)+noise(a,10)) },
  ],
  education: [
    { id:'edu_tuition',     label:'Tuition & college costs',    fn:(b,a)=>clamp(b+13+noise(a,11)) },
    { id:'edu_teachers',    label:'Teacher pay & retention',    fn:(b,a)=>clamp(b+(DEEP_SOUTH.has(a)?10:0)+noise(a,12)) },
    { id:'edu_safety',      label:'School safety',              fn:(b,a)=>clamp(b*0.88+noise(a,13)) },
    { id:'edu_resources',   label:'Access to resources',        fn:(b,a)=>clamp(b+(DEEP_SOUTH.has(a)?8:-4)+noise(a,14)) },
    { id:'edu_early',       label:'Early childhood education',  fn:(b,a)=>clamp(b*0.84+noise(a,15)) },
    { id:'edu_curriculum',  label:'Curriculum standards',       fn:(b,a)=>clamp(b*0.78+noise(a,16)) },
  ],
  safety: [
    { id:'safety_violent',  label:'Violent crime rates',        fn:(b,a)=>clamp(b+noise(a,17)) },
    { id:'safety_police',   label:'Police accountability',      fn:(b,a)=>clamp(b+(URBAN_DENSE.has(a)?10:-5)+noise(a,18)) },
    { id:'safety_drugs',    label:'Drug-related crime',         fn:(b,a)=>clamp(b+noise(a,19)) },
    { id:'safety_traffic',  label:'Traffic & road safety',      fn:(b,a)=>clamp(b*0.75+noise(a,20)) },
    { id:'safety_domestic', label:'Domestic violence support',  fn:(b,a)=>clamp(b*0.85+noise(a,21)) },
  ],
  economy: [
    { id:'econ_wages',      label:'Wage growth vs. costs',      fn:(b,a)=>clamp(b+(COASTAL.has(a)?6:0)+noise(a,22)) },
    { id:'econ_jobs',       label:'Local job availability',     fn:(b,a)=>clamp(b+noise(a,23)) },
    { id:'econ_inflation',  label:'Grocery & daily costs',      fn:(b,a)=>clamp(b+6+noise(a,24)) },
    { id:'econ_debt',       label:'Personal & student debt',    fn:(b,a)=>clamp(b+4+noise(a,25)) },
    { id:'econ_small',      label:'Small business challenges',  fn:(b,a)=>clamp(b*0.85+noise(a,26)) },
  ],
  guns: [
    { id:'guns_school',     label:'School shootings',           fn:(b,a)=>clamp(b+16+noise(a,27)) },
    { id:'guns_background', label:'Background check gaps',      fn:(b,a)=>clamp(b+9+noise(a,28)) },
    { id:'guns_illegal',    label:'Illegal gun trafficking',    fn:(b,a)=>clamp(b+noise(a,29)) },
    { id:'guns_mental',     label:'Mental health screening',    fn:(b,a)=>clamp(b+13+noise(a,30)) },
    { id:'guns_domestic',   label:'Domestic violence & guns',   fn:(b,a)=>clamp(b+6+noise(a,31)) },
  ],
  climate: [
    { id:'climate_extreme', label:'Extreme weather events',     fn:(b,a)=>clamp(b+(COASTAL.has(a)?9:0)+noise(a,32)) },
    { id:'climate_air',     label:'Air quality & pollution',    fn:(b,a)=>clamp(b+(URBAN_DENSE.has(a)?11:-5)+noise(a,33)) },
    { id:'climate_water',   label:'Water access & flooding',    fn:(b,a)=>clamp(b+noise(a,34)) },
    { id:'climate_energy',  label:'Energy cost transition',     fn:(b,a)=>clamp(b*0.9+noise(a,35)) },
    { id:'climate_wildfire',label:'Wildfire & drought risk',    fn:(b,a)=>clamp(b+(WEST_COAST.has(a)?22:-14)+noise(a,36)) },
  ],
  immigration: [
    { id:'immig_border',    label:'Border security',            fn:(b,a)=>clamp(b+noise(a,37)) },
    { id:'immig_labor',     label:'Immigrant labor & economy',  fn:(b,a)=>clamp(b+noise(a,38)) },
    { id:'immig_asylum',    label:'Asylum & refugee access',    fn:(b,a)=>clamp(b*0.84+noise(a,39)) },
    { id:'immig_local',     label:'Local integration support',  fn:(b,a)=>clamp(b*0.78+(URBAN_DENSE.has(a)?9:-5)+noise(a,40)) },
    { id:'immig_undoc',     label:'Undocumented policies',      fn:(b,a)=>clamp(b+noise(a,41)) },
  ],
};

// ─── Build enriched states ─────────────────────────────────────────────────
export const states = {};
for (const [abbr, base] of Object.entries(BASE)) {
  const enriched = { ...base };
  for (const [catId, defs] of Object.entries(CATEGORY_SUBISSUES)) {
    for (const { id, fn } of defs) {
      enriched[id] = fn(base[catId], abbr);
    }
  }
  states[abbr] = enriched;
}

// ─── National averages (all keys) ─────────────────────────────────────────
export const nationalAverages = {};
const stateList = Object.values(states);
for (const key of Object.keys(stateList[0])) {
  if (key === 'name') continue;
  nationalAverages[key] = Math.round(stateList.reduce((s, st) => s + (st[key] || 0), 0) / stateList.length);
}

// ─── Questions for question flow ───────────────────────────────────────────
export const questions = [
  { id:'housing',     text:'Do housing prices feel too expensive in your area?',               category:'Housing',    emoji:'🏠', color:'#3B82F6' },
  { id:'healthcare',  text:'Is accessing quality healthcare a challenge in your community?',    category:'Healthcare', emoji:'🏥', color:'#10B981' },
  { id:'education',   text:'Is the quality of public education a concern for you?',             category:'Education',  emoji:'📚', color:'#8B5CF6' },
  { id:'safety',      text:'Do you have concerns about crime and public safety nearby?',        category:'Safety',     emoji:'🛡️', color:'#F59E0B' },
  { id:'economy',     text:'Is the cost of living rising faster than your income?',             category:'Economy',    emoji:'💰', color:'#06B6D4' },
  { id:'guns',        text:'Is gun violence a serious concern in your area?',                   category:'Gun Safety', emoji:'⚖️', color:'#EF4444' },
  { id:'climate',     text:'Has extreme weather or climate change affected your daily life?',   category:'Climate',    emoji:'🌡️', color:'#14B8A6' },
  { id:'immigration', text:'Does immigration policy significantly impact your community?',      category:'Immigration',emoji:'🗽', color:'#F97316' },
];

// ─── Policy brief content ──────────────────────────────────────────────────
export const POLICY_DATA = {
  housing: {
    brief: 'Housing costs have surged past 40% of household income in many metro areas. Experts recommend expanding rental assistance, reforming exclusionary zoning, and a national first-time homebuyer grant to rebuild pathways to stable housing.',
    policies: ['Expand Section 8 vouchers to 1M more households', 'Reform single-family zoning in the 100 largest metros', '$25B First-Time Homebuyer Grant Program'],
  },
  healthcare: {
    brief: 'Nearly 1 in 4 Americans skip care due to cost. Expanding Medicaid in holdout states, capping insulin at $35/month, and funding rural health clinics are proven, bipartisan interventions.',
    policies: ['Expand Medicaid to all 50 states', 'Cap insulin & essential drug prices', 'Fund 5,000 new rural health clinics'],
  },
  education: {
    brief: 'Public education faces a crisis in teacher retention, funding equity, and college affordability. Addressing the $1.7T student debt burden and raising teacher salaries would have immediate community impact.',
    policies: ['Cancel up to $20K in student loan debt', 'Increase minimum teacher salaries 20%', 'Universal pre-K for all 3–4-year-olds'],
  },
  safety: {
    brief: 'Research shows that investing in mental health services, housing stability, and youth programs reduces violent crime more effectively than incarceration. Community-first approaches cut recidivism by up to 30%.',
    policies: ['Fund 1,000 community violence intervention programs', 'Triple mental health crisis response teams', 'Invest $5B in affordable housing to reduce crime'],
  },
  economy: {
    brief: 'Inflation and wage stagnation have squeezed households, with real wages declining in 35 states since 2019. An indexed federal minimum wage, small business tax credits, and anti-price-gouging enforcement are key.',
    policies: ['Index the federal minimum wage to inflation', 'Enact federal anti-price-gouging legislation', 'Create $50B Small Business Recovery Fund'],
  },
  guns: {
    brief: 'Gun violence costs the US $280B annually. Universal background checks, red flag laws, and secure storage requirements command 70%+ bipartisan public support and could save thousands of lives per year.',
    policies: ['Pass universal background check legislation', 'Expand red flag laws to all 50 states', 'Mandatory secure storage requirements'],
  },
  climate: {
    brief: 'Climate change is projected to cost the US $2T annually by 2100. The IRA\'s clean energy investments are a start, but accelerated adaptation — sea walls, wildfire buffers, urban cooling — needs urgent coordination.',
    policies: ['Accelerate IRA clean energy buildout', 'Invest $100B in climate resilience infrastructure', 'Mandate climate risk disclosure for public companies'],
  },
  immigration: {
    brief: 'A comprehensive approach must include humane asylum processing, pathways for long-term undocumented residents, and bilateral investment in sending countries to address root migration causes.',
    policies: ['Comprehensive immigration reform legislation', 'Increase immigration court funding 10×', 'Pathway to citizenship for DACA recipients'],
  },
};
