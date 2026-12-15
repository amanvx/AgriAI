/* ============================================================
   🌾 AGRI INTELLIGENCE SYSTEM — app.js
   Advanced AI Agriculture Assistant for Indian Farmers
   ============================================================ */

'use strict';

// ─── State ────────────────────────────────────────────────────────────────────
const AppState = {
  activeModule: 'dashboard',
  profile: {},
  alerts: [],
  lastResults: {}
};

// ─── Disease Knowledge Base ───────────────────────────────────────────────────
const DISEASE_DB = {
  rice: [
    {
      name: 'Rice Blast',
      hindi: 'धान का झुलसा रोग',
      cause: 'Fungal — Magnaporthe oryzae',
      symptoms: ['brown spots', 'diamond', 'gray center', 'neck rot', 'lesions', 'spindle'],
      triggers: ['humid', 'cool', 'patch', 'random'],
      stages: ['seedling', 'vegetative', 'flowering'],
      urgency: 'high',
      organic: [
        'Spray Trichoderma viride (2.5 kg/ha) dissolved in 500L water',
        'Neem oil spray: 5ml neem oil + 2ml liquid soap per litre of water — spray evening',
        'Remove and burn infected plant parts immediately',
        'Spray Pseudomonas fluorescens @ 5g/L water on leaves'
      ],
      chemical: [
        'Tricyclazole 75 WP @ 6g/10L water — spray at first sign',
        'Isoprothiolane 40 EC @ 1.5ml/L water — repeat after 10 days',
        'Propiconazole 25 EC @ 1ml/L water for severe cases',
        'Carbendazim 50 WP @ 1g/L water as preventive'
      ],
      prevention: [
        'Use blast-resistant varieties: Pusa Basmati 1, IR-64, MTU-7029',
        'Avoid excess nitrogen fertilizer — split application in 3 doses',
        'Maintain 5 cm water level in paddy fields',
        'Remove and destroy stubble after harvest'
      ],
      cost: [
        'Trichoderma viride costs ₹80-120/kg — much cheaper than chemicals',
        'Neem cake as base fertilizer reduces blast risk significantly',
        'Government subsidy on bio-pesticides under PM-KISAN'
      ]
    },
    {
      name: 'Brown Spot',
      hindi: 'भूरा धब्बा रोग',
      cause: 'Fungal — Helminthosporium oryzae',
      symptoms: ['brown spots', 'oval', 'yellow halo', 'ring', 'leaf'],
      triggers: ['dry', 'nutrient', 'normal', 'all'],
      stages: ['vegetative', 'flowering', 'fruiting'],
      urgency: 'medium',
      organic: [
        'Treat seeds with Trichoderma viride (4g/kg seed) before sowing',
        'Spray garlic-neem extract: grind 100g garlic + 200g neem leaves in 5L water',
        'Spray Pseudomonas fluorescens @ 10g/L water twice at 10-day interval',
        'Apply cow urine diluted 1:9 ratio as foliar spray'
      ],
      chemical: [
        'Mancozeb 75 WP @ 2.5g/L water — spray 2-3 times at 15-day intervals',
        'Iprodione 25 WP @ 2g/L water for severe infection',
        'Edifenphos 50 EC @ 1ml/L water',
        'Propiconazole 25 EC @ 1ml/L for late-stage infection'
      ],
      prevention: [
        'Apply balanced NPK especially potassium — brown spot linked to K deficiency',
        'Seed treatment with Bavistin (2g/kg) before sowing',
        'Avoid water stress — maintain adequate irrigation',
        'Destroy infected stubble; avoid burning (causes nutrient loss)'
      ],
      cost: [
        'Potassium deficiency causes this — apply MOP (Muriate of Potash) @ ₹15/kg',
        'Garlic-neem spray is almost free — very effective prevention',
        'Mancozeb costs only ₹80-100 for 100g — treat 2 bigha'
      ]
    },
    {
      name: 'Bacterial Leaf Blight',
      hindi: 'जीवाणु पत्ती झुलसा',
      cause: 'Bacterial — Xanthomonas oryzae pv. oryzae',
      symptoms: ['yellow', 'water soaked', 'yellow halo', 'wave pattern', 'edge', 'wet'],
      triggers: ['humid', 'rainy', 'all', 'edge'],
      stages: ['vegetative', 'flowering'],
      urgency: 'high',
      organic: [
        'Spray Pseudomonas fluorescens @ 10g/L water — highly effective against bacteria',
        'Copper-based Bordeaux mixture (1%): 100g copper sulphate + 100g lime in 10L water',
        'Spray cow dung extract (1kg dung in 10L water, strained) as foliar spray',
        'Remove and burn severely infected plants immediately'
      ],
      chemical: [
        'Streptomycin sulphate 90% + Tetracycline 10% @ 3g/10L + Copper oxychloride 3g/L',
        'Copper oxychloride 50 WP @ 3g/L water',
        'Avoid excess nitrogen — stop urea application when disease appears',
        'Plantomycin @ 6g/10L water spray 2-3 times'
      ],
      prevention: [
        'Use resistant varieties: Pusa Basmati 1638, BPT-5204, ADT-43',
        'Avoid flood irrigation during tillering — use sprinkler if possible',
        'Remove weeds that serve as alternate host',
        'Balanced nitrogen application (never excess)'
      ],
      cost: [
        'Copper sulphate + lime (Bordeaux mix) costs only ₹40-60 for 10L spray',
        'Excess nitrogen triggers this disease — reducing urea saves money AND crop',
        'Resistant varieties cost same as regular — ask at seed store'
      ]
    },
    {
      name: 'Sheath Blight',
      hindi: 'शीथ अंगमारी',
      cause: 'Fungal — Rhizoctonia solani',
      symptoms: ['stem', 'oval', 'gray center', 'wet', 'base', 'patch'],
      triggers: ['humid', 'rainy', 'patch', 'cool'],
      stages: ['vegetative', 'flowering', 'fruiting'],
      urgency: 'medium',
      organic: [
        'Trichoderma viride: apply 2.5 kg/ha in FYM at land preparation',
        'Spray Pseudomonas fluorescens 10g/L water at 2-week intervals',
        'Drain water periodically — sheath blight spreads in standing water',
        'Spray neem oil 5ml/L water at base of plants'
      ],
      chemical: [
        'Hexaconazole 5% EC @ 2ml/L water — spray on lower stems',
        'Propiconazole 25 EC @ 1ml/L water spray',
        'Validamycin 3% L @ 2ml/L water — very effective',
        'Carbendazim + Mancozeb (combo) @ 2g/L water'
      ],
      prevention: [
        'Reduce plant density — wide spacing reduces spread',
        'Avoid excess nitrogen after tillering stage',
        'Pull out infected plants and bury deep — do not compost',
        'Crop rotation with non-host crops like mustard or vegetables'
      ],
      cost: [
        'Validamycin is affordable — ₹150-200 for 500ml treats 1 acre',
        'Wide plant spacing at sowing — no cost but reduces disease by 40%',
        'Trichoderma in FYM is the cheapest long-term solution'
      ]
    }
  ],

  wheat: [
    {
      name: 'Yellow Rust (Stripe Rust)',
      hindi: 'पीला किट्ट / पट्टी रतुआ',
      cause: 'Fungal — Puccinia striiformis',
      symptoms: ['yellow', 'stripe', 'stripe pattern', 'rust', 'orange', 'powder'],
      triggers: ['cool', 'humid', 'all', 'patch'],
      stages: ['vegetative', 'flowering'],
      urgency: 'high',
      organic: [
        'No highly effective organic treatment — act fast with fungicide',
        'Remove and burn severely infected plants',
        'Spray diluted neem oil (5ml/L) as mild suppressive treatment',
        'Increase air circulation — remove weeds and alternate hosts'
      ],
      chemical: [
        'Propiconazole 25 EC @ 1ml/L water — spray immediately',
        'Tebuconazole 250 EW @ 1ml/L water',
        'Hexaconazole 5 EC @ 2ml/L water',
        'Thifluzamide + Propiconazole mix — for severe cases only'
      ],
      prevention: [
        'Sow resistant varieties: HD-2967, HD-3086, PBW-550, WH-1105',
        'Sow on time — late sowing increases rust risk',
        'Apply balanced nitrogen — avoid excess',
        'Monitor field every 3 days during cool-humid periods'
      ],
      cost: [
        'Propiconazole costs ₹150-200/100ml — treats 2-3 acres: act early before it spreads',
        'Resistant wheat varieties cost same as normal — no extra cost',
        'One timely spray saves the entire crop — delay costs ₹15,000+ per acre'
      ]
    },
    {
      name: 'Brown Rust (Leaf Rust)',
      hindi: 'भूरा किट्ट / पत्ती रतुआ',
      cause: 'Fungal — Puccinia triticina',
      symptoms: ['brown', 'rust', 'orange', 'circular', 'leaf', 'spots'],
      triggers: ['normal', 'humid', 'all', 'random'],
      stages: ['vegetative', 'flowering', 'fruiting'],
      urgency: 'medium',
      organic: [
        'Spray Trichoderma asperellum @ 5g/L water as early suppressor',
        'Neem oil 5ml/L spray can slow mild infection',
        'Increase potassium fertilizer — helps resist rust',
        'Remove infected lower leaves by hand in early stages'
      ],
      chemical: [
        'Propiconazole 25 EC @ 1ml/L water — first choice',
        'Mancozeb 75 WP @ 2.5g/L water — cheaper option',
        'Tebuconazole 25.9 EW @ 1ml/L water',
        'Hexaconazole 5 EC @ 2ml/L water'
      ],
      prevention: [
        'Sow resistant varieties: PBW-343, HD-2967, K-0307',
        'Monitor crop closely during Feb-March (peak rust season)',
        'Balanced NPK — adequate phosphorus and potassium',
        'Avoid close plant spacing'
      ],
      cost: [
        'Mancozeb is cheapest — ₹80-100/100g, very effective for mild infection',
        'One spray at first sign prevents 60-70% yield loss',
        'Check government extension office for subsidized fungicides'
      ]
    },
    {
      name: 'Powdery Mildew',
      hindi: 'चूर्णिल फफूंद / सफेद चूरा रोग',
      cause: 'Fungal — Blumeria graminis',
      symptoms: ['white powder', 'white', 'powder', 'coating', 'fluffy'],
      triggers: ['cool', 'dry', 'random', 'all'],
      stages: ['vegetative', 'flowering'],
      urgency: 'medium',
      organic: [
        'Baking soda spray: 5g baking soda + 1ml soap per litre of water',
        'Diluted cow urine (1:9 with water) spray twice weekly — very effective',
        'Diluted milk spray (1 part milk + 9 parts water) — folk remedy with some effectiveness',
        'Spray potassium bicarbonate solution (10g/L water)'
      ],
      chemical: [
        'Sulphur 80 WP @ 2.5g/L water — dust or spray on affected leaves',
        'Propiconazole 25 EC @ 1ml/L water',
        'Hexaconazole 5 EC @ 2ml/L',
        'Dinocap 48 EC @ 1ml/L water'
      ],
      prevention: [
        'Sow resistant varieties — most modern varieties have some tolerance',
        'Avoid excess nitrogen especially late in season',
        'Ensure good air circulation by not sowing too densely',
        'Spray preventive sulphur during cool-dry weather periods'
      ],
      cost: [
        'Sulphur dust is cheapest — ₹25-40/kg, 5kg treats 2-3 acres',
        'Cow urine spray is essentially free if you have cattle',
        'Baking soda spray costs under ₹20 for entire treatment'
      ]
    }
  ],

  cotton: [
    {
      name: 'Cotton Leaf Curl Virus',
      hindi: 'कपास पत्ती मरोड़ विषाणु',
      cause: 'Viral — Cotton Leaf Curl Virus (CLCuV), spread by whitefly',
      symptoms: ['curl', 'yellow', 'deformed', 'stunted', 'curl down', 'veins'],
      triggers: ['humid', 'dry', 'all', 'random'],
      stages: ['seedling', 'vegetative', 'flowering'],
      urgency: 'high',
      organic: [
        'Control whitefly (vector): yellow sticky traps @ 15 per acre',
        'Spray neem oil 5ml/L + soap 1ml/L to kill whitefly',
        'Reflective mulch between rows — confuses whiteflies',
        'Remove and destroy infected plants immediately to prevent spread'
      ],
      chemical: [
        'Imidacloprid 17.8 SL @ 0.5ml/L water for whitefly control (vector)',
        'Thiamethoxam 25 WG @ 0.3g/L water — very effective on whitefly',
        'Buprofezin 25 SC @ 2ml/L water — kills whitefly nymphs',
        'NOTE: No direct cure for virus — only control the whitefly vector'
      ],
      prevention: [
        'Use CLCuV-tolerant varieties: MRC-7361, Bunny Bt, US-9',
        'Remove volunteer cotton and weeds acting as alternate hosts',
        'Install yellow sticky traps from seedling stage',
        'Rogue out (remove) infected plants in first 40 days'
      ],
      cost: [
        'Yellow sticky traps: ₹8-12 per trap, very cost-effective vector control',
        'Neem oil spray costs ₹40-60 per litre, covers 20-25 acres',
        'Roguing infected plants early saves rest of crop — no input cost'
      ]
    },
    {
      name: 'American Bollworm (Helicoverpa)',
      hindi: 'अमेरिकन बॉलवर्म',
      cause: 'Insect Pest — Helicoverpa armigera larvae',
      symptoms: ['holes', 'eaten', 'caterpillar', 'boll damage', 'feeding damage', 'frass'],
      triggers: ['normal', 'dry', 'random', 'all'],
      stages: ['flowering', 'fruiting'],
      urgency: 'high',
      organic: [
        'Install pheromone traps @ 5 per acre to monitor and mass trap males',
        'Spray Bacillus thuringiensis (Bt) @ 2g/L water — biological insecticide',
        'Spray NPV (Nuclear Polyhedrosis Virus) @ 250 LE/ha',
        'Hand pick and kill larvae early morning — larvae visible at boll entry points'
      ],
      chemical: [
        'Spinosad 45 SC @ 0.3ml/L water — low toxicity, very effective',
        'Emamectin benzoate 5 SG @ 0.4g/L water',
        'Profenofos 50 EC @ 2ml/L water',
        'Chlorpyrifos 20 EC @ 3ml/L water for severe infestation'
      ],
      prevention: [
        'Use Bt cotton varieties — significantly reduces bollworm damage',
        'Install pheromone traps from squaring stage',
        'Bird perches (T-shaped sticks) @ 25/acre attract natural predators',
        'Intercrop with bajra or sunflower to attract bollworm away from cotton'
      ],
      cost: [
        'Pheromone traps cost ₹40-60 each — far cheaper than multiple pesticide sprays',
        'Bt spray costs ₹120-150/100g — 1-2 sprays vs 6-8 chemical sprays saved',
        'Bird perches are free (use bamboo sticks) — reduce need for 2-3 chemical sprays'
      ]
    }
  ],

  tomato: [
    {
      name: 'Early Blight',
      hindi: 'अगेती झुलसा / अल्टरनेरिया पत्ती धब्बा',
      cause: 'Fungal — Alternaria solani',
      symptoms: ['brown spots', 'ring', 'spots ring', 'concentric', 'dark spots', 'lower leaves'],
      triggers: ['humid', 'warm', 'normal', 'random'],
      stages: ['vegetative', 'flowering', 'fruiting'],
      urgency: 'medium',
      organic: [
        'Spray Trichoderma viride @ 5g/L water fortnightly',
        'Baking soda + neem oil: 5g soda + 5ml neem oil in 1L water, spray weekly',
        'Bordeaux mixture (1%): 100g copper sulphate + 100g lime in 10L water',
        'Compost tea spray — improves plant immunity'
      ],
      chemical: [
        'Mancozeb 75 WP @ 2g/L water — spray every 10 days',
        'Chlorothalonil 75 WP @ 2g/L water',
        'Iprodione 50 WP @ 2g/L water for severe cases',
        'Azoxystrobin 23 SC @ 1ml/L water — systemic action'
      ],
      prevention: [
        'Avoid overhead irrigation — water at base only',
        'Mulch around plants to prevent soil splash on leaves',
        'Remove lower leaves that touch soil',
        'Crop rotation — do not grow tomato in same field two seasons in a row'
      ],
      cost: [
        'Mancozeb is cheapest and effective: ₹80-100 for 100g treats 40-50 plants',
        'Mulching with paddy straw (free) reduces early blight significantly',
        'Baking soda spray costs under ₹15 — excellent preventive measure'
      ]
    },
    {
      name: 'Late Blight',
      hindi: 'पछेती झुलसा / फायटोप्थोरा',
      cause: 'Oomycete — Phytophthora infestans',
      symptoms: ['brown', 'wet', 'water soaked', 'gray', 'white', 'spreading fast', 'fruit rot'],
      triggers: ['cool', 'humid', 'rainy', 'patch'],
      stages: ['vegetative', 'flowering', 'fruiting'],
      urgency: 'high',
      organic: [
        'Copper-based Bordeaux mixture (1%) spray immediately',
        'Spray copper oxychloride + lime mixture weekly',
        'Remove and burn all infected plant material — critical to stop spread',
        'Spray copper hydroxide-based product (organic-approved)'
      ],
      chemical: [
        'Metalaxyl + Mancozeb (Ridomil Gold) @ 2.5g/L water — most effective',
        'Dimethomorph 50 WP @ 1g/L water',
        'Cymoxanil 8% + Mancozeb 64% WP @ 3g/L water',
        'Propamocarb 72.2 SL @ 2ml/L water — systemic treatment'
      ],
      prevention: [
        'Plant in well-drained beds; avoid waterlogging',
        'Use resistant varieties where available',
        'Start protective spray schedule before monsoon arrives',
        'Do NOT use infected material as compost — burn it'
      ],
      cost: [
        'Metalaxyl + Mancozeb costs ₹200-250/100g — but one spray saves entire crop',
        'Bordeaux mixture (copper sulphate + lime) costs under ₹50 for 10L spray',
        'Early action at first lesion sight prevents 80% crop loss'
      ]
    },
    {
      name: 'Tomato Leaf Curl Virus',
      hindi: 'टमाटर पत्ती मरोड़ रोग',
      cause: 'Viral — TLCV, transmitted by whitefly Bemisia tabaci',
      symptoms: ['curl', 'yellow', 'stunted', 'deformed', 'upward curl', 'veins'],
      triggers: ['dry', 'humid', 'all', 'random'],
      stages: ['seedling', 'vegetative'],
      urgency: 'high',
      organic: [
        'Install yellow sticky traps @ 15/acre from transplanting',
        'Spray neem oil 5ml/L + soap 1ml/L to control whitefly vector',
        'Reflective silver-coloured mulch repels whiteflies',
        'Remove and destroy infected plants within first 30 days'
      ],
      chemical: [
        'Imidacloprid 17.8 SL @ 0.3ml/L water for whitefly — soil drench at transplanting',
        'Thiamethoxam 25 WG @ 0.3g/L water',
        'Buprofezin 25 SC @ 2ml/L — targets whitefly nymphs',
        'No cure for virus — vector control is the only management'
      ],
      prevention: [
        'Use TLCV-tolerant varieties: Pusa Rohini, Arka Rakshak, CARI Tomato-1',
        'Maintain tomato-free period of 1-2 months between crops',
        'Install 50-mesh nylon net around nursery beds',
        'Uproot and burn infected plants within 3 weeks of transplanting'
      ],
      cost: [
        'Silver reflective mulch ₹800-1000/roll (100m) — very effective, protects entire nursery',
        'Yellow sticky traps ₹8-12 each — cheapest vector management',
        'Soil drench with Imidacloprid at transplanting costs ₹150-200/acre — protects for 30-40 days'
      ]
    }
  ],

  maize: [
    {
      name: 'Northern Leaf Blight',
      hindi: 'उत्तरी पत्ती अंगमारी',
      cause: 'Fungal — Exserohilum turcicum',
      symptoms: ['long gray', 'cigar shaped', 'tan', 'brown spots', 'leaf blight', 'large lesions'],
      triggers: ['cool', 'humid', 'all', 'patch'],
      stages: ['vegetative', 'flowering', 'fruiting'],
      urgency: 'medium',
      organic: [
        'Spray Trichoderma viride @ 5g/L water fortnightly from silking',
        'Neem-based spray helps slow mild infection',
        'Remove lowest infected leaves to improve air circulation',
        'Avoid excess nitrogen which worsens susceptibility'
      ],
      chemical: [
        'Mancozeb 75 WP @ 2g/L water — spray 2-3 times at 10-day intervals',
        'Propiconazole 25 EC @ 1ml/L water at early silk stage',
        'Azoxystrobin 23 SC @ 1ml/L water',
        'Tebuconazole 25.9 EW @ 1ml/L water for severe cases'
      ],
      prevention: [
        'Plant resistant hybrids: DKC-9108, DHM-117, NK-6240',
        'Crop rotation — avoid maize after maize',
        'Deep ploughing to bury infected stubble',
        'Balanced NPK, avoiding excess nitrogen'
      ],
      cost: [
        'Mancozeb @ 2g/L is cheapest: ₹100 for 100g treats 2-3 acres',
        'Resistant hybrid seeds cost ₹50-80 more — saves 3-4 fungicide sprays',
        'Deep ploughing once reduces disease by 40% — no input cost'
      ]
    },
    {
      name: 'Fall Armyworm',
      hindi: 'फॉल आर्मीवर्म (सैनिक कीट)',
      cause: 'Invasive insect pest — Spodoptera frugiperda',
      symptoms: ['holes', 'eaten', 'frass', 'ragged leaves', 'caterpillar', 'window pane'],
      triggers: ['normal', 'dry', 'all', 'random'],
      stages: ['seedling', 'vegetative'],
      urgency: 'high',
      organic: [
        'Spray Bacillus thuringiensis (Bt) var. kurstaki @ 2g/L water — best organic option',
        'Apply sand + soil mix in whorl to kill early instar larvae',
        'Trichogramma egg parasitoid release @ 50,000/acre',
        'Spray NPV (Spodoptera NPV) @ 250 LE/ha'
      ],
      chemical: [
        'Emamectin benzoate 5 SG @ 0.4g/L water — most effective',
        'Spinosad 45 SC @ 0.3ml/L water — low environmental impact',
        'Chlorantraniliprole 18.5 SC @ 0.4ml/L water',
        'Spinetoram 11.7 SC @ 0.5ml/L water'
      ],
      prevention: [
        'Plant maize early in season before peak armyworm pressure',
        'Install pheromone traps @ 5/acre for monitoring',
        'Bird perches attract natural insect predators',
        'Intercrop with legumes to disrupt pest habitat'
      ],
      cost: [
        'Sand-in-whorl treatment: FREE — highly effective for young larvae',
        'Bt spray costs ₹120-150/100g — 2-3 sprays cover 1 acre completely',
        'Pheromone lures cost ₹40-50 each — tells you exactly when to spray'
      ]
    }
  ],

  sugarcane: [
    {
      name: 'Red Rot of Sugarcane',
      hindi: 'गन्ने का लाल सड़न रोग',
      cause: 'Fungal — Colletotrichum falcatum',
      symptoms: ['red', 'rot', 'stem', 'wilting', 'drying', 'reddish inside', 'black'],
      triggers: ['humid', 'rainy', 'patch', 'all'],
      stages: ['vegetative', 'fruiting', 'harvest'],
      urgency: 'high',
      organic: [
        'Treat setts with Trichoderma viride (4g/L water) for 30 minutes before planting',
        'Soak setts in Bavistin solution (1g/L) for 30 minutes — seed treatment',
        'Uproot and burn all infected stools immediately',
        'Deep summer ploughing to kill fungal spores in soil'
      ],
      chemical: [
        'Sett treatment: Carbendazim 50 WP @ 1g/L water soak for 30 min',
        'Propiconazole 25 EC @ 1ml/L water as foliar spray',
        'Copper oxychloride 50 WP @ 3g/L water drench around infected clumps',
        'There is no effective post-infection chemical — prevention is critical'
      ],
      prevention: [
        'Use disease-free seed setts from certified sources',
        'Use resistant varieties: Co-0238, Co-Pant-84211, CoLk-94184',
        'Avoid excess waterlogging — ensure drainage',
        'Crop rotation every 3-4 years'
      ],
      cost: [
        'Certified disease-free setts cost slightly more but save entire crop worth ₹40,000+/acre',
        'Trichoderma sett treatment costs ₹150-200 for entire planting — best investment',
        'No cure after infection — early roguing prevents complete field loss'
      ]
    }
  ],

  potato: [
    {
      name: 'Potato Late Blight',
      hindi: 'आलू का पछेती झुलसा रोग',
      cause: 'Oomycete — Phytophthora infestans',
      symptoms: ['water soaked', 'black', 'decay', 'wet rot', 'foul smell', 'lesions'],
      triggers: ['humid', 'cool', 'rainy', 'patch'],
      stages: ['vegetative', 'fruiting', 'harvest'],
      urgency: 'high',
      organic: [
        'Spray Bordeaux mixture (1%) or Copper Hydroxide (2.5g/L) at first symptom',
        'Spray Trichoderma viride (5g/L) as bio-protective canopy shield',
        'Remove and destroy infected haulms 10 days before harvesting tubers'
      ],
      chemical: [
        'Cymoxanil 8% + Mancozeb 64% WP @ 2.5g/L water',
        'Dimethomorph 50% WP @ 1g/L water for systemic protection',
        'Metalaxyl 8% + Mancozeb 64% WP @ 2.5g/L at early infection stage'
      ],
      prevention: [
        'Plant certified disease-free seed tubers (Kufri Pukhraj, Kufri Jyoti)',
        'Avoid furrow flood irrigation during misty cloudy periods',
        'Earthing-up 10-15 cm to prevent spores washing down to tubers'
      ],
      cost: [
        'Proper earthing-up costs zero extra and protects tubers from rot worth ₹30,000/acre',
        'Preventive Mancozeb costs ₹120/acre vs ₹900/acre for curative systemic sprays'
      ]
    },
    {
      name: 'Early Blight of Potato',
      hindi: 'आलू का अगेती झुलसा',
      cause: 'Fungal — Alternaria solani',
      symptoms: ['brown spots', 'concentric rings', 'target board', 'yellow halo'],
      triggers: ['humid', 'normal', 'patch'],
      stages: ['seedling', 'vegetative', 'flowering'],
      urgency: 'medium',
      organic: [
        'Spray Neem seed kernel extract (NSKE 5%) or 10,000 PPM Neem oil (3ml/L)',
        'Spray Cow urine diluted 1:8 with water on foliage',
        'Maintain proper crop spacing to enhance air circulation'
      ],
      chemical: [
        'Mancozeb 75% WP @ 2.5g/L water',
        'Chlorothalonil 75% WP @ 2g/L water',
        'Difenoconazole 25% EC @ 0.5ml/L water'
      ],
      prevention: [
        'Follow 3-year crop rotation avoiding Solanaceae crops (tomato, brinjal)',
        'Burn infected plant residues after harvest',
        'Balanced nitrogen application — avoid excess urea'
      ],
      cost: [
        'Neem oil spray costs only ₹80 per spray tank',
        'Crop rotation saves up to ₹15,000 in fungicide applications'
      ]
    }
  ],

  onion: [
    {
      name: 'Purple Blotch of Onion',
      hindi: 'प्याज का बैंगनी धब्बा रोग',
      cause: 'Fungal — Alternaria porri',
      symptoms: ['purple spots', 'sunken', 'yellow halo', 'leaf blight', 'drying leaves'],
      triggers: ['humid', 'rainy', 'warm'],
      stages: ['vegetative', 'flowering', 'harvest'],
      urgency: 'high',
      organic: [
        'Spray Trichoderma viride @ 5g/L water in evening',
        'Foliar spray of fermented butter milk (Chaas) 50ml/L',
        'Apply bio-fungicide Pseudomonas fluorescens @ 10g/L'
      ],
      chemical: [
        'Tebuconazole 25.9% EC @ 1ml/L or Mancozeb 75% WP @ 2.5g/L',
        'Difenoconazole 25% EC @ 1ml/L + sticker (Sandovit) 0.5ml/L',
        'Azoxystrobin 23% SC @ 1ml/L for advanced spread'
      ],
      prevention: [
        'Treat seedlings with Carbendazim (2g/L) for 15 min before transplanting',
        'Avoid excessive overhead irrigation — use drip where feasible',
        'Destroy infected leaves immediately'
      ],
      cost: [
        'Adding a sticker (₹30) doubles fungicide efficacy on waxy onion leaves',
        'Seedling dip costs under ₹50/acre and protects initial 30 days'
      ]
    }
  ],

  chilli: [
    {
      name: 'Chilli Anthracnose & Fruit Rot / Die-Back',
      hindi: 'मिर्च का फल सड़न व डाई-बैक',
      cause: 'Fungal — Colletotrichum capsici',
      symptoms: ['black spots', 'sunken', 'rotting fruit', 'die back', 'twigs drying'],
      triggers: ['humid', 'warm', 'rainy'],
      stages: ['flowering', 'fruiting', 'harvest'],
      urgency: 'high',
      organic: [
        'Seed treatment with Trichoderma viride (10g/kg seed)',
        'Spray Panchagavya 3% or Neem oil 5ml/L at fruit formation',
        'Prune dry twigs 2 inches below infected area'
      ],
      chemical: [
        'Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1ml/L water',
        'Copper Oxychloride 50% WP @ 3g/L or Mancozeb @ 2.5g/L',
        'Tebuconazole 50% + Trifloxystrobin 25% WG @ 0.7g/L'
      ],
      prevention: [
        'Use resistant varieties (Pusa Jwala, Pant C-1)',
        'Avoid collecting seeds from diseased fruits',
        'Ensure proper field drainage and crop rotation'
      ],
      cost: [
        'Seed treatment costs only ₹20/acre and prevents 40% seedling mortality',
        'Protecting pod quality boosts sale price from ₹90/kg to ₹170/kg in Mandi'
      ]
    },
    {
      name: 'Chilli Leaf Curl Virus (Churda-Murda)',
      hindi: 'मिर्च का पत्ता मरोड़ रोग (चुरड़ा-मुरड़ा)',
      cause: 'Viral — Begomovirus transmitted by Whiteflies & Thrips',
      symptoms: ['curled leaves', 'cupping', 'stunted', 'yellow veins', 'puckering'],
      triggers: ['dry', 'hot', 'all'],
      stages: ['seedling', 'vegetative', 'flowering'],
      urgency: 'high',
      organic: [
        'Install yellow and blue sticky traps (25 traps/acre)',
        'Spray Neem Oil (10,000 PPM) @ 3ml/L + Pongamia oil',
        'Spray Agniastra or Dashparni extract (20ml/L)'
      ],
      chemical: [
        'Diafenthiuron 50% WP @ 1.2g/L or Fipronil 5% SC @ 2ml/L',
        'Acetamiprid 20% SP @ 0.3g/L for sucking pest vector control',
        'Flonicamid 50% WG @ 0.3g/L for severe whitefly attacks'
      ],
      prevention: [
        'Grow border rows of maize or jowar as physical barrier against whiteflies',
        'Eradicate weed hosts around field borders',
        'Rogue out and destroy early infected plants'
      ],
      cost: [
        'Yellow sticky traps cost ₹15 each and eliminate 70% of vectors without chemicals',
        'Maize border crop provides green fodder worth ₹2,000 while shielding chilli'
      ]
    }
  ],

  groundnut: [
    {
      name: 'Tikka Leaf Spot of Groundnut',
      hindi: 'मूंगफली का टिक्का रोग',
      cause: 'Fungal — Cercospora personata & C. arachidicola',
      symptoms: ['dark brown spots', 'circular', 'yellow halo', 'leaf drop', 'defoliation'],
      triggers: ['humid', 'warm', 'patch'],
      stages: ['vegetative', 'flowering', 'fruiting'],
      urgency: 'high',
      organic: [
        'Seed treatment with Trichoderma viride @ 4g/kg seed',
        'Foliar spray of 5% Neem Seed Kernel Extract (NSKE)',
        'Apply fermented buttermilk spray (50ml/L water)'
      ],
      chemical: [
        'Carbendazim 12% + Mancozeb 63% WP (Saaf) @ 2g/L water',
        'Chlorothalonil 75% WP @ 2g/L water',
        'Hexaconazole 5% EC @ 2ml/L water'
      ],
      prevention: [
        'Crop rotation with cereals (Jowar, Bajra, Maize)',
        'Destroy volunteer groundnut plants and infected crop residue',
        'Apply gypsum @ 200 kg/acre at pegging stage'
      ],
      cost: [
        'Preventing early defoliation boosts pod yield by up to 350 kg/acre (worth ₹24,000)',
        'Gypsum improves shell thickness and disease resistance at minimal cost'
      ]
    }
  ],

  mustard: [
    {
      name: 'White Rust of Mustard',
      hindi: 'सरसों का सफेद रतुआ रोग',
      cause: 'Oomycete — Albugo candida',
      symptoms: ['white pustules', 'pustules under leaf', 'staghead', 'floral malformation'],
      triggers: ['cool', 'humid', 'cloudy'],
      stages: ['vegetative', 'flowering', 'fruiting'],
      urgency: 'high',
      organic: [
        'Treat seed with Trichoderma viride (6g/kg)',
        'Foliar spray with garlic extract (20g/L) + Neem oil',
        'Remove staghead flower malformations manually'
      ],
      chemical: [
        'Metalaxyl 8% + Mancozeb 64% WP (Ridomil MZ) @ 2g/L water',
        'Mancozeb 75% WP @ 2.5g/L preventative spray at 45 days',
        'Copper Oxychloride 50% WP @ 3g/L'
      ],
      prevention: [
        'Sow timely before 20th October to escape peak disease period',
        'Use resistant varieties (Pusa Mustard-25, NRCHB-101)',
        'Avoid excessive irrigation in January-February'
      ],
      cost: [
        'Timely October sowing costs ZERO rupees and avoids 80% of white rust and aphid damage',
        'Preventative Mancozeb spray saves ₹8,000/acre in oilseed yield loss'
      ]
    }
  ],

  soybean: [
    {
      name: 'Soybean Yellow Mosaic Virus',
      hindi: 'सोयाबीन का पीला मोज़ेक वायरस',
      cause: 'Viral — Mungbean yellow mosaic India virus (Whitefly vector)',
      symptoms: ['yellow patches', 'mosaic pattern', 'stunted growth', 'small pods'],
      triggers: ['humid', 'warm', 'all'],
      stages: ['seedling', 'vegetative', 'flowering'],
      urgency: 'high',
      organic: [
        'Install yellow sticky traps @ 20 traps/acre',
        'Spray Neem Oil (10,000 PPM) @ 3ml/L water',
        'Spray Dashparni Ark (25ml/L) against whiteflies'
      ],
      chemical: [
        'Thiamethoxam 25% WG @ 0.3g/L or Acetamiprid 20% SP @ 0.3g/L',
        'Beta-cyfluthrin + Imidacloprid @ 0.7ml/L for vector management',
        'There is no chemical cure for the virus itself — kill the vector early'
      ],
      prevention: [
        'Sow resistant varieties: JS-20-29, JS-20-34, NRC-86',
        'Seed treatment with Thiamethoxam 30% FS (10ml/kg seed)',
        'Eradicate weed hosts (Parthenium, Ageratum) around borders'
      ],
      cost: [
        'Seed treatment costs ₹60/acre and protects crop during vulnerable initial 25 days',
        'Sticky traps catch millions of whiteflies without recurring chemical costs'
      ]
    }
  ],

  chana: [
    {
      name: 'Fusarium Wilt of Chickpea',
      hindi: 'चने का उकठा रोग',
      cause: 'Fungal — Fusarium oxysporum f. sp. ciceris (Soil-borne)',
      symptoms: ['drooping leaves', 'wilting', 'yellowing', 'stem blackening inside', 'drying'],
      triggers: ['warm', 'dry', 'patch'],
      stages: ['seedling', 'flowering', 'fruiting'],
      urgency: 'high',
      organic: [
        'Seed treatment with Trichoderma viride @ 8-10g/kg seed + Rhizobium',
        'Soil application of Trichoderma (2.5 kg mixed with 100 kg FYM per acre)',
        'Deep summer ploughing to expose fungal chlamydospores to sun'
      ],
      chemical: [
        'Seed treatment with Carbendazim 12% + Mancozeb 63% WP @ 2g/kg seed',
        'Seed treatment with Carboxin 37.5% + Thiram 37.5% DS @ 2g/kg seed',
        'No post-infection foliar spray works for vascular wilt — prevention is sole cure'
      ],
      prevention: [
        'Grow wilt-resistant varieties: JG-11, JG-315, JAKI-9218, Digvijay',
        'Avoid early sowing when soil temperatures exceed 28°C',
        'Rotate with sorghum, wheat or mustard every 3 years'
      ],
      cost: [
        'Trichoderma seed treatment costs only ₹30/acre and saves entire stand from collapse',
        'Wilt-resistant certified seeds cost same as regular seed but guarantee crop survival'
      ]
    }
  ],

  bajra: [
    {
      name: 'Downy Mildew / Green Ear Disease of Pearl Millet',
      hindi: 'बाजरे का हरित बाली / डाउनी मिल्ड्यू रोग',
      cause: 'Oomycete — Sclerospora graminicola',
      symptoms: ['white downy growth', 'pale leaves', 'green leafy earhead', 'stunting'],
      triggers: ['humid', 'cloudy', 'rainy'],
      stages: ['seedling', 'flowering'],
      urgency: 'high',
      organic: [
        'Seed treatment with bio-agent Pseudomonas fluorescens @ 10g/kg',
        'Rogue out and bury green-ear affected plants immediately',
        'Spray fermented garlic-cow urine extract'
      ],
      chemical: [
        'Seed treatment with Metalaxyl 35% WS @ 6g/kg seed',
        'Foliar spray with Metalaxyl 8% + Mancozeb 64% WP @ 2g/L at 20 DAS'
      ],
      prevention: [
        'Sow resistant hybrids: HHB-67 Improved, MPMH-17, GHB-538',
        'Maintain clean field hygiene and avoid water stagnation'
      ],
      cost: [
        'Metalaxyl seed dress costs ₹25/acre and prevents green ear formation'
      ]
    }
  ],

  arhar: [
    {
      name: 'Pigeonpea Fusarium Wilt & Sterility Mosaic',
      hindi: 'अरहर का उकठा व बांझपन मोज़ेक रोग',
      cause: 'Fusarium udum & Pigeonpea sterility mosaic virus (Eriophyid mite)',
      symptoms: ['wilting', 'yellowing', 'bushy pale growth', 'no pod formation'],
      triggers: ['warm', 'dry', 'patch'],
      stages: ['vegetative', 'flowering'],
      urgency: 'high',
      organic: [
        'Soil application of Trichoderma viride enriched in FYM',
        'Spray wettable sulphur @ 3g/L to control mite vector',
        'Crop rotation with tobacco, sorghum or maize'
      ],
      chemical: [
        'Seed treatment: Carbendazim @ 2g/kg + Thiram @ 2g/kg',
        'Spray Fenazaquin 10% EC @ 1.5ml/L or Propargite 57% EC @ 2ml/L for mites'
      ],
      prevention: [
        'Resistant varieties: BDN-711, Asha (ICPL-87119), Maruti',
        'Summer deep ploughing to eliminate resting fungal chlamydospores'
      ],
      cost: [
        'Resistant Asha variety prevents devastating late-stage wilt losses worth ₹35,000/acre'
      ]
    }
  ],

  brinjal: [
    {
      name: 'Bacterial Wilt & Phomopsis Blight of Brinjal',
      hindi: 'बैंगन का जीवाणु उकठा व फल सड़न',
      cause: 'Ralstonia solanacearum & Phomopsis vexans',
      symptoms: ['sudden wilting', 'brown spots', 'rotting fruit', 'collar rot'],
      triggers: ['hot', 'humid', 'wet'],
      stages: ['vegetative', 'fruiting'],
      urgency: 'high',
      organic: [
        'Drench soil with Pseudomonas fluorescens @ 10g/L',
        'Crop rotation avoiding Solanaceae family for 3 seasons',
        'Apply neem cake @ 250 kg/acre in soil'
      ],
      chemical: [
        'Streptocycline @ 1g/10L + Copper Oxychloride @ 3g/L soil drench',
        'Spray Mancozeb 75% WP @ 2.5g/L for phomopsis fruit rot'
      ],
      prevention: [
        'Use resistant rootstocks or varieties: Pant Samrat, Utkal Madhuri',
        'Ensure raised bed cultivation to avoid waterlogging'
      ],
      cost: [
        'Raised bed planting costs minimal labor and prevents 80% of bacterial wilt'
      ]
    }
  ],

  okra: [
    {
      name: 'Yellow Vein Mosaic Virus of Okra (Bhindi)',
      hindi: 'भिंडी का पीली नस मोज़ेक रोग',
      cause: 'Bhendi yellow vein mosaic virus (Whitefly vector: Bemisia tabaci)',
      symptoms: ['yellow network of veins', 'chlorosis', 'hard pale fruits', 'stunting'],
      triggers: ['warm', 'humid', 'all'],
      stages: ['vegetative', 'flowering', 'fruiting'],
      urgency: 'high',
      organic: [
        'Install yellow sticky traps @ 25/acre',
        'Spray 5% Neem Seed Kernel Extract (NSKE) or 10,000 PPM Neem oil (3ml/L)',
        'Rogue out and bury early infected plants'
      ],
      chemical: [
        'Acetamiprid 20% SP @ 0.3g/L or Thiamethoxam 25% WG @ 0.3g/L',
        'Diafenthiuron 50% WP @ 1g/L for heavy whitefly infestation'
      ],
      prevention: [
        'Sow YVMV-resistant varieties: Parbhani Kranti, Arka Anamika, Pusa Sawani',
        'Eradicate alternate weed hosts around field margins'
      ],
      cost: [
        'Using resistant seed like Arka Anamika prevents 90% yield loss without heavy sprays'
      ]
    }
  ],

  banana: [
    {
      name: 'Sigatoka Leaf Spot & Panama Wilt of Banana',
      hindi: 'केले का सिगाटोका पर्ण धब्बा व पनामा रोग',
      cause: 'Mycosphaerella musicola / Fusarium oxysporum f. sp. cubense',
      symptoms: ['spindle spots', 'yellow halos', 'leaf scorching', 'wilting of pseudostem'],
      triggers: ['humid', 'rainy', 'warm'],
      stages: ['vegetative', 'flowering', 'fruiting'],
      urgency: 'high',
      organic: [
        'De-leaf and safely burn severely infected lower leaves',
        'Spray mineral oil / petroleum spray oil @ 10ml/L emulsified with water',
        'Soil application of Trichoderma viride + Pseudomonas fluorescens with compost'
      ],
      chemical: [
        'Propiconazole 25% EC @ 1ml/L + mineral oil 10ml/L',
        'Trifloxystrobin 25% + Tebuconazole 50% WG (Nativo) @ 0.5g/L',
        'Carbendazim 50% WP @ 1g/L pseudostem injection for Panama wilt'
      ],
      prevention: [
        'Plant tissue culture disease-free suckers (Grand Naine / G9)',
        'Ensure proper clump spacing (1.8m x 1.8m) and good drainage channels'
      ],
      cost: [
        'Timely leaf pruning and single oil spray save whole bunch weight by 4-6 kg/plant'
      ]
    }
  ],

  mango: [
    {
      name: 'Mango Anthracnose & Powdery Mildew',
      hindi: 'आम का श्यामवर्ण व भभूतिया रोग',
      cause: 'Colletotrichum gloeosporioides & Oidium mangiferae',
      symptoms: ['black spots on leaves and fruits', 'white powdery blossom blight', 'flower drop'],
      triggers: ['cloudy', 'humid', 'spring'],
      stages: ['flowering', 'fruiting'],
      urgency: 'high',
      organic: [
        'Prune criss-cross branches to allow sunlight penetration',
        'Foliar spray with wettable sulphur (3g/L) during panicle emergence',
        'Post-harvest hot water treatment of fruits at 52°C for 5 minutes'
      ],
      chemical: [
        'Hexaconazole 5% EC @ 1ml/L or Dinocap 48% EC @ 1ml/L during flowering',
        'Azoxystrobin 23% SC @ 1ml/L or Copper Oxychloride 50% WP @ 3g/L for fruit spot'
      ],
      prevention: [
        'Spray before flower buds open, at full bloom, and fruit set stages',
        'Clean orchard floor and destroy mummified fruits and twigs'
      ],
      cost: [
        'Sulphur dust/spray costs only ₹80/kg and protects entire floral flush'
      ]
    }
  ]
};

// ─── Fertilizer Database ──────────────────────────────────────────────────────
const FERTILIZER_DB = {
  rice: {
    N: { base: 120, sandy: 140, clay: 100, loamy: 120, red: 130, alluvial: 115 },
    P: { base: 60, sandy: 70, clay: 50, loamy: 60, red: 65, alluvial: 55 },
    K: { base: 60, sandy: 80, clay: 40, loamy: 60, red: 70, alluvial: 55 },
    organic: ['Compost / FYM 8-10 tonnes/acre at land preparation', 'Azolla biofertilizer in paddy fields (free nitrogen fixation)', 'Vermicompost 3-4 tonnes/acre replaces 30% chemical N'],
    govt: 'PM-KISAN provides ₹6000/year — use for quality seeds and bio-fertilizers'
  },
  wheat: {
    N: { base: 120, sandy: 140, clay: 100, loamy: 120, red: 130, alluvial: 115 },
    P: { base: 60, sandy: 70, clay: 50, loamy: 60, red: 65, alluvial: 55 },
    K: { base: 40, sandy: 60, clay: 30, loamy: 40, red: 50, alluvial: 38 },
    organic: ['FYM / Dung compost 8-10 tonnes/acre', 'Azotobacter biofertilizer seed treatment', 'Green manure crop (sunhemp/dhaincha) ploughed in before wheat'],
    govt: 'Soil Health Card scheme — get free soil testing + fertilizer advice from KVK'
  },
  cotton: {
    N: { base: 100, sandy: 120, clay: 80, loamy: 100, red: 110, alluvial: 95 },
    P: { base: 50, sandy: 60, clay: 40, loamy: 50, red: 55, alluvial: 48 },
    K: { base: 50, sandy: 70, clay: 35, loamy: 50, red: 60, alluvial: 48 },
    organic: ['FYM 10-12 tonnes/acre 3 weeks before sowing', 'Neem cake 200 kg/acre mixed in soil', 'Cotton stalk compost — compost own residue'],
    govt: 'Fertilizer subsidy under NFSA — urea capped at ₹266.50/50kg bag'
  },
  tomato: {
    N: { base: 150, sandy: 180, clay: 120, loamy: 150, red: 160, alluvial: 140 },
    P: { base: 100, sandy: 120, clay: 80, loamy: 100, red: 110, alluvial: 95 },
    K: { base: 100, sandy: 130, clay: 70, loamy: 100, red: 115, alluvial: 95 },
    organic: ['Vermicompost 5-6 tonnes/acre — excellent for tomato', 'Fish emulsion (500ml/acre) through drip as topdress', 'Panchagavya spray (3%) improves flowering'],
    govt: 'Rashtriya Krishi Vikas Yojana (RKVY) provides subsidy on drip irrigation + fertigation'
  },
  maize: {
    N: { base: 100, sandy: 120, clay: 80, loamy: 100, red: 110, alluvial: 95 },
    P: { base: 60, sandy: 70, clay: 50, loamy: 60, red: 65, alluvial: 55 },
    K: { base: 40, sandy: 55, clay: 30, loamy: 40, red: 50, alluvial: 38 },
    organic: ['FYM 8 tonnes/acre before sowing', 'Azotobacter + PSB (Phosphate Solubilizing Bacteria) seed treatment', 'Compost 5-6 tonnes/acre reduces 25% chemical N need'],
    govt: 'National Food Security Mission — subsidy on hybrid maize seeds'
  },
  sugarcane: {
    N: { base: 200, sandy: 240, clay: 160, loamy: 200, red: 220, alluvial: 185 },
    P: { base: 80, sandy: 95, clay: 65, loamy: 80, red: 88, alluvial: 75 },
    K: { base: 120, sandy: 150, clay: 90, loamy: 120, red: 135, alluvial: 110 },
    organic: ['Press mud from sugar mill (free from mill) — 5 tonnes/acre replaces 30% NPK', 'Filter cake application reduces chemical fertilizer by 40%', 'Green manure + Trashcomposting of crop residue'],
    govt: 'State Sugarcane Development Corporation often provides subsidized fertilizers to registered farmers'
  },
  soybean: {
    N: { base: 25, sandy: 30, clay: 20, loamy: 25, red: 28, alluvial: 22 },
    P: { base: 60, sandy: 70, clay: 50, loamy: 60, red: 65, alluvial: 55 },
    K: { base: 40, sandy: 50, clay: 30, loamy: 40, red: 45, alluvial: 38 },
    organic: ['Rhizobium seed inoculation — fixes atmospheric N, saves 50 kg urea/acre', 'PSB + VAM inoculation improves P uptake significantly', 'FYM 5 tonnes/acre reduces all chemical fertilizer needs'],
    govt: 'Rhizobium culture available FREE at most KVK and agricultural colleges'
  },
  mustard: {
    N: { base: 80, sandy: 100, clay: 65, loamy: 80, red: 90, alluvial: 75 },
    P: { base: 40, sandy: 50, clay: 32, loamy: 40, red: 45, alluvial: 38 },
    K: { base: 40, sandy: 50, clay: 30, loamy: 40, red: 45, alluvial: 38 },
    organic: ['Mustard cake used as organic manure returns nutrients to soil', 'FYM 5-6 tonnes/acre before sowing', 'Azotobacter + PSB biofertilizer seed treatment'],
    govt: 'Oilseed production programme — subsidy on mustard seeds and micronutrients'
  },
  potato: {
    N: { base: 150, sandy: 180, clay: 120, loamy: 150, red: 160, alluvial: 140 },
    P: { base: 80, sandy: 95, clay: 65, loamy: 80, red: 88, alluvial: 75 },
    K: { base: 120, sandy: 150, clay: 90, loamy: 120, red: 135, alluvial: 110 },
    organic: ['Well decomposed FYM 12-15 tonnes/acre at earthing up', 'Azotobacter + PSB tuber treatment before planting', 'Neem cake 250 kg/acre reduces soil-borne pathogens and adds organic N'],
    govt: 'Subsidized cold storage grid & KUSUM solar pump scheme available for tuber crops'
  },
  onion: {
    N: { base: 100, sandy: 120, clay: 80, loamy: 100, red: 110, alluvial: 95 },
    P: { base: 50, sandy: 60, clay: 40, loamy: 50, red: 55, alluvial: 48 },
    K: { base: 60, sandy: 75, clay: 45, loamy: 60, red: 65, alluvial: 55 },
    organic: ['Vermicompost 4 tonnes/acre applied at bed preparation', 'Sulphur 20 kg/acre (essential for pungency and storage bulb quality)', 'Trichoderma root dip before transplanting'],
    govt: 'MIDH (Mission for Integrated Development of Horticulture) provides onion storage subsidies'
  },
  chilli: {
    N: { base: 120, sandy: 140, clay: 100, loamy: 120, red: 130, alluvial: 115 },
    P: { base: 60, sandy: 70, clay: 50, loamy: 60, red: 65, alluvial: 55 },
    K: { base: 60, sandy: 80, clay: 45, loamy: 60, red: 70, alluvial: 55 },
    organic: ['Vermicompost 3-4 tonnes/acre at transplanting', 'Panchagavya foliar spray (3%) every 15 days during flowering', 'Castor or Neem cake 200 kg/acre to repel root nematodes'],
    govt: 'Horticulture Mission subsidy on shade nets and drip fertigation systems'
  },
  groundnut: {
    N: { base: 25, sandy: 30, clay: 20, loamy: 25, red: 28, alluvial: 22 },
    P: { base: 50, sandy: 60, clay: 40, loamy: 50, red: 55, alluvial: 48 },
    K: { base: 40, sandy: 50, clay: 30, loamy: 40, red: 45, alluvial: 38 },
    organic: ['Rhizobium leguminosarum seed culture inoculation saves 60% chemical N', 'Gypsum 200 kg/acre at 40-45 DAS (flowering/pegging) is critical for pod filling', 'FYM 5-7 tonnes/acre'],
    govt: 'National Mission on Edible Oils (NMEO-Oilseeds) provides subsidized gypsum & biofertilizers'
  },
  chana: {
    N: { base: 20, sandy: 25, clay: 18, loamy: 20, red: 22, alluvial: 20 },
    P: { base: 50, sandy: 60, clay: 40, loamy: 50, red: 55, alluvial: 48 },
    K: { base: 25, sandy: 35, clay: 20, loamy: 25, red: 30, alluvial: 24 },
    organic: ['Mesorhizobium ciceri + PSB culture (saves ₹500/acre in urea)', 'FYM 4-5 tonnes/acre', 'Foliar spray of 2% Urea or DAP at flowering initiation'],
    govt: 'NFSM-Pulses seed minikit distribution free at Block Agriculture Office'
  },
  arhar: {
    N: { base: 25, sandy: 30, clay: 20, loamy: 25, red: 28, alluvial: 22 },
    P: { base: 50, sandy: 65, clay: 40, loamy: 50, red: 55, alluvial: 48 },
    K: { base: 30, sandy: 40, clay: 25, loamy: 30, red: 35, alluvial: 28 },
    organic: ['Rhizobium biofertilizer seed pelleting', 'Sulphur 20 kg/acre enhances protein content in pulse grain', 'Intercrop with Green Gram or Soybean for bio-diversified N fixation'],
    govt: 'Central MSP procurement assured through NAFED and PM-AASHA portal'
  },
  moong: {
    N: { base: 20, sandy: 25, clay: 18, loamy: 20, red: 22, alluvial: 18 },
    P: { base: 40, sandy: 50, clay: 32, loamy: 40, red: 45, alluvial: 38 },
    K: { base: 20, sandy: 30, clay: 15, loamy: 20, red: 25, alluvial: 18 },
    organic: ['Rhizobium + VAM inoculation', '2% DAP foliar spray at flowering stage for rapid pod setting', 'Vermicompost 2 tonnes/acre'],
    govt: 'Zaid moong cultivation incentive under state pulse mission'
  },
  urad: {
    N: { base: 20, sandy: 25, clay: 18, loamy: 20, red: 22, alluvial: 18 },
    P: { base: 40, sandy: 50, clay: 32, loamy: 40, red: 45, alluvial: 38 },
    K: { base: 20, sandy: 30, clay: 15, loamy: 20, red: 25, alluvial: 18 },
    organic: ['Rhizobium phaseoli seed treatment', 'FYM 4 tonnes/acre', 'Neem oil foliar spray to prevent pod borer attacks'],
    govt: 'Subsidized pulse seed minikits available under NFSM'
  },
  bajra: {
    N: { base: 80, sandy: 100, clay: 65, loamy: 80, red: 88, alluvial: 75 },
    P: { base: 40, sandy: 50, clay: 32, loamy: 40, red: 45, alluvial: 38 },
    K: { base: 30, sandy: 40, clay: 25, loamy: 30, red: 35, alluvial: 28 },
    organic: ['Azospirillum + PSB seed treatment', 'FYM 5 tonnes/acre', 'Crop residue mulching preserves root moisture in dryland soil'],
    govt: 'Shree Anna (Millet Initiative) gives financial assistance and input subsidies'
  },
  jowar: {
    N: { base: 80, sandy: 100, clay: 65, loamy: 80, red: 90, alluvial: 75 },
    P: { base: 40, sandy: 50, clay: 32, loamy: 40, red: 45, alluvial: 38 },
    K: { base: 40, sandy: 50, clay: 30, loamy: 40, red: 45, alluvial: 38 },
    organic: ['Azospirillum bio-inoculant', 'Compost 6 tonnes/acre', 'Zinc Sulphate 15 kg/acre at basal stage'],
    govt: 'National Millet Mission incentives for dryland farming'
  },
  brinjal: {
    N: { base: 120, sandy: 140, clay: 100, loamy: 120, red: 130, alluvial: 115 },
    P: { base: 60, sandy: 75, clay: 50, loamy: 60, red: 65, alluvial: 55 },
    K: { base: 60, sandy: 75, clay: 45, loamy: 60, red: 65, alluvial: 55 },
    organic: ['Vermicompost 4 tonnes/acre', 'Panchagavya (3%) foliar spray every 10 days', 'Neem cake 200 kg/acre to control root knot nematodes'],
    govt: 'MIDH vegetable cluster subsidies for solar sprayers & mulching'
  },
  okra: {
    N: { base: 100, sandy: 120, clay: 80, loamy: 100, red: 110, alluvial: 95 },
    P: { base: 50, sandy: 60, clay: 40, loamy: 50, red: 55, alluvial: 48 },
    K: { base: 50, sandy: 65, clay: 40, loamy: 50, red: 55, alluvial: 48 },
    organic: ['FYM 8-10 tonnes/acre at ploughing', 'Azotobacter seed dressing', 'Fermented Jeevamrit drenching twice during active flowering'],
    govt: 'Horticulture mission drip irrigation subsidy up to 70%'
  },
  banana: {
    N: { base: 200, sandy: 250, clay: 170, loamy: 200, red: 220, alluvial: 190 },
    P: { base: 60, sandy: 75, clay: 50, loamy: 60, red: 65, alluvial: 55 },
    K: { base: 300, sandy: 360, clay: 250, loamy: 300, red: 330, alluvial: 280 },
    organic: ['Vermicompost 8-10 kg per plant in 3 split doses', 'Neem cake 500g/plant at pit digging', 'Pseudomonas fluorescens root dip against Panama wilt'],
    govt: 'State Banana Board tissue culture seedling subsidy + micro-irrigation assistance'
  },
  mango: {
    N: { base: 100, sandy: 120, clay: 80, loamy: 100, red: 110, alluvial: 90 },
    P: { base: 50, sandy: 60, clay: 40, loamy: 50, red: 55, alluvial: 45 },
    K: { base: 100, sandy: 125, clay: 80, loamy: 100, red: 110, alluvial: 95 },
    organic: ['FYM 40-50 kg per bearing tree post-monsoon (September)', 'Bone meal / rock phosphate 2 kg/tree', 'Paclobutrazol application strictly per orchardist schedule'],
    govt: 'Horticulture Mission rejuvenation subsidy for old orchards'
  },
  ginger: {
    N: { base: 100, sandy: 120, clay: 80, loamy: 100, red: 110, alluvial: 95 },
    P: { base: 50, sandy: 65, clay: 40, loamy: 50, red: 55, alluvial: 48 },
    K: { base: 100, sandy: 125, clay: 80, loamy: 100, red: 110, alluvial: 95 },
    organic: ['Trichoderma enriched FYM 10 tonnes/acre to prevent rhizome rot', 'Green leaf mulching (3-4 tonnes/acre) in 3 intervals', 'Neem cake 300 kg/acre'],
    govt: 'Spices Board assistance for organic certification and processing dryers'
  },
  turmeric: {
    N: { base: 120, sandy: 140, clay: 95, loamy: 120, red: 130, alluvial: 110 },
    P: { base: 60, sandy: 75, clay: 50, loamy: 60, red: 65, alluvial: 55 },
    K: { base: 90, sandy: 115, clay: 70, loamy: 90, red: 100, alluvial: 85 },
    organic: ['FYM 12 tonnes/acre at basal ploughing', 'Heavy leaf mulching immediately after planting', 'Azospirillum + PSB rhizome slurry dip'],
    govt: 'National Spices Mission subsidy on solar boiler & polishers'
  },
  tea: {
    N: { base: 120, sandy: 135, clay: 105, loamy: 120, red: 125, alluvial: 115 },
    P: { base: 40, sandy: 50, clay: 30, loamy: 40, red: 45, alluvial: 38 },
    K: { base: 80, sandy: 95, clay: 65, loamy: 80, red: 85, alluvial: 75 },
    organic: ['Composted tea prunings returned to soil', 'Vermicompost 3 tonnes/ha', 'Bio-fertilizer consortium in split applications'],
    govt: 'Tea Board of India subsidy for small tea growers (STGs) and organic conversion'
  },
  coffee: {
    N: { base: 140, sandy: 160, clay: 120, loamy: 140, red: 150, alluvial: 130 },
    P: { base: 90, sandy: 105, clay: 75, loamy: 90, red: 95, alluvial: 85 },
    K: { base: 120, sandy: 145, clay: 100, loamy: 120, red: 130, alluvial: 115 },
    organic: ['Coffee pulp compost 5 tonnes/acre', 'Dolomite/Lime application to balance acidic hill soils', 'Shade tree litter composting'],
    govt: 'Coffee Board replantation and water harvesting subsidy'
  },
  jute: {
    N: { base: 60, sandy: 75, clay: 50, loamy: 60, red: 65, alluvial: 55 },
    P: { base: 30, sandy: 40, clay: 25, loamy: 30, red: 35, alluvial: 28 },
    K: { base: 30, sandy: 40, clay: 25, loamy: 30, red: 35, alluvial: 28 },
    organic: ['FYM 5 tonnes/acre before sowing', 'Azotobacter seed treatment', 'Composted jute leaves incorporate naturally'],
    govt: 'JCI (Jute Corporation of India) certified seed distribution scheme'
  }
};

function getFertilizerData(crop) {
  const key = (crop || '').toLowerCase().trim();
  if (FERTILIZER_DB[key]) return FERTILIZER_DB[key];
  const found = Object.keys(FERTILIZER_DB).find(k => key.includes(k) || k.includes(key));
  if (found) return FERTILIZER_DB[found];

  const cereals = ['ragi', 'barley', 'jowar', 'millet', 'oat', 'sorghum', 'finger millet', 'pearl millet'];
  const pulses = ['pulse', 'dal', 'gram', 'pea', 'lentil', 'masoor', 'rajma', 'cowpea', 'moong', 'urad'];
  const alliums = ['garlic', 'leek', 'shallot', 'spring onion'];
  const vegetables = ['cabbage', 'cauliflower', 'cucumber', 'gourd', 'spinach', 'carrot', 'radish', 'capsicum', 'pumpkin'];
  const fruits = ['guava', 'papaya', 'apple', 'citrus', 'orange', 'pomegranate', 'grapes', 'lychee', 'jackfruit'];
  const oilseeds = ['sunflower', 'sesame', 'til', 'castor', 'safflower', 'linseed', 'tobacco', 'hemp'];
  const plantation = ['rubber', 'coconut', 'arecanut', 'cashew', 'cardamom'];

  if (cereals.some(p => key.includes(p))) {
    return {
      N: { base: 80, sandy: 100, clay: 65, loamy: 80, red: 90, alluvial: 75 },
      P: { base: 40, sandy: 50, clay: 32, loamy: 40, red: 45, alluvial: 38 },
      K: { base: 30, sandy: 45, clay: 22, loamy: 30, red: 38, alluvial: 28 },
      organic: ['FYM 6-8 tonnes/acre before sowing', 'Azotobacter biofertilizer seed treatment', 'Compost mulching after sowing reduces 20% chemical N need'],
      govt: 'National Food Security Mission (NFSM) — coarse cereals subsidy & minikit distribution'
    };
  }
  if (alliums.some(p => key.includes(p))) {
    return {
      N: { base: 100, sandy: 120, clay: 80, loamy: 100, red: 110, alluvial: 95 },
      P: { base: 50, sandy: 60, clay: 40, loamy: 50, red: 55, alluvial: 48 },
      K: { base: 60, sandy: 75, clay: 48, loamy: 60, red: 68, alluvial: 55 },
      organic: ['FYM 10-12 tonnes/acre', 'Neem cake 200 kg/acre prevents soil-borne pathogens', 'Sulphur 30 kg/acre for quality bulb development'],
      govt: 'MIDH Horticulture Development Mission — input subsidy for allium crops'
    };
  }
  if (pulses.some(p => key.includes(p))) {
    return {
      N: { base: 25, sandy: 30, clay: 20, loamy: 25, red: 28, alluvial: 22 },
      P: { base: 50, sandy: 60, clay: 40, loamy: 50, red: 55, alluvial: 48 },
      K: { base: 25, sandy: 35, clay: 20, loamy: 25, red: 30, alluvial: 24 },
      organic: ['Rhizobium biofertilizer seed culture fixes nitrogen naturally', 'FYM 4-5 tonnes/acre', 'Sulphur 20 kg/acre boosts pulse grain protein'],
      govt: 'NFSM-Pulses minikit scheme & PM-AASHA procurement support'
    };
  }
  if (oilseeds.some(p => key.includes(p))) {
    return {
      N: { base: 60, sandy: 75, clay: 50, loamy: 60, red: 68, alluvial: 55 },
      P: { base: 40, sandy: 50, clay: 32, loamy: 40, red: 45, alluvial: 38 },
      K: { base: 40, sandy: 50, clay: 30, loamy: 40, red: 45, alluvial: 38 },
      organic: ['Oil cake compost 200 kg/acre', 'Sulphur application (25 kg/acre) increases oil percentage by 3-4%', 'FYM 5 tonnes/acre'],
      govt: 'National Mission on Edible Oils (NMEO) oilseed input subsidy'
    };
  }
  if (fruits.some(p => key.includes(p)) || plantation.some(p => key.includes(p))) {
    return {
      N: { base: 120, sandy: 140, clay: 100, loamy: 120, red: 130, alluvial: 110 },
      P: { base: 60, sandy: 75, clay: 50, loamy: 60, red: 65, alluvial: 55 },
      K: { base: 140, sandy: 170, clay: 110, loamy: 140, red: 155, alluvial: 130 },
      organic: ['Well decomposed FYM 20-30 kg per tree', 'Vermicompost 5 kg/plant', 'Micronutrient foliar spray (Zinc, Boron, Iron) at bloom'],
      govt: 'MIDH (Mission for Integrated Development of Horticulture) orchard subsidy'
    };
  }
  if (vegetables.some(p => key.includes(p))) {
    return {
      N: { base: 110, sandy: 130, clay: 90, loamy: 110, red: 120, alluvial: 100 },
      P: { base: 60, sandy: 70, clay: 50, loamy: 60, red: 65, alluvial: 55 },
      K: { base: 70, sandy: 90, clay: 55, loamy: 70, red: 80, alluvial: 65 },
      organic: ['Vermicompost 4-5 tonnes/acre', 'Panchagavya 3% spray during vegetative flush', 'Neem cake 200 kg/acre'],
      govt: 'RKVY horticulture drip irrigation subsidy'
    };
  }

  return {
    N: { base: 100, sandy: 120, clay: 80, loamy: 100, red: 110, alluvial: 95 },
    P: { base: 50, sandy: 60, clay: 40, loamy: 50, red: 55, alluvial: 48 },
    K: { base: 50, sandy: 65, clay: 40, loamy: 50, red: 55, alluvial: 48 },
    organic: ['Compost / FYM 8-10 tonnes/acre at basal ploughing', 'Azotobacter or Azospirillum bio-inoculants', 'Vermicompost 2-3 tonnes/acre reduces 25% chemical N requirement'],
    govt: 'Soil Health Card scheme — free soil testing & customized advice at your nearest KVK'
  };
}


// ─── Navigation ────────────────────────────────────────────────────────────────
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item[data-target], .quick-tile[data-target], .mn-item[data-target]');
  navItems.forEach(btn => {
    btn.addEventListener('click', () => switchModule(btn.dataset.target));
  });

  // Mobile hamburger
  const hamburger = document.getElementById('hamburger-btn');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const isOpen = sidebar.classList.toggle('mobile-open');
      overlay.classList.toggle('show', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
    });
  }
  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('mobile-open');
      overlay.classList.remove('show');
      if (hamburger) hamburger.setAttribute('aria-expanded', false);
    });
  }

  // Profile
  const editBtn = document.getElementById('profile-edit-btn');
  const modal = document.getElementById('profile-modal');
  const saveBtn = document.getElementById('profile-save-btn');

  if (editBtn) editBtn.addEventListener('click', () => {
    modal.style.display = modal.style.display === 'none' ? 'block' : 'none';
  });
  if (saveBtn) saveBtn.addEventListener('click', saveProfile);
}

function switchModule(target) {
  // Update panels
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  const panel = document.getElementById(`panel-${target}`);
  if (panel) panel.classList.add('active');

  // Update desktop nav
  document.querySelectorAll('.nav-item[data-target]').forEach(n => {
    n.classList.toggle('active', n.dataset.target === target);
    n.setAttribute('aria-current', n.dataset.target === target ? 'page' : 'false');
  });

  // Update mobile nav
  document.querySelectorAll('.mn-item[data-target]').forEach(n => {
    n.classList.toggle('active', n.dataset.target === target);
  });

  AppState.activeModule = target;

  // Update header
  const titles = {
    flow: ['🌾 End-to-End AI Flow', 'Complete farmer journey: Leaf Photo + Weather + Mandi ➔ Smart Decision'],
    dashboard: ['🏠 Dashboard', 'Your daily farming intelligence brief'],
    disease: ['🦠 Disease Detector', 'AI-powered crop disease diagnosis'],
    weather: ['🌦️ Weather Advisor', 'Weather-based farming recommendations'],
    market: ['📈 Market Analyst', 'Price trends & sell/hold analysis'],
    fertilizer: ['🌱 Fertilizer Planner', 'Customized NPK & organic plans'],
    decision: ['🧠 Smart Decision Engine', 'All-in-one farming decision support'],
    about: ['ℹ️ About AgriAI', 'Explore AgriAI v1 by Aman Vishwakarma, its tools and how to use them']
  };
  const t = titles[target] || ['AgriAI', ''];
  const titleEl = document.getElementById('header-title-text');
  const subEl = document.getElementById('header-sub-text');
  if (titleEl) titleEl.textContent = t[0];
  if (subEl) subEl.textContent = t[1];

  // Close mobile sidebar
  document.getElementById('sidebar')?.classList.remove('mobile-open');
  document.getElementById('sidebar-overlay')?.classList.remove('show');

  document.getElementById('hamburger-btn').setAttribute('aria-expanded','false');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

// ─── Clock ────────────────────────────────────────────────────────────────────
function updateClock() {
  const el = document.getElementById('header-clock');
  const weatherEl = document.getElementById('header-weather');
  if (!el) return;
  const now = new Date();
  const h = now.getHours(), m = now.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 || 12;
  const mm = String(m).padStart(2, '0');
  el.textContent = `${hh}:${mm} ${ampm}`;

  // Update greeting
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 21 ? 'Good evening' : 'Good night';
  const greetEl = document.getElementById('profile-greeting');
  if (greetEl) greetEl.textContent = `${greeting}, Farmer! 🌾`;

  const subEl = document.getElementById('header-sub-text');
  if (AppState.activeModule === 'dashboard' && subEl) {
    subEl.textContent = `${greeting}, Farmer! Here's your daily intelligence brief.`;
  }

}

// ─── Profile ──────────────────────────────────────────────────────────────────
function saveProfile(restoring = false) {
  const p = {
    name: document.getElementById('p-farmer-name')?.value || 'Farmer',
    village: document.getElementById('p-village')?.value || '',
    district: document.getElementById('p-district')?.value || '',
    state: document.getElementById('p-state')?.value || '',
    crop: document.getElementById('p-crop')?.value || '',
    cropLabel: document.getElementById('p-crop')?.selectedOptions[0]?.text || '',
    stage: document.getElementById('p-stage')?.value || '',
    stageLabel: document.getElementById('p-stage')?.selectedOptions[0]?.text || '',
    soil: document.getElementById('p-soil')?.value || '',
    soilLabel: document.getElementById('p-soil')?.selectedOptions[0]?.text || '',
    acres: document.getElementById('p-acres')?.value || ''
  };
  AppState.profile = p;

  // Update display
  const nameEl = document.getElementById('profile-name-display');
  const metaEl = document.getElementById('profile-meta-display');
  if (nameEl) nameEl.textContent = p.name;
  if (metaEl) metaEl.innerHTML = `
    <span class="profile-chip">📍 ${esc([p.village, p.district, p.state].filter(Boolean).join(', ')) || 'Location not set'}</span>
    <span class="profile-chip">🌾 ${p.cropLabel || 'Crop not set'}</span>
    <span class="profile-chip">🌱 ${p.stageLabel || 'Stage not set'}</span>
    ${p.acres ? `<span class="profile-chip">📐 ${p.acres} Acres</span>` : ''}
  `;

  // Hide modal
  document.getElementById('profile-modal').style.display = 'none';

  syncFarm(p);
  if (restoring !== true) showToast('Farm profile saved.', 'ok');
}

function animateCounter(el, start, end, duration, suffix = '') {
  const startTime = performance.now();
  function update(time) {
    const elapsed = time - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(start + (end - start) * eased) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function renderDiseaseResults(results, affected) {
  const container = document.getElementById('disease-results');
  const cardsContainer = document.getElementById('disease-cards-container');
  const urgencyBar = document.getElementById('d-urgency-bar');
  const urgencyIcon = document.getElementById('d-urgency-icon');
  const urgencyText = document.getElementById('d-urgency-text');
  const tipsList = document.getElementById('disease-tips-list');

  if (!container) return;

  // Set urgency from top result
  const topDisease = results[0];
  const urgency = topDisease.urgency || 'medium';
  const urgencyMessages = {
    high: { icon: '🚨', text: `URGENT — Act within 24-48 hours! ${affected > 50 ? 'Over 50% field affected — critical.' : 'Spread risk is high.'}`, class: 'high' },
    medium: { icon: '⚠️', text: `MODERATE — Take action within 3-5 days. Monitor spread daily.`, class: 'medium' },
    low: { icon: '✅', text: `LOW RISK — Act within 1 week. Continue monitoring closely.`, class: 'low' }
  };
  const um = urgencyMessages[urgency];
  urgencyBar.className = `urgency-bar ${um.class}`;
  urgencyIcon.textContent = um.icon;
  urgencyText.textContent = topDisease.photo ? topDisease.cause : 'Symptom match only. Confirm with a crop adviser.';

  // Render disease cards
  cardsContainer.innerHTML = results.map((d, i) => `
    <div class="disease-card ${i === 0 ? 'top' : ''}">
      <div class="d-header">
        <div class="d-names">
          <div class="d-name">${i === 0 ? '🔴 ' : i === 1 ? '🟡 ' : '🟢 '}${d.name}</div>
          <div class="d-hindi">${d.hindi}</div>
          <div class="d-cause">${d.cause}</div>
        </div>
        <span class="conf-badge ${d.confidence > 70 ? 'high' : d.confidence > 45 ? 'medium' : 'low'}">
          ${d.confidence}% match
        </span>
      </div>
      <div class="conf-bar-wrap">
        <div class="conf-bar-labels">
          <span>${d.photo ? 'Model score' : 'Symptom and context overlap'}</span>
          <span>${d.confidence}%</span>
        </div>
        <div class="conf-track">
          <div class="conf-fill" data-width="${d.confidence}" style="width:0%"></div>
        </div>
      </div>
      <div class="treat-tabs">
        <button class="treat-tab active" onclick="switchTreatTab(this, 'organic-${i}')">🌿 Organic Treatment</button>
        <button class="treat-tab" onclick="switchTreatTab(this, 'chemical-${i}')">💊 Chemical Treatment</button>
        <button class="treat-tab" onclick="switchTreatTab(this, 'prevent-${i}')">🛡️ Prevention</button>
      </div>
      <div class="treat-panel active" id="organic-${i}">
        <ul class="treat-list">${d.organic.map(t => `<li>${t}</li>`).join('')}</ul>
      </div>
      <div class="treat-panel" id="chemical-${i}">
        <ul class="treat-list">${d.chemical.map(t => `<li>${t}</li>`).join('')}</ul>
      </div>
      <div class="treat-panel" id="prevent-${i}">
        <div class="prevention-box">
          <div class="pb-title">🛡️ Prevention Strategy</div>
          <ul class="pb-list">${d.prevention.map(t => `<li>${t}</li>`).join('')}</ul>
        </div>
      </div>
    </div>
  `).join('');

  // Cost tips from top disease
  if (tipsList && topDisease.cost) {
    tipsList.innerHTML = topDisease.cost.map(t => `<li>${t}</li>`).join('');
  }

  container.classList.add('visible');

  // Animate confidence bars
  requestAnimationFrame(() => {
    document.querySelectorAll('.conf-fill[data-width]').forEach(el => {
      setTimeout(() => { el.style.width = el.dataset.width + '%'; }, 200);
    });
  });

  // Add alert to dashboard
  addAlert(
    `${topDisease.name} possible match on your ${document.getElementById('d-crop')?.selectedOptions[0]?.text || 'crop'}`,
    `${topDisease.confidence}% match — urgency: ${urgency.toUpperCase()}. Check Disease Detector for treatment.`,
    urgency === 'high' ? 'danger' : urgency === 'medium' ? 'warn' : 'info'
  );

  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function switchTreatTab(btn, panelId) {
  const card = btn.closest('.disease-card');
  card.querySelectorAll('.treat-tab').forEach(t => t.classList.remove('active'));
  card.querySelectorAll('.treat-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(panelId)?.classList.add('active');
}

// ─── Weather Advisor ──────────────────────────────────────────────────────────
function renderWeatherResults({crop,stage,temp,rain,humidity,forecast,forecastData}) {
  const days = forecastData.map((d,i)=>i===0?'Today':d.date.slice(5).split('-').reverse().join('/'));

  const forecastRow = document.getElementById('weather-forecast-row');
  if (forecastRow) {
    forecastRow.innerHTML = forecastData.map((d, i) => `
      <div class="wf-card ${i === 0 ? 'today' : ''}">
        <div class="wf-day">${days[i]}</div>
        <span class="wf-icon">${d.icon}</span>
        <div class="wf-temp">${d.temp}°C</div>
        <div class="wf-rain">💧 ${d.rain}mm</div>
        <div class="wf-hum">💦 ${d.hum}%</div>
      </div>
    `).join('');
  }

  // Generate actions based on conditions
  const actions = generateWeatherActions(crop, stage, temp, rain, humidity, forecast, forecastData);
  const actionList = document.getElementById('weather-action-list');
  if (actionList) {
    actionList.innerHTML = actions.map(a => `
      <div class="wa-card">
        <div class="wa-day">${a.day}</div>
        <div class="wa-title">${a.icon} ${a.title}</div>
        <div class="wa-desc">${a.desc}</div>
      </div>
    `).join('');
  }

  // Generate risk alerts
  const risks = generateRisks(crop, temp, rain, humidity, forecast, stage);
  const riskCards = document.getElementById('weather-risk-cards');
  if (riskCards) {
    riskCards.innerHTML = risks.map(r => `
      <div class="risk-card ${r.level}">
        <span class="rc-icon">${r.icon}</span>
        <div class="rc-body">
          <div class="rc-title">${r.title}</div>
          <div class="rc-desc">${r.desc}</div>
        </div>
        <span class="rc-badge ${r.level}">${r.level.toUpperCase()}</span>
      </div>
    `).join('');
  }

  // Best timing
  const timing = generateTiming(crop, stage, temp, humidity, forecast);
  const timingList = document.getElementById('weather-timing-list');
  if (timingList) {
    timingList.innerHTML = `<div class="weather-actions" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));">` +
      timing.map(t => `
        <div class="wa-card">
          <div class="wa-day">${t.activity}</div>
          <div class="wa-title">${t.emoji} Best Time</div>
          <div class="wa-desc">${t.time}</div>
        </div>
      `).join('') + '</div>';
  }

  document.getElementById('weather-results').classList.add('visible');

  addAlert(
    `Weather update: ${temp}°C, ${humidity}% humidity, ${rain}mm rain`,
    'New weather-based farming advice generated. Check Weather Advisor.',
    humidity > 80 || temp > 40 ? 'warn' : 'info'
  );
}

function generateWeatherActions(crop, stage, temp, rain, humidity, forecast, days) {
  if (!days.length) return [
    {day:'Local readings',icon:'🌡️',title:temp>35?'Check for heat stress':'Check field conditions',desc:temp + '°C and ' + humidity + '% humidity from your inputs.'},
    {day:'Past week',icon:'💧',title:'Check soil moisture',desc:rain + ' mm entered. No five-day forecast is available.'}
  ];
  const wettest = days.reduce((a,b)=>a.rain>b.rain?a:b);
  const warmest = days.reduce((a,b)=>a.temp>b.temp?a:b);
  const wet = wettest.rain >= 1;
  return [
    {day:wettest.date, icon:'💧', title:wet ? 'Check drainage before rain' : 'Check soil moisture',
     desc:'Peak forecast rainfall is ' + wettest.rain + ' mm. ' +
        (wet ? 'Check drainage channels and protect stored produce.' : 'Check root-zone moisture before planning irrigation.')},
    {day:warmest.date, icon:'🌡️', title:warmest.temp>=35 ? 'Watch for heat stress' : 'Plan field work',
     desc:'Highest forecast temperature is ' + warmest.temp + '°C. Check ' + crop + ' at the ' + stage + ' stage for signs of stress.'},
    {day:'Next five days', icon:'🌿', title:humidity>75?'Monitor leaf moisture':'Inspect the crop',
     desc:'Forecast rainfall totals ' + days.reduce((sum,d)=>sum+d.rain,0).toFixed(1) + ' mm. Compare this with the last seven days (' + rain + ' mm).'}
  ];
}

function generateRisks(crop, temp, rain, humidity, forecast, stage) {
  const risks = [];

  if (humidity > 80 && forecast === 'rainy') {
    risks.push({ icon: '🍄', title: 'Fungal Disease Outbreak', desc: `Very high humidity (${humidity}%) + rain — prime conditions for blast, rust, blight. Scout daily.`, level: 'critical' });
  }
  if (temp > 40) {
    risks.push({ icon: '🌡️', title: 'Heat Stress', desc: `Temperature ${temp}°C causes flower/grain abortion in ${crop}. Irrigate immediately and apply shade nets if possible.`, level: 'critical' });
  }
  if (rain > 100) {
    risks.push({ icon: '🌊', title: 'Waterlogging / Flooding Risk', desc: 'Excessive rainfall may cause field flooding. Ensure drainage channels are open. Check root-zone moisture before irrigating again.', level: 'critical' });
  }
  if (temp < 10) {
    risks.push({ icon: '❄️', title: 'Cold Stress / Frost Risk', desc: `Low temperature ${temp}°C can kill seedlings and affect pollination. Cover young plants with nets or spray water at frost risk.`, level: 'warning' });
  }
  if (humidity > 70 && humidity <= 80) {
    risks.push({ icon: '🦟', title: 'Pest Pressure Likely', desc: 'Moderate-high humidity attracts aphids, thrips, and whitefly. Install sticky traps and scout for pest colonies.', level: 'warning' });
  }
  if (forecast === 'sunny' && stage === 'flowering') {
    risks.push({ icon: '💐', title: 'Pollen Viability Risk', desc: 'Extreme heat during flowering reduces pollen viability. Irrigate in early morning. Avoid urea application.', level: 'warning' });
  }
  if (!risks.length) {
    risks.push({ icon: '✅', title: 'Overall Conditions Favourable', desc: `Weather conditions are suitable for ${crop} at ${stage} stage. Continue regular monitoring.`, level: 'safe' });
  }

  return risks.slice(0, 4);
}

function generateTiming(crop, stage, temp, humidity, forecast) {
  const isHot = temp > 34;
  const isRainy = forecast === 'rainy';
  return [
    { activity: 'Irrigation', emoji: '💧', time: isHot ? '5:30–8:00 AM (before heat)' : '6:00–9:00 AM or 5:00–7:00 PM' },
    { activity: 'Pesticide Spray', emoji: '🧪', time: isRainy ? 'Wait 2-3 dry days after rain' : '6:30–9:00 AM (avoid afternoon wind)' },
    { activity: 'Fertilizer Apply', emoji: '🌱', time: isRainy ? 'Apply 1-2 days before light rain' : 'Early morning after light irrigation' },
    { activity: 'Harvesting', emoji: '🌾', time: stage === 'harvest' ? '7:00–11:00 AM (low humidity, less moisture)' : 'Not yet — monitor crop maturity' },
    { activity: 'Field Scouting', emoji: '👁️', time: '6:00–8:00 AM (pests visible, cool)' },
    { activity: 'Labour Work', emoji: '👷', time: isHot ? '6:00–10:00 AM, then 4:00–7:00 PM' : '7:00 AM–12:00 PM' }
  ];
}

function drawPriceChart(prices, dates) {
  const svg = document.getElementById('price-svg');
  if (!svg || !prices) return;

  // Redraw labels in screen pixels when the chart container changes size.
  if (!svg.sizeObserver) {
    svg.sizeObserver = new ResizeObserver(() => {
      if (svg.clientWidth && svg.clientWidth !== svg.plotWidth && svg.childElementCount) {
        drawPriceChart(svg.plotPrices, svg.plotDates);
      }
    });
    svg.sizeObserver.observe(svg);
  }
  svg.plotPrices = prices;
  svg.plotDates = dates;
  svg.plotWidth = svg.clientWidth;
  const W = Math.max(240,svg.plotWidth), H = 150, pad = {top:12,right:19,bottom:30,left:53};
  svg.setAttribute('viewBox', '0 0 ' + W + ' 160');
  const w = W - pad.left - pad.right;
  const h = H - pad.top - pad.bottom;
  const min = Math.min(...prices) * 0.96;
  const max = Math.max(...prices) * 1.04;

  const x = i => prices.length === 1 ? pad.left + w/2 : pad.left + (i / Math.max(1,prices.length - 1)) * w;
  const y = v => pad.top + h - ((v - min) / (max - min)) * h;
  const pts = prices.map((v, i) => `${x(i)},${y(v)}`).join(' ');

  // Area under curve
  const areaPath = `M${x(0)},${y(prices[0])} ${prices.map((v, i) => `L${x(i)},${y(v)}`).join(' ')} L${x(prices.length - 1)},${pad.top + h} L${pad.left},${pad.top + h} Z`;

  svg.innerHTML = `
    <defs>
      <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#22c55e" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="#22c55e" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="${areaPath}" fill="url(#chartGrad)"/>
    <polyline points="${pts}" fill="none" stroke="#22c55e" stroke-width="2" stroke-linejoin="round"/>
    ${prices.map((v, i) => `
      <circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${v === Math.max(...prices) ? '#f59e0b' : '#22c55e'}" stroke="#060e1a" stroke-width="1.5"/>
    `).join('')}
    ${dates.map((m, i) => w < (dates.length-1)*37 && i%2 ? "" : `
      <text x="${x(i)}" y="${pad.top + h + 20}" text-anchor="middle" font-size="9" fill="#475569">${m}</text>
    `).join('')}
    ${[min, (min + max) / 2, max].map(v => `
      <line x1="${pad.left}" y1="${y(v)}" x2="${W - pad.right}" y2="${y(v)}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="4,4"/>
      <text x="${pad.left - 5}" y="${y(v) + 3}" text-anchor="end" font-size="9" fill="#475569">₹${Math.round(v)}</text>
    `).join('')}
  `;
}

// ─── Fertilizer Planner ────────────────────────────────────────────────────────
function analyzeFertilizer() {
  const crop = document.getElementById('f-crop')?.value || 'rice';
  const soil = document.getElementById('f-soil')?.value || 'loamy';
  const stage = document.getElementById('f-stage')?.value || 'vegetative';
  const acres = parseFloat(document.getElementById('f-acres')?.value || 1);
  const prevCrop = document.getElementById('f-prev-crop')?.value || 'none';
  const irrigation = document.getElementById('f-irrigation')?.value || 'canal';

  if (!byId('f-acres').checkValidity()) return showToast('Enter a valid farm area in acres.', 'warn');
  renderFertilizerResults({ crop, soil, stage, acres, prevCrop, irrigation });
}

function renderFertilizerResults({ crop, soil, stage, acres, prevCrop, irrigation }) {
  const db = getFertilizerData(crop);

  // Calculate NPK (kg/acre)
  let N = db.N[soil] || db.N.base;
  let P = db.P[soil] || db.P.base;
  let K = db.K[soil] || db.K.base;

  // Adjust for previous crop
  if (prevCrop === 'legume') N = Math.round(N * 0.75); // legumes fix N
  if (prevCrop === 'cereal') { P = Math.round(P * 1.1); K = Math.round(K * 1.05); }

  // Adjust for drip irrigation (more efficient — reduce by 20%)
  if (irrigation === 'drip') { N = Math.round(N * 0.8); P = Math.round(P * 0.85); K = Math.round(K * 0.85); }

  // Scale for acres
  const totalN = Math.round(N * acres);
  const totalP = Math.round(P * acres);
  const totalK = Math.round(K * acres);

  const areaBadge = document.getElementById('f-area-badge');
  if (areaBadge) areaBadge.textContent = `Total for ${acres} Acre${acres !== 1 ? 's' : ''}`;

  // NPK bars
  const maxNPK = Math.max(totalN, totalP, totalK, 50);
  const nFill = document.getElementById('npk-n-fill');
  const pFill = document.getElementById('npk-p-fill');
  const kFill = document.getElementById('npk-k-fill');
  if (nFill) setTimeout(() => nFill.style.width = `${(totalN / maxNPK) * 100}%`, 100);
  if (pFill) setTimeout(() => pFill.style.width = `${(totalP / maxNPK) * 100}%`, 200);
  if (kFill) setTimeout(() => kFill.style.width = `${(totalK / maxNPK) * 100}%`, 300);

  document.getElementById('npk-n-val').textContent = `${totalN} kg N`;
  document.getElementById('npk-p-val').textContent = `${totalP} kg P₂O₅`;
  document.getElementById('npk-k-val').textContent = `${totalK} kg K₂O`;

  // Warning if high N
  const warning = document.getElementById('npk-warning');
  if (warning) {
    if (totalN > 100) {
      warning.style.display = 'flex';
      warning.className = 'urgency-bar medium';
      warning.innerHTML = '<span class="urgency-icon">⚠️</span>High nitrogen — split into 3 applications to avoid leaching and disease risk';
    } else {
      warning.style.display = 'none';
    }
  }

  // Schedule
  const schedules = generateFertSchedule(crop, stage, totalN, totalP, totalK, irrigation);
  const schedList = document.getElementById('schedule-list');
  if (schedList) {
    schedList.innerHTML = schedules.map(s => `
      <div class="sched-item">
        <div class="sched-week">${s.time}</div>
        <div class="sched-text">${s.desc}</div>
      </div>
    `).join('');
  }

  // Fertilizer recommendations
  const dap = Math.round(totalP / 0.46);
  const urea = Math.round(Math.max(0,totalN - dap*0.18) / 0.46);
  const mop = Math.round(totalK / 0.6);

  const fertRec = document.getElementById('fert-recommendations');
  if (fertRec) {
    fertRec.innerHTML = `
      <div class="form-grid" style="gap:12px;">
        <div class="action-item" style="background:rgba(59,130,246,0.06); border-color:rgba(59,130,246,0.2);">
          <span class="action-item-icon">🅝</span>
          <div class="action-item-text">
            <strong>Urea (46% N) — Nitrogen</strong>
            Estimated ${urea} kg total after accounting for nitrogen from DAP.<br>
            Confirm the quantity and current bag price locally.
          </div>
        </div>
        <div class="action-item" style="background:rgba(245,158,11,0.06); border-color:rgba(245,158,11,0.2);">
          <span class="action-item-icon">🅟</span>
          <div class="action-item-text">
            <strong>DAP (18-46-0) — Phosphorus</strong>
            Estimated ${dap} kg total<br>Includes ${(dap * 0.18).toFixed(1)} kg nitrogen.
          </div>
        </div>
        <div class="action-item" style="background:rgba(139,92,246,0.06); border-color:rgba(139,92,246,0.2);">
          <span class="action-item-icon">🅚</span>
          <div class="action-item-text">
            <strong>MOP (0-0-60) — Potassium</strong>
            Estimated ${mop} kg total<br>Check local availability and bag size.
          </div>
        </div>
        <div class="action-item" style="background:rgba(34,197,94,0.06); border-color:rgba(34,197,94,0.2);">
          <span class="action-item-icon">🧫</span>
          <div class="action-item-text">
            <strong>Micronutrients</strong>
            Check soil test results before adding micronutrients.<br>
            These are planning estimates based on the selected crop and soil.
          </div>
        </div>
      </div>
    `;
  }

  // Organic tips
  const organicList = document.getElementById('fert-organic-tips');
  if (organicList && db.organic) {
    const allTips = [...db.organic, db.govt];
    organicList.innerHTML = allTips.map(t => `<li>${t}</li>`).join('');
  }

  document.getElementById('fertilizer-results').classList.add('visible');
  document.getElementById('fertilizer-results').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function generateFertSchedule(crop, stage, N, P, K, irrigation) {
  const isDrip = irrigation === 'drip';
  const schedules = [];

  if (stage === 'seedling' || stage === 'vegetative') {
    schedules.push({ time: 'Land Preparation / Basal Dose', desc: `Apply full P (${P} kg P₂O₅) + full K (${K} kg K₂O) + 25% of N (${Math.round(N * 0.25)} kg) as basal dose at planting/transplanting.` });
    schedules.push({ time: '20-25 Days After Sowing', desc: `Apply 50% of remaining N (${Math.round(N * 0.37)} kg) as first topdress. ${isDrip ? 'Fertigate through drip.' : 'Broadcast and water immediately.'}` });
    schedules.push({ time: '40-50 Days After Sowing', desc: `Apply remaining N (${Math.round(N * 0.38)} kg) as second topdress before flowering. Foliar spray of micronutrients (Zinc, Boron).` });
  } else if (stage === 'flowering') {
    schedules.push({ time: 'Immediately (Flowering)', desc: `Apply K (${K} kg K₂O) — Potassium is critical for flower set and fruit quality. Do NOT apply heavy nitrogen now.` });
    schedules.push({ time: 'This Week', desc: 'Foliar spray: 1% KNO₃ (Potassium Nitrate) solution + 0.5% ZnSO₄ — improves fruit set and grain filling.' });
    schedules.push({ time: 'After Fruit Set', desc: `Apply remaining N (${Math.round(N * 0.3)} kg) carefully — excess N now causes lodging and reduces grain quality.` });
  } else if (stage === 'fruiting') {
    schedules.push({ time: 'Grain Fill Stage', desc: `Apply K (${Math.round(K * 0.4)} kg) + trace of N (${Math.round(N * 0.15)} kg). Potassium improves grain weight and quality significantly.` });
    schedules.push({ time: 'Foliar Boost', desc: '0-52-34 (Water Soluble Fertilizer) 5g/L spray to improve grain fill and quality. 2-3 sprays at 7-day intervals.' });
    schedules.push({ time: '3-4 Weeks Before Harvest', desc: 'Stop all nitrogen application. Only K foliar if deficiency observed. Focus on disease protection.' });
  } else {
    schedules.push({ time: 'Pre-Harvest', desc: 'No fertilizer needed. Focus on protecting grain quality. Ensure drainage, manage pests, plan harvest logistics.' });
  }

  return schedules;
}

// ─── Decision Engine ───────────────────────────────────────────────────────────
function renderDecisionResults({ crop, stage, health, temp, rain, humidity, market, soilHealth, budget, quote }) {
  const cropLabels = {
    rice: 'Rice (धान)', wheat: 'Wheat (गेहूँ)', maize: 'Maize (मक्का)', bajra: 'Bajra (बाजरा)', jowar: 'Jowar (ज्वार)',
    ragi: 'Ragi / Finger Millet (रागी)', barley: 'Barley (जौ)',
    chana: 'Bengal Gram / Chana (चना)', arhar: 'Tur / Arhar (अरहर/तुअर)', moong: 'Green Gram / Moong (मूंग)',
    urad: 'Black Gram / Urad (उड़द)', masoor: 'Red Lentil / Masoor (मसूर)', soybean: 'Soybean (सोयाबीन)',
    groundnut: 'Groundnut (मूंगफली)', mustard: 'Mustard / Sarson (सरसों/राई)', sunflower: 'Sunflower (सूरजमुखी)',
    sesame: 'Sesame / Til (तिल)', castor: 'Castor / Arandi (अरण्डी)',
    cotton: 'Cotton (कपास)', sugarcane: 'Sugarcane (गन्ना)', jute: 'Jute (पटसन/जूट)',
    tobacco: 'Tobacco (तंबाकू)', tea: 'Tea (चाय)', coffee: 'Coffee (कॉफ़ी)',
    potato: 'Potato (आलू)', onion: 'Onion (प्याज)', tomato: 'Tomato (टमाटर)', chilli: 'Chilli (मिर्च)',
    brinjal: 'Brinjal (बैंगन)', okra: 'Okra / Bhindi (भिंडी)', cauliflower: 'Cauliflower (फूलगोभी)',
    cabbage: 'Cabbage (पत्तागोभी)', garlic: 'Garlic (लहसुन)', ginger: 'Ginger (अदरक)', turmeric: 'Turmeric (हल्दी)',
    banana: 'Banana (केला)', mango: 'Mango (आम)', guava: 'Guava (अमरूद)', papaya: 'Papaya (पपीता)', apple: 'Apple (सेब)'
  };
  const stageLabels = { seedling: '🌱 Seedling', vegetative: '🌿 Vegetative', flowering: '🌸 Flowering', fruiting: '🍅 Fruiting', harvest: '🌾 Harvest Ready' };
  const healthLabels = { excellent: '💚 Excellent', good: '🟡 Good', average: '🟠 Average', poor: '🔴 Poor' };
  const marketLabels = { high: '📈 Prices High', normal: '📊 Normal', low: '📉 Prices Low', rising: '📈 Rising', falling: '📉 Falling' };

  const situationEl = document.getElementById('de-situation-cards');
  if (situationEl) {
    situationEl.innerHTML = `
      <div class="ss-card"><div class="ss-label">Crop</div><div class="ss-value">${cropLabels[crop] || crop}</div></div>
      <div class="ss-card"><div class="ss-label">Stage</div><div class="ss-value">${stageLabels[stage] || stage}</div></div>
      <div class="ss-card"><div class="ss-label">Crop Health</div><div class="ss-value">${healthLabels[health] || health}</div></div>
      <div class="ss-card"><div class="ss-label">Weather</div><div class="ss-value">🌡️ ${temp}°C | 💧 ${rain}mm | 💦 ${humidity}%</div></div>
      <div class="ss-card"><div class="ss-label">Market</div><div class="ss-value">${marketLabels[market] || market}</div></div>
      <div class="ss-card"><div class="ss-label">Soil Health</div><div class="ss-value">${soilHealth === 'good' ? '✅ Good' : soilHealth === 'average' ? '🟡 Average' : '🔴 Needs Attention'}</div></div>
    `;
  }

  // Compute score
  let score = 50;
  if (health === 'excellent') score += 20;
  else if (health === 'good') score += 10;
  else if (health === 'poor') score -= 20;

  if (market === 'high' || market === 'rising') score += 15;
  else if (market === 'low' || market === 'falling') score -= 10;

  if (soilHealth === 'good') score += 10;
  else if (soilHealth === 'poor') score -= 15;

  if (temp > 35 || temp < 12) score -= 8;
  if (humidity > 85) score -= 5;
  if (rain > 150) score -= 8;

  if (budget === 'high') score += 5;
  else if (budget === 'low') score -= 5;

  score = Math.max(10, Math.min(98, score));

  // Animate score ring
  const scoreVal = document.getElementById('de-score-val');
  const scoreCircle = document.getElementById('score-ring-circle');
  if (scoreVal) animateCounter(scoreVal, 0, score, 1500, '');
  if (scoreCircle) {
    const circumference = 377;
    setTimeout(() => {
      scoreCircle.style.strokeDashoffset = circumference - (score / 100) * circumference;
    }, 200);
  }

  const scoreDesc = document.getElementById('de-score-desc');
  if (scoreDesc) {
    scoreDesc.textContent = score >= 70 ? '✅ Favourable farming conditions' : score >= 45 ? '⚠️ Some risks present — take action' : '🚨 Multiple risk factors — urgent attention needed';
  }

  // Biggest risks
  const risks = [];
  if (health === 'poor') risks.push({ icon: '🌿', title: 'Crop Health Critical', desc: 'Severe disease or stress damaging your crop. Immediate treatment needed to save yield.', level: 'critical' });
  if (temp > 38) risks.push({ icon: '🌡️', title: 'Extreme Heat Stress', desc: `${temp}°C is damaging pollination, grain filling, and overall plant health. Irrigate urgently.`, level: 'critical' });
  if (humidity > 80) risks.push({ icon: '🍄', title: 'Disease Outbreak Risk', desc: 'Very high humidity creates ideal conditions for fungal diseases. Scout daily.', level: 'critical' });
  if (market === 'falling' && stage === 'harvest') risks.push({ icon: '📉', title: 'Market Price Falling', desc: 'Check local bids, variety and costs before making a sale.', level: 'critical' });
  if (soilHealth === 'poor') risks.push({ icon: '🌍', title: 'Soil Nutrient Deficiency', desc: 'Poor soil health is limiting crop growth. Apply fertilizer immediately.', level: 'warning' });
  if (rain > 100) risks.push({ icon: '🌊', title: 'Waterlogging Risk', desc: 'Excess rainfall may waterlog the field. Open drainage channels urgently.', level: 'warning' });
  if (budget === 'low' && (health === 'poor' || soilHealth === 'poor')) risks.push({ icon: '💸', title: 'Budget Constraint + Crop Issues', desc: 'Verify the cause before buying inputs.', level: 'warning' });
  if (risks.length === 0) risks.push({ icon: '✅', title: 'Conditions Are Good', desc: 'No critical risks identified. Focus on optimizing yield and planning harvest.', level: 'safe' });

  const riskList = document.getElementById('de-risk-list');
  if (riskList) {
    riskList.innerHTML = risks.slice(0, 3).map(r => `
      <div class="risk-card ${r.level}">
        <span class="rc-icon">${r.icon}</span>
        <div class="rc-body">
          <div class="rc-title">${r.title}</div>
          <div class="rc-desc">${r.desc}</div>
        </div>
        <span class="rc-badge ${r.level}">${r.level.toUpperCase()}</span>
      </div>
    `).join('');
  }

  // Best action
  const { headline, steps } = generateBestAction({ crop, stage, health, temp, market, soilHealth, budget, humidity, rain });

  const headlineEl = document.getElementById('de-action-headline');
  if (headlineEl) headlineEl.textContent = headline;

  const stepsEl = document.getElementById('de-action-steps');
  if (stepsEl) {
    stepsEl.innerHTML = steps.map((s, i) => `
      <div class="ba-step">
        <div class="ba-num">${i + 1}</div>
        <span>${s}</span>
      </div>
    `).join('');
  }

  // Expected outcome
  const outcomeEl = document.getElementById('de-outcome');
  if (outcomeEl) {
    outcomeEl.textContent = quote.advice + ' This is a rule-based planning score. Check field conditions and current local offers before acting.';
  }

  document.getElementById('decision-results').classList.add('visible');
  document.getElementById('decision-results').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function generateBestAction({crop,stage,health,temp,market,soilHealth,budget,humidity,rain}) {
  const priorities = [];
  if (health === 'poor' || health === 'average')
    priorities.push('Check affected plants and confirm the cause with a local crop adviser.');
  if (rain > 100 || humidity > 85)
    priorities.push('Inspect drainage and check leaves for persistent moisture or new spots.');
  if (temp > 35 || temp < 12)
    priorities.push('Check for temperature stress at ' + temp + '°C and review the five-day forecast.');
  if (soilHealth === 'poor')
    priorities.push('Obtain a soil test before changing the nutrient plan.');
  if (stage === 'harvest')
    priorities.push('Confirm maturity and compare transport, storage, and buyer costs before harvest.');
  if (market === 'falling' || market === 'rising')
    priorities.push('Prices are ' + market + ' in the selected comparison. Verify today’s local offers for the same grade.');
  if (budget === 'low')
    priorities.push('Prioritize field inspection and diagnosis before spending on inputs.');
  priorities.push('Record soil moisture, recent rainfall and visible changes in your crop.',
    'Compare dated quotes for the same crop grade before deciding to sell.',
    'Check the crop again after the next major change in weather.');
  return {headline:'🌿 ' + titleCase(crop) + ' · ' + titleCase(stage) + ' priorities',steps:priorities.slice(0,5)};
}


// ─── Alerts ───────────────────────────────────────────────────────────────────
function addAlert(title, desc, type = 'info') {
  const now = new Date();
  const time = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')} ${now.getHours() >= 12 ? 'PM' : 'AM'}`;
  AppState.alerts.unshift({ title, desc, type, time });

  const feed = document.getElementById('alert-feed');
  if (feed) {
    if (AppState.alerts.length === 1) feed.innerHTML = '';
    const item = document.createElement('div');
    item.className = `alert-item ${type}`;
    item.innerHTML = `
      <div class="alert-dot"></div>
      <div class="alert-content">
        <div class="alert-title">${title}</div>
        <div class="alert-desc">${desc}</div>
      </div>
      <span class="alert-time">${time}</span>
    `;
    feed.insertBefore(item, feed.firstChild);
    if (AppState.alerts.length > 5) {
      feed.lastChild?.remove();
      AppState.alerts.pop();
    }
  }

  const badge = document.getElementById('alert-count-badge');
  if (badge) badge.textContent = `${AppState.alerts.length} Active`;

  const statAlerts = document.getElementById('stat-alerts');
  if (statAlerts) statAlerts.textContent = AppState.alerts.length;
}

// ─── Button Loading ───────────────────────────────────────────────────────────
function setButtonLoading(btn, loading) {
  if (!btn) return;
  btn.classList.toggle('btn-loading', loading);
  btn.disabled = loading;
}

// ─── Toast Notification ───────────────────────────────────────────────────────
function showToast(msg, type = 'info') {
  const existing = document.querySelector('.agri-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'agri-toast';
  const colors = { info: '#38bdf8', warn: '#f59e0b', error: '#ef4444', ok: '#22c55e' };
  toast.style.cssText = `
    position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%);
    background: rgba(6,12,22,0.97); border: 1px solid ${colors[type] || colors.info};
    color: #f1f5f9; padding: 12px 24px; border-radius: 12px;
    font-size: 0.88rem; font-weight: 600; z-index: 9999;
    box-shadow: 0 8px 32px rgba(0,0,0,0.5);
    backdrop-filter: blur(20px);
    animation: panelFadeIn 0.3s ease;
    max-width: 90vw; text-align: center;
  `;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

const PlantVisionEngine = {
  drawDetectionOverlay(canvas, imgElement, hotspots) {
    if (!canvas || !imgElement) return;
    const w = imgElement.clientWidth || 360;
    const h = imgElement.clientHeight || 240;

    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    if (!hotspots || hotspots.length === 0) return;

    hotspots.forEach((box) => {
      const bx = box.x * w;
      const by = box.y * h;
      const bw = box.w * w;
      const bh = box.h * h;

      // Glow bounding fill
      ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
      ctx.fillRect(bx, by, bw, bh);

      // Border outline
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);

      // Cyberpunk corner brackets
      const cornerLen = 10;
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;

      // Top-left
      ctx.beginPath();
      ctx.moveTo(bx, by + cornerLen);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + cornerLen, by);
      ctx.stroke();

      // Top-right
      ctx.beginPath();
      ctx.moveTo(bx + bw - cornerLen, by);
      ctx.lineTo(bx + bw, by);
      ctx.lineTo(bx + bw, by + cornerLen);
      ctx.stroke();

      // Bottom-left
      ctx.beginPath();
      ctx.moveTo(bx, by + bh - cornerLen);
      ctx.lineTo(bx, by + bh);
      ctx.lineTo(bx + cornerLen, by + bh);
      ctx.stroke();

      // Bottom-right
      ctx.beginPath();
      ctx.moveTo(bx + bw - cornerLen, by + bh);
      ctx.lineTo(bx + bw, by + bh);
      ctx.lineTo(bx + bw, by + bh - cornerLen);
      ctx.stroke();

      // Label tag badge
      const labelText = `${box.label} (${box.conf}%)`;
      ctx.font = 'bold 11px system-ui, sans-serif';
      const textWidth = ctx.measureText(labelText).width;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(bx, Math.max(0, by - 20), textWidth + 14, 18);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, Math.max(0, by - 20), textWidth + 14, 18);

      ctx.fillStyle = '#34d399';
      ctx.fillText(labelText, bx + 6, Math.max(13, by - 7));
    });
  }
};

// ─── Camera Viewfinder Manager ───────────────────────────────────────────────
const CameraManager = {
  currentStream: null,
  facingMode: 'environment', // Rear camera by default on phones
  onCaptureCallback: null,
  _eventsBound: false,

  async open(callback) {
    this.onCaptureCallback = callback;
    const modal = document.getElementById('camera-modal-overlay');
    if (!modal) return;

    modal.style.display = 'flex';
    modal.classList.add('active');

    await this.startStream();
    this.bindEvents();
  },

  async startStream() {
    this.stopStream();
    const video = document.getElementById('camera-video-stream');

    try {
      const constraints = {
        video: {
          facingMode: { ideal: this.facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };

      this.currentStream = await navigator.mediaDevices.getUserMedia(constraints);
      if (video) {
        video.srcObject = this.currentStream;
        video.play();
      }
    } catch (err) {
      console.warn('CameraManager getUserMedia error:', err);
      showToast('⚠️ Could not start device camera. Uploading an image file works great!', 'warn');
      this.close();
    }
  },

  switchCamera() {
    this.facingMode = this.facingMode === 'environment' ? 'user' : 'environment';
    this.startStream();
  },

  capture() {
    const video = document.getElementById('camera-video-stream');
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    this.close();

    if (this.onCaptureCallback) {
      this.onCaptureCallback(dataUrl);
    }
  },

  stopStream() {
    if (this.currentStream) {
      this.currentStream.getTracks().forEach(track => track.stop());
      this.currentStream = null;
    }
  },

  close() {
    this.stopStream();
    const modal = document.getElementById('camera-modal-overlay');
    if (modal) {
      modal.classList.remove('active');
      modal.style.display = 'none';
    }
  },

  bindEvents() {
    if (this._eventsBound) return;
    this._eventsBound = true;

    document.getElementById('btn-close-camera-modal')?.addEventListener('click', () => this.close());
    document.getElementById('btn-camera-cancel')?.addEventListener('click', () => this.close());
    document.getElementById('btn-camera-switch')?.addEventListener('click', () => this.switchCamera());
    document.getElementById('btn-camera-shutter')?.addEventListener('click', () => this.capture());

    document.getElementById('camera-modal-overlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'camera-modal-overlay') this.close();
    });
  }
};

// ─── End-to-End Flow UI Orchestrator ──────────────────────────────────────────
const EndToEndFlowManager = {
  currentLeafImage: null,
  selectedSample: null,
  currentVisionAnalysis: null,
  showHotspots: true,

  LEAF_PRESETS: {
    'tomato-blight': {crop:'Tomato', desc:'Sample leaf · PlantVillage'},
    'tomato-healthy': {crop:'Tomato', desc:'Sample leaf · PlantVillage'},
    'potato-blight': {crop:'Potato', desc:'Sample leaf · PlantVillage'},
    'apple-scab': {crop:'Apple', desc:'Sample leaf · PlantVillage'}
  },

  init() {
    this.bindEvents();

    window.addEventListener('resize', () => {
      if (this.currentVisionAnalysis) {
        this.renderDetectionOverlay(this.currentVisionAnalysis.hotspots);
      }
    });
  },

  bindEvents() {
    // 1. Sample Leaf Pills
    document.querySelectorAll('.sample-leaf-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const sampleKey = btn.dataset.sample;
        this.selectSample(sampleKey);
      });
    });

    // 2. Dropzone & File/Camera Inputs
    const dropzone = document.getElementById('flow-dropzone');
    const fileInput = document.getElementById('flow-file-input');
    const cameraOpenBtn = document.getElementById('btn-flow-camera-open');
    const browseBtn = document.getElementById('btn-flow-browse-file');
    const removeBtn = document.getElementById('btn-flow-remove-img');
    const hotspotToggleBtn = document.getElementById('btn-toggle-hotspots');

    // Live Camera Viewfinder Modal trigger
    if (cameraOpenBtn) {
      cameraOpenBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        CameraManager.open((dataUrl) => this.handleCustomImageLoaded(dataUrl));
      });
    }

    // Browse file trigger
    if (browseBtn && fileInput) {
      browseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
      });
    }

    // Toggle detection zones overlay
    if (hotspotToggleBtn) {
      hotspotToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleHotspots();
      });
    }

    if (dropzone && fileInput) {
      dropzone.addEventListener('click', (e) => {
        if (e.target !== removeBtn && !removeBtn?.contains(e.target) &&
            e.target !== cameraOpenBtn && !cameraOpenBtn?.contains(e.target) &&
            e.target !== browseBtn && !browseBtn?.contains(e.target) &&
            e.target !== hotspotToggleBtn && !hotspotToggleBtn?.contains(e.target)) {
          fileInput.click();
        }
      });

      ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
          e.preventDefault();
          dropzone.classList.add('dragover');
        });
      });

      ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
          e.preventDefault();
          dropzone.classList.remove('dragover');
        });
      });

      dropzone.addEventListener('drop', (e) => {
        const files = e.dataTransfer?.files;
        if (files && files[0]) this.handleUploadedFile(files[0]);
      });

      fileInput.addEventListener('change', () => {
        if (fileInput.files && fileInput.files[0]) {
          this.handleUploadedFile(fileInput.files[0]);
        }
      });
    }

    if (removeBtn) {
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.removeImage();
      });
    }

    // 3. GPS Auto-Detect Button
    const gpsBtn = document.getElementById('btn-flow-gps');
    if (gpsBtn) gpsBtn.addEventListener('click', () => this.detectGPSLocation());

    // 4. Run Analysis Button
    const runBtn = document.getElementById('btn-flow-execute');
    if (runBtn) runBtn.addEventListener('click', () => this.runPipeline());

    // 5. Hero Card Buttons on Dashboard
    document.getElementById('btn-hero-launch-flow')?.addEventListener('click', () => {
      switchModule('flow');
    });
    document.getElementById('btn-hero-sample-flow')?.addEventListener('click', () => {
      switchModule('flow');
      this.selectSample('tomato-blight').then(() => this.runPipeline());
    });
    document.getElementById('btn-flow-quick-demo')?.addEventListener('click', () => {
      this.selectSample('tomato-blight').then(() => this.runPipeline());
    });
  },

  async selectSample(sampleKey) {
    this.selectedSample = sampleKey;
    const preset = this.LEAF_PRESETS[sampleKey];
    if (!preset) return;

    // Update active pill
    document.querySelectorAll('.sample-leaf-pill').forEach(p => {
      p.classList.toggle('active', p.dataset.sample === sampleKey);
    });

    // Update crop & notes in form
    const cropSelect = document.getElementById('flow-crop');
    const notesInput = document.getElementById('flow-notes');
    if (cropSelect) cropSelect.value = preset.crop;
    delete cropSelect.dataset.manual;
    if (notesInput) notesInput.value = preset.desc;

    // Set preview image and run vision analysis
    this.currentLeafImage = '/samples/' + sampleKey + '.jpg';
    return this.displayAndAnalyzeImage(this.currentLeafImage);
  },

  handleUploadedFile(file) {
    if (!file.type.startsWith('image/')) {
      showToast('⚠️ Please upload an image file (JPG, PNG, WEBP)', 'warn');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      this.handleCustomImageLoaded(e.target.result);
    };
    reader.readAsDataURL(file);
  },

  async handleCustomImageLoaded(dataUrl) {
    this.selectedSample = null;
    this.currentLeafImage = dataUrl;

    // Deselect sample pills
    document.querySelectorAll('.sample-leaf-pill').forEach(p => p.classList.remove('active'));

    byId('flow-notes').value = '';
    return this.displayAndAnalyzeImage(dataUrl);
  },

  async displayAndAnalyzeImage(src) {
    const promptBox = document.getElementById('flow-drop-prompt');
    const previewWrap = document.getElementById('flow-preview-wrap');
    const previewImg = document.getElementById('flow-preview-img');
    const scanBadge = document.getElementById('flow-scan-badge');

    if (promptBox) promptBox.style.display = 'none';
    if (previewWrap) previewWrap.style.display = 'block';
    if (scanBadge) scanBadge.textContent = '🔬 AI Vision Scanning...';

    const version = this.version = (this.version || 0) + 1;
    this.currentVisionAnalysis = null;
    byId('flow-result-section').style.display = 'none';
    byId('flow-vision-card').style.display = 'none';
    previewImg.src = src;
    this.renderDetectionOverlay([]);
    this.scan = classifyLeaf(src).then(analysis => {
      if (this.version !== version) return null;
      this.currentVisionAnalysis = analysis;
      if (!byId('flow-crop').dataset.manual) selectDetectedCrop('flow-crop',analysis);
      else if (valueOf('flow-crop') !== analysis.crop)
        showToast('The selected crop and photo differ. Check both before applying the result.', 'warn');
      this.renderDetectionOverlay(analysis.hotspots);
      this.renderVisionCard(analysis);
      scanBadge.textContent = '✓ ' + analysis.crop + ' · ' + analysis.confidence + '%';
      return analysis;
    }).catch(error => {
      if (this.version !== version) return null;
      scanBadge.textContent = 'Uncertain';
      put('flow-vision-card', error.message);
      byId('flow-vision-card').style.display = 'block';
      return null;
    });
    return this.scan;
  },

  renderDetectionOverlay(hotspots) {
    const canvas = document.getElementById('flow-detection-canvas');
    const previewImg = document.getElementById('flow-preview-img');
    if (!canvas || !previewImg) return;

    if (!this.showHotspots) {
      canvas.style.display = 'none';
      return;
    }

    canvas.style.display = 'block';
    setTimeout(() => {
      PlantVisionEngine.drawDetectionOverlay(canvas, previewImg, hotspots || []);
    }, 50);
  },

  toggleHotspots() {
    this.showHotspots = !this.showHotspots;
    const btn = document.getElementById('btn-toggle-hotspots');
    if (btn) {
      btn.classList.toggle('active', this.showHotspots);
      btn.textContent = this.showHotspots ? '🎯 Colour Zones' : '🎯 Show Hotspots';
    }
    this.renderDetectionOverlay(this.currentVisionAnalysis?.hotspots || []);
  },

  renderVisionCard(analysis) {
    const card = document.getElementById('flow-vision-card');
    if (!card) return;

    const sevClass = (analysis.severity || 'Moderate').toLowerCase();

    card.innerHTML = `
      <div class="vision-header-row">
        <div>
          <div class="vision-tag">🔬 ON-DEVICE COMPUTER VISION DIAGNOSTIC</div>
          <div class="vision-crop-name">${analysis.crop} (${analysis.cropHindi})</div>
          <div class="vision-botanical-name">${analysis.botanical} • Organ: ${analysis.organ}</div>
        </div>
        <div style="text-align:right;">
          <span class="vision-severity-pill ${sevClass}">
            ${analysis.severity === 'Critical' ? '🔴' : analysis.severity === 'Moderate' ? '🟡' : '🟢'} ${analysis.severity}
          </span>
          <div style="font-size:0.75rem; color:#34d399; font-weight:700; margin-top:4px;">
            🎯 ${analysis.confidence}% Model score
          </div>
        </div>
      </div>

      <div class="vision-bars-section">
        <div class="vision-bars-label-row">
          <span>Visible Leaf Colours:</span>
          <span>${analysis.healthyPercent}% Green / ${analysis.chlorosisPercent + analysis.necrosisPercent}% Yellow or brown</span>
        </div>
        <div class="vision-stacked-bar">
          <div class="bar-segment bar-healthy" style="width: ${analysis.healthyPercent}%;" title="Green: ${analysis.healthyPercent}%"></div>
          <div class="bar-segment bar-chlorosis" style="width: ${analysis.chlorosisPercent}%;" title="Yellow: ${analysis.chlorosisPercent}%"></div>
          <div class="bar-segment bar-necrosis" style="width: ${analysis.necrosisPercent}%;" title="Browns / Spots: ${analysis.necrosisPercent}%"></div>
        </div>
        <div class="vision-legend-row">
          <span class="legend-item"><span class="legend-dot dot-healthy"></span> Green (${analysis.healthyPercent}%)</span>
          <span class="legend-item"><span class="legend-dot dot-chlorosis"></span> Yellow (${analysis.chlorosisPercent}%)</span>
          <span class="legend-item"><span class="legend-dot dot-necrosis"></span> Brown (${analysis.necrosisPercent}%)</span>
        </div>
      </div>

      <div class="vision-attrs-grid">
        <div class="vision-attr-item">
          <div class="vision-attr-title">Diagnosed Condition</div>
          <div class="vision-attr-val" style="color:#fcd34d;">${analysis.condition}</div>
        </div>
        <div class="vision-attr-item">
          <div class="vision-attr-title">Pathogen Classification</div>
          <div class="vision-attr-val">${analysis.pathogen}</div>
        </div>
        <div class="vision-attr-item">
          <div class="vision-attr-title">Hotspots Localized</div>
          <div class="vision-attr-val" style="color:#34d399;">${analysis.hotspots.length} Colour Patches</div>
        </div>
        <div class="vision-attr-item">
          <div class="vision-attr-title">Interpretation</div>
          <div class="vision-attr-val" style="font-size:0.78rem; font-weight:400;">${analysis.cellularImpact}</div>
        </div>
      </div>

      <div class="vision-actions-bar">
        <button type="button" class="btn-apply-vision" id="btn-flow-apply-vision">
          ⚡ Apply Detected Crop & Symptoms to Form
        </button>
      </div>
    `;

    card.style.display = 'block';

    document.getElementById('btn-flow-apply-vision')?.addEventListener('click', () => {
      this.applyVisionToForm(analysis);
    });
  },

  applyVisionToForm(analysis) {
    selectDetectedCrop('flow-crop',analysis);
    const cropSelect = document.getElementById('flow-crop');
    if (cropSelect) {
      for (let i = 0; i < cropSelect.options.length; i++) {
        if (cropSelect.options[i].value.toLowerCase() === analysis.crop.toLowerCase()) {
          cropSelect.selectedIndex = i;
          break;
        }
      }
    }

    const notesInput = document.getElementById('flow-notes');
    if (notesInput) {
      notesInput.value = `${analysis.condition}: ${analysis.symptomSummary} (${analysis.healthyPercent}% green pixels)`;
    }

    showToast(`✅ Applied ${analysis.crop} & vision symptoms to form!`, 'ok');
  },

  removeImage() {
    this.version++;
    this.currentLeafImage = this.scan = this.selectedSample = null;
    byId('flow-result-section').style.display='none';
    byId('flow-notes').value='';
    document.querySelectorAll('.sample-leaf-pill').forEach(p=>p.classList.remove('active'));
    this.currentVisionAnalysis = null;
    const promptBox = document.getElementById('flow-drop-prompt');
    const previewWrap = document.getElementById('flow-preview-wrap');
    const previewImg = document.getElementById('flow-preview-img');
    const fileInput = document.getElementById('flow-file-input');
    const visionCard = document.getElementById('flow-vision-card');
    const canvas = document.getElementById('flow-detection-canvas');

    if (fileInput) fileInput.value = '';
    if (previewImg) previewImg.src = '';
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    if (previewWrap) previewWrap.style.display = 'none';
    if (visionCard) visionCard.style.display = 'none';
    if (promptBox) promptBox.style.display = 'block';
  },

  async detectGPSLocation() {
    const statusEl = document.getElementById('flow-gps-status');
    const gpsBtn = document.getElementById('btn-flow-gps');
    if (statusEl) statusEl.textContent = '📡 Accessing GPS satellites...';
    if (gpsBtn) gpsBtn.disabled = true;

    if (!navigator.geolocation) {
      if (statusEl) statusEl.textContent = '❌ Geolocation not supported by browser.';
      if (gpsBtn) gpsBtn.disabled = false;
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        this.gps = {lat:latitude.toFixed(4),lon:longitude.toFixed(4)};
        if (statusEl) statusEl.textContent = `📍 Lat: ${latitude.toFixed(2)}, Lon: ${longitude.toFixed(2)} — Identifying District...`;

        try {
          // Free open reverse geocoding
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`, { signal: AbortSignal.timeout(4000) });
          if (!res.ok) throw new Error('Location lookup unavailable');
          if (res.ok) {
            const data = await res.json();
            const state = data.principalSubdivision;
            if (!state || ![...byId('flow-state').options].some(o=>o.value===state)) throw new Error('Manual state needed');
            const district = data.locality || data.city || data.localityInfo?.administrative?.at(-1)?.name || '';

            const stateSelect = document.getElementById('flow-state');
            const distInput = document.getElementById('flow-district');

            if (stateSelect) {
              for (let i = 0; i < stateSelect.options.length; i++) {
                if (stateSelect.options[i].value.toLowerCase().includes(state.toLowerCase())) {
                  stateSelect.selectedIndex = i;
                  break;
                }
              }
            }
            if (distInput) distInput.value = district;
            if (statusEl) statusEl.textContent = `✅ Location locked: ${district}, ${state}`;
            showToast(`📍 GPS Locked: ${district}, ${state}`, 'ok');
          }
        } catch (e) {
          if (statusEl) statusEl.textContent = `📍 GPS for weather only. Check your market state manually (${latitude.toFixed(2)}°N, ${longitude.toFixed(2)}°E)`;
        } finally {
          if (gpsBtn) gpsBtn.disabled = false;
        }
      },
      (err) => {
        if (statusEl) statusEl.textContent = '⚠️ GPS permission denied. Using manual location.';
        if (gpsBtn) gpsBtn.disabled = false;
      },
      { timeout: 8000 }
    );
  },

  runPipeline() { return runReport(this); },

  updatePipelineStep(stepNum, state, message) {
    const stepEl = document.getElementById(`ps-${stepNum}`);
    const valEl = document.getElementById(`ps-val-${stepNum === 1 ? 'loc' : stepNum === 2 ? 'img' : stepNum === 3 ? 'weather' : stepNum === 4 ? 'mandi' : 'ai'}`);
    const statusEl = document.getElementById(`ps-status-${stepNum === 1 ? 'loc' : stepNum === 2 ? 'img' : stepNum === 3 ? 'weather' : stepNum === 4 ? 'mandi' : 'ai'}`);

    if (stepEl) {
      stepEl.classList.remove('active', 'completed');
      stepEl.classList.add(state);
    }
    if (valEl && message) valEl.textContent = message;
    if (statusEl) statusEl.textContent = state === 'completed' ? '✅' : '⏳';
  },

  setStepperState(activeStep, allDone = false) {
    for (let i = 1; i <= 5; i++) {
      const node = document.getElementById(`step-node-${i}`);
      const line = document.getElementById(`step-line-${i}`);
      if (node) {
        node.classList.remove('active', 'done');
        if (allDone || i < activeStep) node.classList.add('done');
        else if (i === activeStep) node.classList.add('active');
      }
      if (line) {
        line.classList.toggle('done', allDone || i < activeStep);
      }
    }
  },

  renderResultSection(report, meta) {
    const resCard = document.getElementById('flow-result-section');
    if (!resCard) return;

    const urgencyClass = (report.urgency || 'medium').toLowerCase();
    const urgencyLabel = urgencyClass === 'high' ? '🔴 HIGH URGENCY' : urgencyClass === 'medium' ? '🟡 MODERATE' : '🟢 LOW RISK';
    const vision = meta.vision;

    resCard.innerHTML = `
      <!-- Hero Banner -->
      <div class="res-hero-banner">
        <div class="res-title-group">
          <div class="flow-hero-tag">AI DIAGNOSTIC REPORT • ${report.aiSource || 'AgriAI'}</div>
          <h2>${report.problemName}</h2>
          <div class="res-subtitle">Pathogen: <strong>${report.pathogen}</strong> • Affected Crop: <strong>${meta.crop} (${meta.stage})</strong> in ${esc(meta.district)}, ${meta.state}</div>
        </div>
        <div class="res-meta-badges">
          <span class="urgency-badge ${urgencyClass}">${urgencyLabel}</span>
          <span class="tag tag-green">AI Confidence: ${report.confidencePercent}%</span>
        </div>
      </div>

      <!-- 📸 AI Image Identification & Microscopic Pathology Breakdown -->
      <div class="report-vision-inspection-box">
        <div class="report-vision-grid">
          <div class="report-leaf-thumb-wrap">
            <img src="${meta.leafImage || ''}" alt="Scanned plant leaf symptom" />
            <div style="position:absolute; bottom:6px; left:6px; right:6px; background:rgba(2,6,23,0.88); font-size:0.68rem; color:#34d399; font-weight:700; text-align:center; padding:3px 6px; border-radius:6px; border:1px solid rgba(52,211,153,0.35);">
              ✓ SCANNED & IDENTIFIED
            </div>
          </div>
          <div class="report-vision-details">
            <div class="report-vision-header-line">
              <span class="report-vision-crop-title">🌿 Identified Crop: ${vision.crop} (${vision.cropHindi})</span>
              <span class="tag tag-green">🎯 ${vision.confidence}% Model score</span>
              <span class="tag tag-blue">${vision.organ}</span>
            </div>
            <div class="report-vision-symptoms-line">
              <strong>Botanical Name:</strong> <em>${vision.botanical}</em> • <strong>Diagnosed Condition:</strong> <span style="color:#fcd34d; font-weight:600;">${vision.condition}</span> (${vision.pathogen})
            </div>
            
            <!-- Cellular Stacked Bar in Report -->
            <div style="margin-top:6px;">
              <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:#94a3b8; margin-bottom:4px;">
                <span>Visible Colour Breakdown:</span>
                <span><strong>${vision.healthyPercent}%</strong> Green | <strong>${vision.chlorosisPercent}%</strong> Chlorosis | <strong>${vision.necrosisPercent}%</strong> Necrosis</span>
              </div>
              <div class="vision-stacked-bar" style="height:10px;">
                <div class="bar-segment bar-healthy" style="width:${vision.healthyPercent}%;"></div>
                <div class="bar-segment bar-chlorosis" style="width:${vision.chlorosisPercent}%;"></div>
                <div class="bar-segment bar-necrosis" style="width:${vision.necrosisPercent}%;"></div>
              </div>
            </div>

            <div style="font-size:0.8rem; color:#94a3b8; line-height:1.4; margin-top:4px;">
              🔍 <strong>Colour analysis:</strong> ${vision.cellularImpact} ${vision.hotspots ? `(${vision.hotspots.length} colour patches highlighted).` : ''}
            </div>
          </div>
        </div>
      </div>

      <!-- Live Snapshots: Weather + Mandi + Plant Photo -->
      <div class="res-snapshots-grid">
        <!-- Photo Snapshot -->
        <div class="res-snap-card">
          <div class="res-snap-header">
            <span>📸 Plant Symptom Photo</span>
            <span style="color:var(--emerald);">Analyzed</span>
          </div>
          <div style="height:90px; border-radius:8px; overflow:hidden; margin:4px 0; background:rgba(0,0,0,0.3);">
            <img id="res-snap-leaf-img" style="width:100%; height:100%; object-fit:cover;" alt="Analyzed leaf symptom" />
          </div>
          <div class="res-snap-sub">Image classification for ${vision.organ ? vision.organ.toLowerCase() : 'leaf blade'}</div>
        </div>

        <!-- Weather Snapshot -->
        <div class="res-snap-card">
          <div class="res-snap-header">
            <span>🌦️ Live Micro-Climate</span>
            <span style="color:var(--emerald);">${meta.weather.available ? 'Open-Meteo' : 'Offline'}</span>
          </div>
          <div class="res-snap-main">${meta.weather.available ? meta.weather.temp + '°C' : '—'} • ${meta.weather.condition}</div>
          <div class="res-snap-sub">Humidity: <strong>${meta.weather.available ? meta.weather.humidity + '%' : '—'}</strong> | Rain: <strong>${meta.weather.available ? meta.weather.rainfallMm + 'mm' : '—'}</strong></div>
          <div class="res-snap-sub" style="color:${meta.weather.available ? 'var(--emerald)' : '#f59e0b'}; font-weight:600; margin-top:2px;">
            ${meta.weather.sprayWindow}
          </div>
        </div>

        <!-- Mandi Snapshot -->
        <div class="res-snap-card">
          <div class="res-snap-header">
            <span>📊 Regional Mandi Price</span>
            <span style="color:var(--emerald);">Agmarknet</span>
          </div>
          <div class="res-snap-main">₹${meta.mandi.modalPrice ?? '—'} <span style="font-size:0.85rem; font-weight:400; color:var(--text-muted);">/ quintal</span></div>
          <div class="res-snap-sub">Market: <strong>${meta.mandi.mandiName}</strong></div>
          <div class="res-snap-sub" style="color:var(--emerald); font-weight:600; margin-top:2px;">
            ${meta.mandi.available ? 'Agmarknet · ' + meta.mandi.area + ' · ' + meta.mandi.date : 'Unavailable for this location'}
          </div>
        </div>
      </div>

      <!-- 5-Part Required Output Sections -->
      <div class="report-sections-wrap">
        <!-- 1. Problem Identification -->
        <div class="report-section-card">
          <div class="sec-header">
            <div class="sec-num">1</div>
            <h3 class="sec-title">Problem Identification</h3>
          </div>
          <div class="sec-content">
            <p><strong>Primary Diagnosis:</strong> ${report.problemName}</p>
            <p style="margin-top:6px;"><strong>Model score:</strong> ${report.confidencePercent}%. A leaf photo cannot confirm the cause or measure field severity.</p>
          </div>
        </div>

        <!-- 2. Cause -->
        <div class="report-section-card">
          <div class="sec-header">
            <div class="sec-num">2</div>
            <h3 class="sec-title">Cause & Environmental Triggers</h3>
          </div>
          <div class="sec-content">
            <p>${report.cause}</p>
          </div>
        </div>

        <!-- 3. Recommended Actions (Step-by-step) -->
        <div class="report-section-card">
          <div class="sec-header">
            <div class="sec-num">3</div>
            <h3 class="sec-title">Recommended Actions (Step-by-Step Practical Solutions)</h3>
          </div>
          <div class="sec-content">
            <div class="treatment-dual-grid">
              <!-- Organic Path -->
              <div class="treatment-box organic">
                <div class="treatment-box-title">🌿 Path A: Field Checks</div>
                <ul class="step-check-list">
                  ${report.organicActions.map(step => `<li>${step}</li>`).join('')}
                </ul>
              </div>

              <!-- Chemical Path -->
              <div class="treatment-box chemical">
                <div class="treatment-box-title">🧪 Path B: Confirm Before Treatment</div>
                <ul class="step-check-list">
                  ${report.chemicalActions.map(step => `<li>${step}</li>`).join('')}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- 4. Prevention Tips -->
        <div class="report-section-card">
          <div class="sec-header">
            <div class="sec-num">4</div>
            <h3 class="sec-title">Prevention Tips & Field Hygiene</h3>
          </div>
          <div class="sec-content">
            <ul class="step-check-list">
              ${report.preventionTips.map(tip => `<li>${tip}</li>`).join('')}
            </ul>
          </div>
        </div>

        <!-- 5. Cost-Saving Advice -->
        <div class="report-section-card">
          <div class="sec-header">
            <div class="sec-num">5</div>
            <h3 class="sec-title">Cost-Saving Advice for Indian Farmers</h3>
          </div>
          <div class="sec-content">
            <ul class="step-check-list">
              ${report.costSavingAdvice.map(cost => `<li>${cost}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>

      <!-- Final Smart Decision Synthesis -->
      <div class="strategic-verdict-card">
        <div class="verdict-header">
          <span>🧠 Final Smart Decision & 48-Hour Tactical Plan</span>
        </div>
        <div class="verdict-action-pill">TODAY'S HIGHEST PRIORITY ACTION</div>
        <p style="font-size:1.05rem; font-weight:600; color:#fff; margin-bottom:14px; line-height:1.5;">
          ${report.finalVerdict.immediateActionToday}
        </p>
        <div style="font-size:0.9rem; color:var(--text-secondary); line-height:1.6; margin-bottom:14px;">
          <strong>48-Hour Plan:</strong> ${report.finalVerdict.timeline48h}
        </div>
        <div style="font-size:0.9rem; color:var(--text-secondary); line-height:1.6; padding-top:10px; border-top:1px solid rgba(255,255,255,0.1);">
          <strong>Mandi Selling Verdict:</strong> ${report.finalVerdict.marketDecision}
        </div>
      </div>

      <!-- Action Footer (Voice Listen / Print / WhatsApp / Re-run) -->
      <div class="report-actions-row">
        <div>
          <button type="button" class="btn btn-report-listen btn-sm" id="btn-listen-report-audio">🔊 শুনক (Listen Aloud)</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-print-report">🖨️ Print Advisory Report</button>
          <button type="button" class="btn btn-whatsapp btn-sm" id="btn-whatsapp-share">📱 Share on WhatsApp</button>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-rerun-flow">🔄 Analyze Another Crop</button>
      </div>
    `;

    resCard.style.display = 'block';
    const snapImg = document.getElementById('res-snap-leaf-img');
    if (snapImg && meta.leafImage) snapImg.src = meta.leafImage;
    resCard.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Wire buttons on generated report
    document.getElementById('btn-listen-report-audio')?.addEventListener('click', () => {
      if (typeof NEVoiceAssistant !== 'undefined') {
        NEVoiceAssistant.readAdvisoryAloud(report, meta);
      }
    });
    document.getElementById('btn-print-report')?.addEventListener('click', () => window.print());
    document.getElementById('btn-whatsapp-share')?.addEventListener('click', () => {
      const text = encodeURIComponent(`🌾 AgriAI Advisory for my ${meta.crop} in ${meta.district}, ${meta.state}:\nDiagnosis: ${report.problemName}\nImmediate Action: ${report.finalVerdict.immediateActionToday}\nMandi Price: ₹${meta.mandi.modalPrice ?? '—'}/q at ${meta.mandi.mandiName}\nAdvice: ${report.finalVerdict.marketDecision}`);
      window.open(`https://wa.me/?text=${text}`, '_blank');
    });
    document.getElementById('btn-rerun-flow')?.addEventListener('click', () => {
      document.getElementById('flow-input-card')?.scrollIntoView({ behavior: 'smooth' });
    });
  },

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
};

// ─── North East Voice Assistant (NEVoiceAssistant) ───────────────────────────
// Zero-API-key voice intelligence supporting 7 North East Indian languages + Hindi & English
const NEVoiceAssistant = {
  currentLang: 'as',
  queryVersion: 0,
  isListening: false,
  isSpeaking: false,
  speechRate: 1.0,
  recognition: null,
  currentUtterance: null,
  lastSpokenText: '',

  LANGUAGES: {
    as: {
      code: 'as-IN',
      voiceFallbacks: ['as-IN', 'bn-IN', 'hi-IN', 'en-IN'],
      name: 'Assamese',
      nativeName: 'অসমীয়া',
      region: 'Assam & Brahmaputra Valley',
      badge: 'অসমীয়া ভইচ',
      listenBtnLabel: '🔊 শুনক (Listen Aloud)',
      greeting: 'নমস্কাৰ কৃষক বন্ধু! মই AgriAI কণ্ঠ সহায়ক। আপোনাৰ খেতিৰ সমস্যা কওক — যেনে ধানৰ ব্লাষ্ট ৰোগ, বতৰৰ আগজাননী বা মাণ্ডিৰ দৰ।',
      statusReady: 'কথা কওক বা প্ৰশ্ন বাছক (Ready)',
      statusListening: 'শুনি আছো... কওক (Listening...)',
      statusSpeaking: 'কণ্ঠ শুনা গৈছে... (Speaking)',
      prompts: [
        { text: 'ধানৰ পাতত ব্লাষ্ট ৰোগৰ দাগ দেখা গৈছে, কি ঔষধ দিম?', label: '🌾 ধানৰ ব্লাষ্ট ৰোগ' },
        { text: 'আজি বৰষুণ হ’ব নেকি? সাৰ প্ৰয়োগ কৰিব পাৰিমনে?', label: '🌦️ বতৰৰ আগজাননী' },
        { text: 'গুৱাহাটী আৰু নগাঁও মাণ্ডিত ধানৰ বৰ্তমান পাইকাৰী দৰ কিমান?', label: '📊 মাণ্ডিৰ পাইকাৰী দৰ' },
        { text: 'ধান খেতিত ইউৰিয়া আৰু জিংক সাৰ কি পৰিমাণত দিব লাগে?', label: '🧪 সাৰ প্ৰয়োগৰ নিয়ম' }
      ],
      responses: {
        blast: 'ধানৰ ব্লাষ্ট ৰোগৰ প্ৰতিকাৰ: ট্ৰাইচাইক্লাজোল ৭৫ ডব্লিউ পি (Tricyclazole 75% WP) প্ৰতি লিটাৰ পানীত ০.৬ গ্ৰাম বা কাচুগামাইচিন মিহলাই দুপৰীয়াৰ পিছত ছটিওৱা কৰক। নাইট্ৰ’জেন ইউৰিয়া সাৰৰ মাত্ৰা তৎক্ষণাৎ কম কৰক আৰু পথাৰত কমেও ২ ইঞ্চি পানী জমা ৰাখক।',
        fertilizer: 'সাৰৰ অনুপাত: ধান খেতিত ইউৰিয়া তিনিটা কিস্তিত দিয়ক — ৰোৱাৰ সময়ত ১/৩, কুঁহিপাত মেলাৰ সময়ত ১/৩ আৰু থোক ওলোৱাৰ সময়ত ১/৩। বিঘাই প্ৰতি ৩ কিলোগ্ৰাম জিংক ছালফেট প্ৰয়োগ কৰিলে শিপা মজবুত হয়।',
        general: 'কৃষক বন্ধু, আপোনাৰ খেতিৰ বাবে AgriAI সদায় প্ৰস্তুত। শস্যৰ ৰোগ নিৰ্ণয়, বতৰৰ সতৰ্কবাণী বা মাণ্ডিৰ দৰৰ বাবে যিকোনো প্ৰশ্ন সুধিব পাৰে।'
      },
      composeAdvisory(report, meta) {
        return `নমস্কাৰ কৃষক বন্ধু। AgriAIয়ে ${meta.district} জিলাৰ আপোনাৰ ${meta.crop} খেতিৰ বাবে প্ৰতিবেদন সাজু কৰিছে। শস্যত ${report.problemName} চিনাক্ত হৈছে। আজিৰ সকলোতকৈ জৰুৰী পদক্ষেপ হ’ল: ${report.finalVerdict.immediateActionToday}। পৰৱৰ্তী ৪৮ ঘণ্টাৰ পৰিকল্পনা: ${report.finalVerdict.timeline48h}। মাণ্ডিৰ দৰ প্ৰতি কুইণ্টলত ${meta.mandi.modalPrice ?? '—'} টকা, মাণ্ডি পৰামৰ্শ: ${report.finalVerdict.marketDecision}। ধন্যবাদ!`;
      }
    },
    brx: {
      code: 'brx-IN',
      voiceFallbacks: ['hi-IN', 'as-IN', 'en-IN'],
      name: 'Bodo',
      nativeName: 'बड़ो',
      region: 'Bodoland (BTR), Assam',
      badge: 'बड़ो राव',
      listenBtnLabel: '🔊 खोनासंनाय (Listen)',
      greeting: 'खुलुमबाय आबादारी लोगोफोर! आं AgriAI राव हेफाजाबग्रा। नोंथांनि आबादनि बेमार, बारहावा एबा हाटनि बेसेननि खौरां सोंनो हागौ।',
      statusReady: 'बुंनो हागौ (Ready to listen)',
      statusListening: 'खोनासंदों... बुं (Listening...)',
      statusSpeaking: 'राव बाहायगासिनो... (Speaking)',
      prompts: [
        { text: 'माइयाव ब्लास्ट बेमार जादों मा मुलि फोजावगोन?', label: '🌾 माइ ब्लास्ट बेमार' },
        { text: 'दिनै अखा हागोन ना हाया? सार होनो जागोन ना?', label: '🌦️ बारहावा खौरां' },
        { text: 'कक्राझार हाटआव माइ बेसेन बेसेबां?', label: '📊 हाटनि बेसेन' },
        { text: 'माइ आबादआव इउरिया आरो जिंग सार माबोरै होनांगौ?', label: '🧪 सार होनाय' }
      ],
      responses: {
        blast: 'माइ ब्लास्ट बेमार होबथानाय: ट्राइसाइक्लाजोल (Tricyclazole 75 WP) लिटरफ्राम दैआव 0.6 ग्राम गोजावनानै फोजाव। इउरिया सार बाहायनायखौ खम खालाम आरो माइ पाथाराव दै बांद्राय थानो दादो।',
        fertilizer: 'सार होनाय: माइ आबादआव इउरियाखौ थाम खेबआव हो — गायनाय समाव, दिंखांनाय समाव आरो बिबार बारनाय समाव। बिघानि हिसाबै जिंग सार बाहायनाया गोनांथार।',
        general: 'आबादारी लोगोफोर, आबादनि गासै हेफाजाबनि थाखाय AgriAI नोंथांजों दं। माइ, बारहावा, बेसेन आरो सारनि खौरां सोंनो हागौ।'
      },
      composeAdvisory(report, meta) {
        return `खुलुमबाय आबादारी लोगो। ${meta.district} आव नोंथांनि ${meta.crop} आबादनि थाखाय AgriAI खौरां: बेमार जाबाय ${report.problemName}। दिनैनि गोनांथार खामानि: ${report.finalVerdict.immediateActionToday}। साननैसोनि थाखाय: ${report.finalVerdict.timeline48h}। हाटनि बेसेन कुइन्टलआव ${meta.mandi.modalPrice ?? '—'} रां। बेसेन खौरां: ${report.finalVerdict.marketDecision}। गोजोन्थों!`;
      }
    },
    mni: {
      code: 'mni-IN',
      voiceFallbacks: ['bn-IN', 'hi-IN', 'en-IN'],
      name: 'Manipuri',
      nativeName: 'মৈতৈলোন্',
      region: 'Manipur & Imphal Valley',
      badge: 'মৈতৈলোন্ ভইচ',
      listenBtnLabel: '🔊 তাগদবা (Listen)',
      greeting: 'খোৰুমজৰি লৌউ-শিংউবগী ইচিন-ইনাওশিং! ঐ AgriAI খোন্থোক মতেংপাঙবনি। নখোইগী পাম্বীগী অনাবা নত্ত্ৰগা কৈথেলগী মমল হংবীয়ু।',
      statusReady: 'ৱাহং হংবীয়ু (Ready)',
      statusListening: 'তাৰি... ঙাংবীয়ু (Listening...)',
      statusSpeaking: 'ৱা ঙাংলি... (Speaking)',
      prompts: [
        { text: 'চেংফুলগী ব্লাষ্ট অনাবদা করি হীদাক কাপকদগে?', label: '🌾 চেংফুল ব্লাষ্ট অনাবা' },
        { text: 'ঙসি নোং চুগদবা মরম্না হার হাপ্পা য়াব্ৰা?', label: '🌦️ নোংজু-নুংশিৎ' },
        { text: 'ইম্ফাল কৈথেলদা ফোৌগী মমল করম্না লৈবগে?', label: '📊 কৈথেল মমল' },
        { text: 'ফৌ থাবদা য়ুরিয়া অমসুং জিংক করম্না হাপকদগে?', label: '🧪 হার হাপ্পগী পাউতাক' }
      ],
      responses: {
        blast: 'চেংফুল ব্লাষ্ট লায়েংবা: Tricyclazole 75% WP ঈশিং লিতর অমদা 0.6 গ্রাম য়ান্থোক্তুনা নুমিৎ য়ুংবা মতুংদা চফু কাপ্পীয়ু। য়ুরিয়া হার হাপ্পা খরা হন্থহন্নু অমসুং লমথাক্তা ঈশিং ৱাৎহনগনু।',
        fertilizer: 'হার হাপ্পা: ফৌ থাবদা য়ুরিয়া অহুমলক থোক্না হাপ্পীয়ু — থাবা মতমদা, পাম্বী ফাগৎলকপদা অমসুং মৈরা থোক্লকপদা। জিংক হাপ্পনা মখা কনশিনহল্লি।',
        general: 'লৌউ-শিংউবগী তঙাইফদবা পাউতাক পুম্নমক AgriAI না পীবদা নুংঙাইবা ফাওই। নখোইগী ৱাহং হংবীয়ু।'
      },
      composeAdvisory(report, meta) {
        return `খোৰুমজৰি। ${meta.district} জিলাগী ${meta.crop} পাম্বীগীদমক AgriAI পাউতাক: অনাবা ${report.problemName} থেংনরে। ঙসিগী তৌগদবা খ্বাইদগী মরুওইবা থবক: ${report.finalVerdict.immediateActionToday}। পুং ৪৮ মনুংগী থৌরাং: ${report.finalVerdict.timeline48h}। কৈথেল মমল কুইন্টলদা লুপা ${meta.mandi.modalPrice ?? '—'} নি। থৌরাং: ${report.finalVerdict.marketDecision}। থাগৎচরি!`;
      }
    },
    kha: {
      code: 'kha-IN',
      voiceFallbacks: ['en-IN', 'hi-IN'],
      name: 'Khasi',
      nativeName: 'Ka Ktien Khasi',
      region: 'Meghalaya (Khasi & Jaintia Hills)',
      badge: 'Ktien Khasi',
      listenBtnLabel: '🔊 Sngap (Listen Aloud)',
      greeting: 'Khublei shibun nongrep kur nongrep kha! Nga dei ka AgriAI Voice Assistant. Pan jingiarap halor ki jingpang kba, ka suiñbneng lane dor iew.',
      statusReady: 'Kren mynta (Ready)',
      statusListening: 'Sngap ia phi... (Listening...)',
      statusSpeaking: 'Kren da ka sur... (Speaking)',
      prompts: [
        { text: 'Kumno ban pynduh ia ka jingpang kba blast da ka dawai?', label: '🌾 Jingpang Kba Blast' },
        { text: 'Kumno ka suiñbneng mynta ka sngi, kan slap ne em?', label: '🌦️ Suiñbneng Meghalaya' },
        { text: 'Kumno ka dor u kba ha Iewduh Shillong?', label: '📊 Dor ha Iewduh' },
        { text: 'Kumno ban ai sboh Urea bad Zinc ha u kba?', label: '🧪 Sboh bad Dawai' }
      ],
      responses: {
        blast: 'Jingpang kba blast: Pyndonkam da ka Tricyclazole 75 WP 0.6 gram ha ka shilitir ka um. Kynroi bha bad synreit ha ki sla janmiet. Phikir ba ym dei ban ai palat ia ka sboh Urea bad pynsah um khyndiat ha pynthor.',
        fertilizer: 'Ai sboh: Sam ia ka sboh Urea lai sien — ha ka por thung, por mih ki shylliah bad por mih sympai. Buh lang bad ka sboh Zinc na ka bynta ka jingmih kaba kham bha.',
        general: 'Ka AgriAI ka don ryngkat bad phi ki nongrep Meghalaya ban kyntiew ia ka kam rep. Pan jingiarap ha kano kano ka por!'
      },
      composeAdvisory(report, meta) {
        return `Khublei nongrep kur. Ka AgriAI report na ka bynta u ${meta.crop} ha ${meta.district}: Ka jingpang kaba don ka dei ${report.problemName}. Ka kam kaba kyrkieh mynta ka sngi: ${report.finalVerdict.immediateActionToday}. Ka jingpynkhreh 48 kynta: ${report.finalVerdict.timeline48h}. Ka dor ha iew ka long T. ${meta.mandi.modalPrice ?? '—'} shi quintal. Jingbthah iew: ${report.finalVerdict.marketDecision}. Khublei shibun!`;
      }
    },
    lus: {
      code: 'lus-IN',
      voiceFallbacks: ['en-IN', 'hi-IN'],
      name: 'Mizo',
      nativeName: 'Mizo ṭawng',
      region: 'Mizoram',
      badge: 'Mizo ṭawng',
      listenBtnLabel: '🔊 Ngaithla rawh (Listen)',
      greeting: 'Chibai le loneitu duhtakte u! AgriAI aw rawngbawltu ka ni e. I thlai natna, khawchin leh hralhna man min zawt thei e.',
      statusReady: 'Sawi rawh le (Ready)',
      statusListening: 'Ngaithla mek che... (Listening...)',
      statusSpeaking: 'Sawi chhuak mek e... (Speaking)',
      prompts: [
        { text: 'Buh hrik hriai (blast) lakah eng damdawi nge ka kah ang?', label: '🌾 Buh Natna Hriai' },
        { text: 'Vawiin khawchin a tha dawn em? Ruah a sur dawn em?', label: '🌦️ Khawchin Enna' },
        { text: 'Aizawl leh Kolasib bazara buh man engzat nge?', label: '📊 Bazar Hralh Man' },
        { text: 'Buh leitha Urea leh Zinc pek dan min hrilh teh?', label: '🧪 Leitha Pek Dan' }
      ],
      responses: {
        blast: 'Buh blast natna: Tricyclazole 75% WP tui lita khatah 0.6 gram chawhpawlhin tlaiah kah rawh. Urea pek tam lutuk loh tur a ni a, lo buhah tui tlem dah reng a tha.',
        fertilizer: 'Leitha pek: Urea hi vawi 3-ah thenin pe rawh — thlai phunnaah, zung chhuah laiin leh vui laiin. Zinc telh theih bawk a ni.',
        general: 'AgriAI hian Mizoram loneitute hlawhtlinna turin tanpuina kimchang kan pe reng che u a ni. Zawt zel rawh le!'
      },
      composeAdvisory(report, meta) {
        return `Chibai loneitu tha. ${meta.district} a i ${meta.crop} atan AgriAI thu thawn: Natna hmuh chu ${report.problemName} a ni. Vawiin thil tih hmanhmawhthlak ber: ${report.finalVerdict.immediateActionToday}. Darkar 48 chhung ruahmanna: ${report.finalVerdict.timeline48h}. Bazar man chu quintal khatah cheng ${meta.mandi.modalPrice ?? '—'}. Hralh dan tur: ${report.finalVerdict.marketDecision}. Ka lawm e!`;
      }
    },
    ne: {
      code: 'ne-NP',
      voiceFallbacks: ['ne-NP', 'hi-IN', 'en-IN'],
      name: 'Nepali',
      nativeName: 'नेपाली',
      region: 'Sikkim, Darjeeling & NE Hills',
      badge: 'नेपाली आवाज',
      listenBtnLabel: '🔊 सुन्नुहोस् (Listen Aloud)',
      greeting: 'नमस्ते किसान दाजुभाइ तथा दिदीबहिनीहरू! म AgriAI भ्वाइस सहायक हुँ। बालीको रोग, मौसम वा बजार भाउबारे सोध्न सक्नुहुन्छ।',
      statusReady: 'बोल्नुहोस् (Ready)',
      statusListening: 'सुन्दैछु... बोल्नुहोस् (Listening...)',
      statusSpeaking: 'आवाज बज्दैछ... (Speaking)',
      prompts: [
        { text: 'धानको पात डढुवा (ब्लास्ट) रोग नियन्त्रण कसरी गर्ने?', label: '🌾 धानको ब्लास्ट रोग' },
        { text: 'आज पानी पर्छ कि पर्दैन? विषादी छर्कन मिल्छ?', label: '🌦️ आजको मौसम' },
        { text: 'मण्डीमा धान र अन्य बालीको भाउ के छ?', label: '📊 बजार मूल्य भाउ' },
        { text: 'धान बालीमा युरिया र जिंक मल कसरी हाल्ने?', label: '🧪 मलखादको मात्रा' }
      ],
      responses: {
        blast: 'धानको ब्लास्ट रोग रोकथाम: ट्राइसाइक्लाजोल ७५% डब्ल्यूपी (Tricyclazole) प्रति लिटर पानीमा ०.६ ग्राम घोलेर दिउँसोपछि छर्कनुहोस्। युरिया मलको अत्यधिक प्रयोग नगर्नुहोस् र खेतमा चिस्यान कायम राख्नुहोस्।',
        fertilizer: 'मलखाद प्रयोग: धान बालीमा युरिया तीन पटक गरी दिनुहोस् — रोप्ने बेला, गाँज आउने बेला र बाला लाग्ने बेला। प्रति रोपनी जिंक सल्फेट प्रयोग गर्दा जरा बलियो हुन्छ।',
        general: 'AgriAI किसानहरूको सेवामा सधैं तत्पर छ। बाली संरक्षण र कृषि आम्दानी बढाउन कुनै पनि प्रश्न सोध्न सक्नुहुन्छ।'
      },
      composeAdvisory(report, meta) {
        return `नमस्ते किसान दाजुभाइ। ${meta.district} जिल्लाको तपाईंको ${meta.crop} बालीको लागि AgriAI रिपोर्ट: रोगको पहिचान ${report.problemName} भएको छ। आजको सबैभन्दा मुख्य कदम: ${report.finalVerdict.immediateActionToday}। ४८ घण्टाको कार्ययोजना: ${report.finalVerdict.timeline48h}। मण्डी मूल्य प्रति क्विन्टल रु ${meta.mandi.modalPrice ?? '—'} छ। बजार सल्लाह: ${report.finalVerdict.marketDecision}। धन्यवाद!`;
      }
    },
    nag: {
      code: 'nag-IN',
      voiceFallbacks: ['hi-IN', 'en-IN'],
      name: 'Nagamese',
      nativeName: 'Nagamese',
      region: 'Nagaland',
      badge: 'Nagamese Sathi',
      listenBtnLabel: '🔊 Huni lobi (Listen)',
      greeting: 'Keti manu khan ke shalom! Aamike AgriAI voice sathi aase. Apuni laga kheti bemari, mausam aru bazaar daam sob kotha kobo pare.',
      statusReady: 'Kotha kobi (Ready to listen)',
      statusListening: 'Huni aase... kobi (Listening...)',
      statusSpeaking: 'Kotha kobo dhorise... (Speaking)',
      prompts: [
        { text: 'Kheti blast bemari te ki dawai maribo?', label: '🌾 Kheti Blast Bemari' },
        { text: 'Aji laga mausam boroxun thakibo ne bhal thakibo?', label: '🌦️ Aji Laga Mausam' },
        { text: 'Dimapur bazaar te dhaan daam kiman aase?', label: '📊 Dimapur Bazaar' },
        { text: 'Kheti te Urea aru Zinc khad kineka dibo lage?', label: '🧪 Khad Dawai Niyam' }
      ],
      responses: {
        blast: 'Kheti blast bemari karone: Tricyclazole 75 WP 1 liter pani te 0.6 gram milai kene bheli te spray koribi. Urea khad besi nadibi aru kheti te pani pura thakibo dibi.',
        fertilizer: 'Khad niyam: Urea khad teen bar dibi — rowa somoy, ghas dangor howa somoy aru phool ahiya somoy. Zinc khad bhi milabi kene dibi.',
        general: 'Nagaland laga sob kisan bhai khan ke AgriAI pora pura modot dibo. Kiba hodhibo mon asele hobi!'
      },
      composeAdvisory(report, meta) {
        return `Shalom kheti bhai. ${meta.district} te apuni laga ${meta.crop} karone AgriAI report: Bemari aase ${report.problemName}। Aji laga sobse zaroori kaam: ${report.finalVerdict.immediateActionToday}। Du din laga plan: ${report.finalVerdict.timeline48h}। Dimapur bazaar daam quintal te ${meta.mandi.modalPrice ?? '—'} taka। Daam bhal hobo: ${report.finalVerdict.marketDecision}। Dhanyavad!`;
      }
    },
    hi: {
      code: 'hi-IN',
      voiceFallbacks: ['hi-IN', 'en-IN'],
      name: 'Hindi',
      nativeName: 'हिन्दी',
      region: 'National / All India',
      badge: 'हिन्दी आवाज',
      listenBtnLabel: '🔊 सुनें (Listen Aloud)',
      greeting: 'नमस्ते किसान भाई! मैं AgriAI वॉइस असिस्टेंट हूँ। अपनी फसल की बीमारी, मौसम पूर्वानुमान या मंडी भाव के बारे में पूछें।',
      statusReady: 'बोलें (Ready to listen)',
      statusListening: 'सुन रहा हूँ... बोलिए (Listening...)',
      statusSpeaking: 'आवाज सुनाई दे रही है... (Speaking)',
      prompts: [
        { text: 'धान में ब्लास्ट रोग के लक्षण हैं, कौन सी दवा डालें?', label: '🌾 धान ब्लास्ट रोग' },
        { text: 'आज बारिश होगी या नहीं? क्या खाद डाल सकते हैं?', label: '🌦️ मौसम का हाल' },
        { text: 'मंडी में धान का आज का ताजा भाव क्या चल रहा है?', label: '📊 ताजा मंडी भाव' },
        { text: 'धान में यूरिया और जिंक की सही मात्रा क्या होनी चाहिए?', label: '🧪 खाद की सही मात्रा' }
      ],
      responses: {
        blast: 'धान के ब्लास्ट रोग का समाधान: ट्राईसाइक्लाजोल 75% डब्ल्यूपी को 0.6 ग्राम प्रति लीटर पानी में घोलकर दोपहर बाद छिड़काव करें। यूरिया का उपयोग तुरंत घटाएं और खेत में नमी बनाए रखें।',
        fertilizer: 'खाद का समय: यूरिया को तीन बराबर भागों में दें — बुवाई के समय, कल्ले फूटते समय, और बाली निकलते समय। प्रति एकड़ जिंक सल्फेट अवश्य डालें।',
        general: 'AgriAI भारतीय किसानों की सेवा में सदैव समर्पित है। अपनी फसल की उपज और लाभ बढ़ाने के लिए कोई भी सवाल पूछें।'
      },
      composeAdvisory(report, meta) {
        return `नमस्ते किसान भाई। ${meta.district} में आपकी ${meta.crop} फसल की AgriAI रिपोर्ट: समस्या ${report.problemName} पाई गई है। आज का सर्वोच्च प्राथमिकता कार्य: ${report.finalVerdict.immediateActionToday}। अगले 48 घंटे की योजना: ${report.finalVerdict.timeline48h}। मंडी मॉडल भाव ₹${meta.mandi.modalPrice ?? '—'} प्रति क्विंटल। मंडी फैसला: ${report.finalVerdict.marketDecision}। धन्यवाद!`;
      }
    },
    en: {
      code: 'en-IN',
      voiceFallbacks: ['en-IN', 'en-US'],
      name: 'English',
      nativeName: 'English',
      region: 'National / English',
      badge: 'English Voice',
      listenBtnLabel: '🔊 Listen Aloud',
      greeting: 'Hello farmer friend! I am your AgriAI Voice Assistant. Ask me anything about crop diseases, weather updates, mandi prices, or fertilizers.',
      statusReady: 'Speak or tap prompt (Ready)',
      statusListening: 'Listening to your query...',
      statusSpeaking: 'Playing voice advisory...',
      prompts: [
        { text: 'What is the most effective treatment for rice blast disease?', label: '🌾 Rice Blast Control' },
        { text: 'Is rainfall expected today? Can I spray fertilizer?', label: '🌦️ Weather Advisory' },
        { text: 'What is the current APMC Mandi wholesale price for paddy?', label: '📊 Mandi Wholesale Rate' },
        { text: 'What is the recommended split dosage for Nitrogen and Zinc?', label: '🧪 Fertilizer Schedule' }
      ],
      responses: {
        blast: 'Rice Blast Management: Spray Tricyclazole 75% WP at 0.6g per litre of water or Kasugamycin during cool afternoon hours. Reduce nitrogenous urea immediately and retain adequate standing water.',
        fertilizer: 'Fertilizer Schedule: Apply Nitrogen in 3 splits — basal transplanting, active tillering, and panicle initiation. Complement with Zinc Sulphate for root vigor.',
        general: 'AgriAI is always ready to assist you. Ask questions or tap prompts to maximize farm yield and profits.'
      },
      composeAdvisory(report, meta) {
        return `Hello farmer friend. AgriAI advisory for your ${meta.crop} in ${meta.district}: Identified condition is ${report.problemName}. Immediate priority today: ${report.finalVerdict.immediateActionToday}. 48-hour plan: ${report.finalVerdict.timeline48h}. Mandi rate is ₹${meta.mandi.modalPrice ?? '—'} per quintal. Market decision: ${report.finalVerdict.marketDecision}. Thank you!`;
      }
    },

    // ─── Uttar Pradesh & Bihar Regional Languages / Dialects ──────────────
    bho: {
      code: 'bho-IN',
      voiceFallbacks: ['hi-IN', 'en-IN'],
      name: 'Bhojpuri',
      nativeName: 'भोजपुरी',
      region: 'Eastern UP & Western Bihar',
      badge: 'भोजपुरी वाणी',
      listenBtnLabel: '🔊 सुनीं (Listen Aloud)',
      greeting: 'प्रणाम किसान भाई! हम AgriAI आवाज सहायक हईं। आपन फसल के बेमारी, मौसम के हाल भा मंडी के भाव बेझिझक पूछीं।',
      statusReady: 'बोलीं भा सवाल चुनीं (Ready)',
      statusListening: 'सुनत बानी... बोलीं (Listening...)',
      statusSpeaking: 'आवाज बोल रहल बा... (Speaking)',
      prompts: [
        { text: 'धान में झुलसा/ब्लास्ट के लक्षण लउकत बा, कवन दवाई छिड़कीं?', label: '🌾 धान ब्लास्ट बेमारी' },
        { text: 'आज पानी बरसी कि ना? का खाद छींट सकीं?', label: '🌦️ मौसम के हाल' },
        { text: 'बनारस भा पटना मंडी में धान के ताजा भाव का बा?', label: '📊 ताजा मंडी भाव' },
        { text: 'धान में यूरिया अउर जिंक के सही मात्रा का होखे के चाहीं?', label: '🧪 खाद के मात्रा' }
      ],
      responses: {
        blast: 'धान के झुलसा (ब्लास्ट) बेमारी खातिर: ट्राइसाइक्लाजोल 75 WP के 0.6 ग्राम प्रति लीटर पानी में घोर के दुपहरिया बाद छिड़काव करीं। यूरिया के इस्तेमाल तुरंत कम करीं अउर खेत में नमी बना के राखीं।',
        fertilizer: 'खाद के नियम: यूरिया के तीन बेर में दीं — रोपाई के समय, कल्ला फूटत घरी अउर बाली निकलत घरी। कट्ठा भा बीघा के हिसाब से जिंक सल्फेट जरूर डालीं।',
        general: 'किसान भाई, AgriAI रउआ सबके सेवा में हाजिर बा। आपन फसल के पैदावार बढ़ावे खातिर कवनो सवाल पूछीं!'
      },
      composeAdvisory(report, meta) {
        return `प्रणाम किसान भाई। ${meta.district} में रउआ ${meta.crop} फसल के AgriAI रिपोर्ट: समस्या ${report.problemName} पावल गइल बा। आज के सबसे जरूरी काम: ${report.finalVerdict.immediateActionToday}। अगिला 48 घंटा के योजना: ${report.finalVerdict.timeline48h}। मंडी मॉडल भाव ₹${meta.mandi.modalPrice ?? '—'} प्रति क्विंटल बा। मंडी सलाह: ${report.finalVerdict.marketDecision}। धन्यवाद!`;
      }
    },

    mai: {
      code: 'mai-IN',
      voiceFallbacks: ['hi-IN', 'en-IN'],
      name: 'Maithili',
      nativeName: 'मैथिली',
      region: 'Mithila & Northern Bihar',
      badge: 'मैथिली वाणी',
      listenBtnLabel: '🔊 सुनू (Listen Aloud)',
      greeting: 'प्रणाम किसान भाई! हम AgriAI वाणी सहायक छी। अहाँ अपन फसलक बीमारी, मौसम वा मंडीक भाव निर्भीक भऽ कऽ पूछू।',
      statusReady: 'बाजू वा प्रश्न चुनू (Ready)',
      statusListening: 'सुनि रहल छी... बाजू (Listening...)',
      statusSpeaking: 'वाणी बाजि रहल अछि... (Speaking)',
      prompts: [
        { text: 'धान मे ब्लास्ट रोगक लक्षण देखाइ पड़ि रहल अछि, की दवाई छीटी?', label: '🌾 धान ब्लास्ट रोग' },
        { text: 'आई वर्षा होयत कि नै? खाद दऽ सकैत छी?', label: '🌦️ मौसमक हाल' },
        { text: 'दरभंगा आ मुजफ्फरपुर मंडी मे धानक भाव की अछि?', label: '📊 मंडीक भाव' },
        { text: 'धान मे यूरिया आ जिंकक सही मात्रा कतेक होयबाक चाही?', label: '🧪 खादक मात्रा' }
      ],
      responses: {
        blast: 'धानक ब्लास्ट रोगक लेल: ट्राइसाइक्लाजोल 75 WP के 0.6 ग्राम प्रति लीटर पानि मे घोलि कऽ सांझ बेर मे छिड़काव करू। यूरियाक प्रयोग तुरंत कम करू आ खेत मे पानि सुखाए नै दियौक।',
        fertilizer: 'खादक नियम: यूरिया तीन बेर मे दियौक — रोपनेक समय, कल्ला फुटैत काल आ गाभ निकलय काल। जिंक सल्फेटक प्रयोग जड़ि के मजबूत करैत अछि।',
        general: 'किसान भाई, मिथिलाक पावन भूमिक लेल AgriAI सदैव तत्पर अछि। अपन फसलक रक्षा आ नीक पैदावारक लेल प्रश्न पूछू!'
      },
      composeAdvisory(report, meta) {
        return `प्रणाम किसान भाई। ${meta.district} जिला मे अहाँक ${meta.crop} फसलक AgriAI रिपोर्ट: रोग ${report.problemName} देखल गेल अछि। आईक सबसँ आवश्यक काज: ${report.finalVerdict.immediateActionToday}। अगिला 48 घंटाक योजना: ${report.finalVerdict.timeline48h}। मंडीक भाव ₹${meta.mandi.modalPrice ?? '—'} प्रति क्विंटल। मंडीक निर्णय: ${report.finalVerdict.marketDecision}। धन्यवाद!`;
      }
    },

    mag: {
      code: 'mag-IN',
      voiceFallbacks: ['hi-IN', 'en-IN'],
      name: 'Magahi',
      nativeName: 'मगही',
      region: 'Magadh & Central Bihar',
      badge: 'मगही वाणी',
      listenBtnLabel: '🔊 सुनअ (Listen Aloud)',
      greeting: 'प्रणाम किसान भाई! हम AgriAI आवाज सहायक हियो। अपने फसल के बीमारी, मौसम भा मंडी भाव के बारे में बिना हिचकिचाहट के पूछअ।',
      statusReady: 'बोलअ या सवाल चुनअ (Ready)',
      statusListening: 'सुन रहल हियो... बोलअ (Listening...)',
      statusSpeaking: 'आवाज बोल रहल हई... (Speaking)',
      prompts: [
        { text: 'धान में झुलसा/ब्लास्ट लाग गेल हई, का दवाई दी?', label: '🌾 धान ब्लास्ट रोग' },
        { text: 'आज पानी बरसतो कि ना? खाद देवे लायक मौसम हई?', label: '🌦️ आज के मौसम' },
        { text: 'गया आ पटना मंडी में धान के ताजा भाव का चल रहल हई?', label: '📊 मंडी के भाव' },
        { text: 'धान में यूरिया आ जिंक खाद केतना डाले के चाही?', label: '🧪 खाद के नियम' }
      ],
      responses: {
        blast: 'धान के ब्लास्ट खातिर: ट्राइसाइक्लाजोल 75 WP के 0.6 ग्राम प्रति लीटर पानी में मिला के घाम ढलला पर छिड़कअ। यूरिया खाद अभी रोक दअ आ खेत में नमी बना के रखअ।',
        fertilizer: 'खाद नियम: यूरिया तीन बेर में दअ — रोपनी के समय, कल्ला फुटला पर आ बाली अइला पर। जिंक सल्फेट डालना बहुत जरूरी हई।',
        general: 'मगध के किसान भाई, AgriAI तोहार खेती के खुशहाल बनावे लेल हमेशा हाजिर हई। कोनो सवाल पूछ सकअ हियो!'
      },
      composeAdvisory(report, meta) {
        return `प्रणाम किसान भाई। ${meta.district} में तोहार ${meta.crop} फसल के AgriAI रिपोर्ट: बीमारी ${report.problemName} पकरल गेल हई। आज के सबसे जरूरी काम: ${report.finalVerdict.immediateActionToday}। अगिला 48 घंटा के योजना: ${report.finalVerdict.timeline48h}। मंडी भाव ₹${meta.mandi.modalPrice ?? '—'} प्रति क्विंटल हई। मंडी फैसला: ${report.finalVerdict.marketDecision}। धन्यवाद!`;
      }
    },

    awa: {
      code: 'awa-IN',
      voiceFallbacks: ['hi-IN', 'en-IN'],
      name: 'Awadhi',
      nativeName: 'अवधी',
      region: 'Awadh & Central UP',
      badge: 'अवधी वाणी',
      listenBtnLabel: '🔊 सुनौ (Listen Aloud)',
      greeting: 'राम-राम किसान भाई! हम AgriAI वाणी सहायक अहईं। अपने फसल क बेमारी, मौसम क हाल या मंडी भाव के बारे में खुल के पूछौ।',
      statusReady: 'बोलौ या सवाल चुनौ (Ready)',
      statusListening: 'सुनत अही... बोलौ (Listening...)',
      statusSpeaking: 'आवाज आवत बा... (Speaking)',
      prompts: [
        { text: 'धान म झुलसा रोग लखत बा, कौन दवाई क छिड़काव कीन जाय?', label: '🌾 धान झुलसा रोग' },
        { text: 'आज बरखा होइ कि नाहीं? का खाद डांड़ म डार सकी?', label: '🌦️ मौसम क हाल' },
        { text: 'लखनऊ अउर अयोध्या मंडी म धान क ताजा भाव का अहइ?', label: '📊 मंडी क भाव' },
        { text: 'धान म यूरिया अउर जिंक खाद कैसन डारी?', label: '🧪 खाद क मात्रा' }
      ],
      responses: {
        blast: 'धान के झुलसा (ब्लास्ट) बेमारी बरे: ट्राइसाइक्लाजोल 75 WP क 0.6 ग्राम प्रति लीटर पानी म घोरिकै सांझ क छिड़काव करौ। यूरिया खाद क मात्रा तुरंत कम करौ अउर खेत म तरिया बनाइ राखौ।',
        fertilizer: 'खाद क मात्रा: यूरिया तीन हिस्सा म देव: रोपाई बेरा, कल्ला फुटत बेरा अउर बाली निकलत बेरा। जिंक सल्फेट डारब तौ जड़ मजबूत रहिहि।',
        general: 'अवध क किसान भाई, AgriAI तोहरे खेती क पैदावार बढ़ावे बरे हमेशा साथ अहइ। कोनो बात पूछौ!',
      },
      composeAdvisory(report, meta) {
        return `राम-राम किसान भाई। ${meta.district} म तोहरे ${meta.crop} फसल क AgriAI रिपोर्ट: समस्या ${report.problemName} पहचानी गइ बा। आज क सबसे जरूरी काम: ${report.finalVerdict.immediateActionToday}। अगिला 48 घंटा क योजना: ${report.finalVerdict.timeline48h}। मंडी मॉडल भाव ₹${meta.mandi.modalPrice ?? '—'} प्रति क्विंटल अहइ। मंडी फैसला: ${report.finalVerdict.marketDecision}। धन्यवाद!`;
      }
    }
  },

  init() {
    this.bindTriggers();
    this.initSpeechRecognition();
    const languages = byId('voice-language');
    for (const [key,lang] of Object.entries(this.LANGUAGES)) {
      languages.add(new Option(lang.nativeName === lang.name ? lang.name : lang.nativeName+' · '+lang.name,key));
    }
    languages.value = this.currentLang;
    languages.onchange = () => this.selectLanguage(languages.value);
    this.bindAudioControls();
    this.renderPrompts();
    this.updateStatusBadge();
  },

  bindTriggers() {
    // Orb and header buttons
    const orb = document.getElementById('btn-voice-assistant-orb');
    const btnTop = document.getElementById('btn-open-voice-top');
    const btnMob = document.getElementById('btn-open-voice-mob');
    const overlay = document.getElementById('voice-modal-overlay');
    const closeBtn = document.getElementById('btn-close-voice-modal');

    orb?.addEventListener('click', () => this.openModal());
    btnTop?.addEventListener('click', () => this.openModal());
    btnMob?.addEventListener('click', () => this.openModal());
    closeBtn?.addEventListener('click', () => this.closeModal());

    // Click outside to close
    overlay?.addEventListener('click', (e) => {
      if (e.target === overlay) this.closeModal();
    });

    overlay.oncancel = e => {
      e.preventDefault();
      this.closeModal();
    };

    // Main mic tactile button
    const micBtn = document.getElementById('btn-toggle-mic');
    micBtn?.addEventListener('click', () => this.toggleMic());

    const form = byId('voice-question');
    const field = form.querySelector('input');
    form.onsubmit = e => {
      e.preventDefault();
      const text = field.value.trim();
      if (!text) return;
      field.value = '';
      this.handleFarmerQuery(text);
    };
    byId('btn-clear-transcript').onclick = () => {
      field.value = '';
      put('voice-transcript-text','');
    };
  },

  openModal() {
    const overlay = document.getElementById('voice-modal-overlay');
    if (overlay) {
      overlay.setAttribute('aria-hidden','false');
      overlay.showModal();
      overlay.scrollTop = 0;
      const area = farm();
      put('kv-location', area.district || area.state);
      this.updateMicUI(false);
      // If response text is empty, display greeting
      const respCard = document.getElementById('voice-response-card');
      const respText = document.getElementById('voice-response-text');
      if (respText && !respText.textContent.trim()) {
        const langObj = this.LANGUAGES[this.currentLang] || this.LANGUAGES.as;
        respText.textContent = langObj.greeting;
        if (respCard) respCard.style.display = 'block';
      }
    }
  },

  closeModal() {
    this.queryVersion++;
    this.stopListening();
    this.stopSpeaking();
    const overlay = document.getElementById('voice-modal-overlay');
    if (overlay) {
      overlay.close();
      overlay.setAttribute('aria-hidden','true');
    }
  },

  selectLanguage(langKey) {
    this.queryVersion++;
    this.stopListening();
    this.stopSpeaking();
    this.lastSpokenText = '';
    put('voice-audio-note','');
    this.currentLang = langKey;
    this.updateMicUI(false);
    const langObj = this.LANGUAGES[langKey];

    byId('voice-language').value = langKey;

    // Update report listen button if visible on screen
    const reportListenBtn = document.getElementById('btn-listen-report-audio');
    if (reportListenBtn && langObj.listenBtnLabel) {
      reportListenBtn.textContent = langObj.listenBtnLabel;
    }

    // Update response language tag
    const respTag = document.getElementById('resp-lang-tag');
    if (respTag) {
      respTag.textContent = langObj.name === langObj.nativeName ? langObj.name : `${langObj.nativeName} (${langObj.name})`;
    }

    // Render prompts and update status
    this.renderPrompts();
    this.updateStatusBadge();

    // Show greeting
    const respCard = document.getElementById('voice-response-card');
    const respText = document.getElementById('voice-response-text');
    if (respText) {
      respText.textContent = langObj.greeting;
      if (respCard) respCard.style.display = 'block';
    }

    put('voice-transcript-text','');
  },

  renderPrompts() {
    const container = document.getElementById('voice-prompt-pills');
    if (!container) return;
    const langObj = this.LANGUAGES[this.currentLang] || this.LANGUAGES.as;

    container.innerHTML = langObj.prompts.map(p => `
      <button type="button" class="voice-prompt-pill" data-text="${p.text}">
        ${p.label.replace(/^[^ ]+ /,'')}<span aria-hidden="true">↗</span>
      </button>
    `).join('');

    container.querySelectorAll('.voice-prompt-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const text = pill.getAttribute('data-text');
        if (text) {
          const transEl = document.getElementById('voice-transcript-text');
          if (transEl) transEl.textContent = `🗣️ "${text}"`;
          this.handleFarmerQuery(text);
        }
      });
    });
  },

  bindAudioControls() {
    // Play button
    document.getElementById('btn-voice-play')?.addEventListener('click', () => {
      const text = byId('voice-response-text').textContent.trim();
      if (text) this.speakText(text, this.currentLang);
    });
    byId('btn-voice-stop').onclick = () => {
      this.queryVersion++;
      this.stopSpeaking();
    };

    // Speed select dropdown (0.85x, 1.0x, 1.15x)
    const rateSelect = document.getElementById('voice-rate-select');
    rateSelect?.addEventListener('change', () => {
      this.speechRate = parseFloat(rateSelect.value) || 1.0;
      if (this.isSpeaking && this.lastSpokenText) {
        this.speakText(this.lastSpokenText, this.currentLang);
      }
    });
  },

  initSpeechRecognition() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return;
    let session;
    try { session = new Recognition(); } catch { return; }
    this.recognition = session;
    session.interimResults = true;
    session.onstart = () => {
      if (session === this.recognition) this.updateMicUI(true);
    };
    session.onresult = event => {
      if (session !== this.recognition) return;
      const results = Array.from(event.results);
      const text = results.map(r => r[0].transcript).join(' ').trim();
      put('voice-transcript-text',text);
      if (text && results.at(-1)?.isFinal) this.handleFarmerQuery(text);
    };
    session.onerror = event => {
      if (session !== this.recognition) return;
      this.stopListening();
      const message = {
        'not-allowed':'Microphone permission was denied.',
        'no-speech':'No speech detected. Try again.',
        'network':'Speech recognition could not connect.',
        'audio-capture':'No microphone was available.',
        'language-not-supported':'Speech input is unavailable for this language.'
      }[event.error] || 'Speech recognition is unavailable.';
      put('voice-transcript-text',message + ' Type a question or use a quick question.');
      put('mic-hint-text',message);
    };
    session.onend = () => {
      if (session !== this.recognition) return;
      this.recognition = null;
      this.isListening = false;
      this.updateMicUI(false);
    };
  },

  toggleMic() {
    if (this.isListening) {
      try { this.recognition.stop(); } catch { this.stopListening(); }
      return;
    }
    this.queryVersion++;
    this.stopSpeaking();
    if (!this.recognition) this.initSpeechRecognition();
    if (!this.recognition) {
      this.updateMicUI(false);
      put('voice-transcript-text','This browser does not support speech input. Type a question or choose a prompt.');
      return;
    }
    try {
      this.recognition.lang = this.LANGUAGES[this.currentLang].code;
      this.isListening = true;
      put('mic-hint-text','Starting microphone…');
      this.recognition.start();
    } catch {
      this.stopListening();
      put('mic-hint-text','Could not start the microphone. Type a question below.');
    }
  },

  stopListening() {
    const session = this.recognition;
    this.recognition = null;
    if (this.isListening) {
      try { session?.abort(); } catch {}
    }
    this.isListening = false;
    this.updateMicUI(false);
  },

  updateMicUI(listening) {
    const micBtn = document.getElementById('btn-toggle-mic');
    micBtn.setAttribute('aria-pressed',String(listening));
    const waves = byId('voice-soundwaves');
    const statusText = document.getElementById('voice-status-indicator');
    const hintText = document.getElementById('mic-hint-text');
    const langObj = this.LANGUAGES[this.currentLang] || this.LANGUAGES.as;

    if (listening) {
      micBtn?.classList.add('listening');
      waves?.classList.add('active');
      if (statusText) statusText.textContent = langObj.statusListening;
      if (hintText) hintText.textContent = 'Tap to finish';
    } else {
      micBtn?.classList.remove('listening');
      if (!this.isSpeaking) {
        waves?.classList.remove('active');
        if (statusText) statusText.textContent = langObj.statusReady;
        if (hintText) hintText.textContent = window.SpeechRecognition || window.webkitSpeechRecognition ? 'Tap to speak' : 'Speech input unavailable. Type a question below.';
      }
    }
  },

  updateStatusBadge() {
    const statusText = document.getElementById('voice-status-indicator');
    const respTag = document.getElementById('resp-lang-tag');
    const langObj = this.LANGUAGES[this.currentLang] || this.LANGUAGES.as;

    if (statusText && !this.isListening && !this.isSpeaking) {
      statusText.textContent = langObj.statusReady;
    }
    if (respTag) {
      respTag.textContent = langObj.name === langObj.nativeName ? langObj.name : `${langObj.nativeName} (${langObj.name})`;
    }
  },

  async handleFarmerQuery(queryText) {
    const version = ++this.queryVersion;
    this.stopListening();
    this.stopSpeaking();
    put('voice-transcript-text',queryText);
    put('voice-audio-note','');
    const q = queryText.normalize('NFC').toLowerCase();
    const langObj = this.LANGUAGES[this.currentLang] || this.LANGUAGES.as;
    const resp = langObj.responses;

    let responseText = resp.general;

    const prompt = langObj.prompts.findIndex(p => p.text === queryText);
    const area = farm();
    if (prompt === 1 || /weather|forecast|मौसम|बारिश|बरखा|बरसात|पानी|बादल|বতৰ|বৃষ্টি|ruah|rain|water|अखा/i.test(q)) {
      const w = await getWeather(area);
      responseText = w.available ? w.place + ' · ' + w.asOf.replace('T',' ') + ' IST · ' +
        w.temp + '°C · ' + (this.currentLang==='hi' ? 'नमी ' : 'Humidity ') + w.humidity + '% · ' +
        (this.currentLang==='hi' ? 'आज की अनुमानित बारिश ' : 'Forecast rain today ') + w.days[0].rain + ' mm · Open-Meteo' : 'Weather unavailable.';
    } else if (prompt===2 || /mandi|मंडी|भाव|दाम|कीमत|बाजार|বজাৰ|हाट|bazar|भाउ|price|\brates?\b|বিক্ৰী|টকা|बिक्री/i.test(q)) {
      // Match whole crop names so "price" never selects "rice".
      const tokens = s => s.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}]+/gu) || [];
      const words = ' ' + tokens(q).join(' ') + ' ';
      const aliases = [...byId('m-crop').options].flatMap(o =>
        [o.value,...o.text.split(/[()/]/)].map(name=>[tokens(name).join(' '),o.value]));
      aliases.push(['ধান','rice'],['गेहूं','wheat']);
      const match = aliases.sort((a,b)=>b[0].length-a[0].length)
        .find(([name])=>name && words.includes(' '+name+' '));
      const key = match?.[1] || area.crop;
      const m = await getMandi(key, area.state, area.district);
      responseText = m.available ? 'Agmarknet · ' + m.commodity + ' · ' + m.area + ' · ' + m.date + ' · ' + money(m.modalPrice) +
        (this.currentLang==='hi' ? ' प्रति क्विंटल' : ' per quintal') : 'No recent market quote for ' + key + '.';
    } else if (prompt===0 || /blast|झुलसा|লক্ষণ|বেমাৰ|fungus|blight|leaf|পাত|दाग/i.test(q)) {
      responseText = diseaseScan ? photoAdvice(diseaseScan).cause : resp.blast;
    } else if (prompt===3 || /fertilizer|खाद|यूरिया|জিংক|সাৰ|urea|zinc/i.test(q)) {
      responseText = resp.fertilizer;
    }

    if (version !== this.queryVersion) return;
    // Display in UI
    const card = document.getElementById('voice-response-card');
    const textEl = document.getElementById('voice-response-text');
    if (textEl) textEl.textContent = responseText;
    if (card) card.style.display = 'block';

    // Update response language tag
    const respTag = document.getElementById('resp-lang-tag');
    if (respTag) respTag.textContent = langObj.name === langObj.nativeName ? langObj.name : `${langObj.nativeName} (${langObj.name})`;

    card?.scrollIntoView({block:'nearest'});
    this.speakText(responseText, this.currentLang);
  },

  speakText(text, langKey) {
    this.stopListening();
    this.stopSpeaking();
    const synth = window.speechSynthesis;
    const note = message => put('voice-audio-note',message);
    if (!synth || !window.SpeechSynthesisUtterance) {
      note('Audio playback is unavailable in this browser.');
      return;
    }
    const lang = this.LANGUAGES[langKey];
    const voices = synth.getVoices();
    const voice = voices.find(v=>v.lang===lang.code) ||
      voices.find(v=>v.lang.split(/[-_]/)[0]===langKey);
    this.lastSpokenText = text;
    if (voices.length && !voice) {
      note('No ' + lang.name + ' voice found. Install a matching device voice or read the reply above.');
      return;
    }
    note('');
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voice?.lang || lang.code;
    if (voice) u.voice = voice;
    u.rate = this.speechRate;
    this.currentUtterance = u;
    u.onstart = () => {
      if (u !== this.currentUtterance) return;
      this.isSpeaking = true;
      byId('voice-soundwaves').classList.add('active');
      put('voice-status-indicator',lang.statusSpeaking);
    };
    u.onerror = u.onend = e => {
      if (u !== this.currentUtterance) return;
      this.currentUtterance = null;
      this.isSpeaking = false;
      byId('voice-soundwaves').classList.remove('active');
      this.updateStatusBadge();
      if (e?.error) note('Playback failed. Check your device voices or read the reply above.');
    };
    try { synth.speak(u); } catch { u.onerror({error:'failed'}); }
  },

  stopSpeaking() {
    if (this.currentUtterance) {
      this.currentUtterance = null;
      window.speechSynthesis?.cancel();
    }
    this.isSpeaking = false;
    byId('voice-soundwaves').classList.remove('active');
    this.updateStatusBadge();
  },

  readAdvisoryAloud(report, meta) {
    this.queryVersion++;
    this.openModal();
    const langObj = this.LANGUAGES[this.currentLang] || this.LANGUAGES.as;
    const advisoryText = langObj.composeAdvisory(report, meta);

    const transEl = document.getElementById('voice-transcript-text');
    if (transEl) {
      transEl.textContent = `🌾 Spoken Advisory: ${meta.crop} in ${meta.district}, ${meta.state}`;
    }

    const respCard = document.getElementById('voice-response-card');
    const respText = document.getElementById('voice-response-text');
    if (respText) respText.textContent = advisoryText;
    if (respCard) respCard.style.display = 'block';

    const respTag = document.getElementById('resp-lang-tag');
    if (respTag) respTag.textContent = langObj.name === langObj.nativeName ? langObj.name : `${langObj.nativeName} (${langObj.name})`;

    this.speakText(advisoryText, this.currentLang);
    respCard?.scrollIntoView({block:'nearest'});
  }
};

// ─── Standalone Disease Detector Vision Scanner ──────────────────────────────
function initDiseaseVisionScanner() {
  const cameraBtn = document.getElementById('btn-disease-camera-open');
  const browseBtn = document.getElementById('btn-disease-browse-file');
  const fileInput = document.getElementById('disease-file-input');
  const resultContainer = document.getElementById('disease-vision-result');

  if (cameraBtn) {
    cameraBtn.addEventListener('click', () => {
      CameraManager.open(async (dataUrl) => {
        await processDiseasePhoto(dataUrl);
      });
    });
  }

  if (browseBtn && fileInput) {
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = async (e) => {
          await processDiseasePhoto(e.target.result);
        };
        reader.readAsDataURL(fileInput.files[0]);
      }
    });
  }

  async function processDiseasePhoto(dataUrl) {
    const version = ++diseaseVersion;
    diseaseScan = null;
    byId('disease-results').classList.remove('visible');
    resultContainer.style.display = 'block';
    resultContainer.textContent = '🔬 Running AgriVision on this computer…';
    let analysis;
    try { analysis = await classifyLeaf(dataUrl); }
    catch (error) {
      if (version===diseaseVersion) resultContainer.textContent=error.message;
      return;
    }
    if (version!==diseaseVersion) return;
    diseaseScan = analysis;
    selectDetectedCrop('d-crop',analysis);
    rememberScan(analysis);
    byId('d-symptom-type').value = analysis.symptomDropdownValue;
    byId('d-description').value = analysis.crop + ' · ' + analysis.condition + ' · AgriVision';

    resultContainer.innerHTML = `
      <div style="display:flex; gap:16px; align-items:center; flex-wrap:wrap; margin-top:8px;">
        <div style="width:110px; height:80px; border-radius:10px; overflow:hidden; border:1.5px solid #34d399; flex-shrink:0;">
          <img src="${dataUrl}" style="width:100%; height:100%; object-fit:cover;" alt="Scanned plant" />
        </div>
        <div style="flex:1; min-width:220px;">
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <strong style="color:#ffffff; font-size:1.05rem;">🌾 Identified: ${analysis.crop} (${analysis.cropHindi})</strong>
            <span class="tag tag-green">🎯 ${analysis.confidence}% Model score</span>
            <span class="tag tag-blue">${analysis.organ}</span>
          </div>
          <div style="font-size:0.85rem; color:#fcd34d; margin-top:3px;">
            <strong>Detected Condition:</strong> ${analysis.condition} (${analysis.pathogen})
          </div>
          <div style="font-size:0.78rem; color:#94a3b8; margin-top:3px;">
            <strong>Colour breakdown:</strong> ${analysis.healthyPercent}% Green • ${analysis.chlorosisPercent}% Yellow • ${analysis.necrosisPercent}% Brown
          </div>
        </div>
      </div>
      <div style="margin-top:10px; padding-top:8px; border-top:1px solid rgba(255,255,255,0.08); font-size:0.8rem; color:#34d399; font-weight:600;">
        ✅ Photo analyzed. Choose Analyze &amp; Diagnose Disease to review the result. Confirm field observations separately.
      </div>
    `;

    showToast(`🌿 Identified ${analysis.crop} (${analysis.confidence}%) - Form auto-filled!`, 'ok');
  }
}

// ─── Event Listeners ──────────────────────────────────────────────────────────
function initEventListeners() {
  document.getElementById('disease-analyze-btn')?.addEventListener('click', analyzeDiseases);
  document.getElementById('weather-analyze-btn')?.addEventListener('click', analyzeWeather);
  document.getElementById('market-analyze-btn')?.addEventListener('click', analyzeMarket);
  document.getElementById('fertilizer-analyze-btn')?.addEventListener('click', analyzeFertilizer);
  document.getElementById('decision-analyze-btn')?.addEventListener('click', analyzeDecision);
  initDiseaseVisionScanner();
}

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initEventListeners();
  EndToEndFlowManager.init();
  NEVoiceAssistant.init();
  updateClock();
  setInterval(updateClock, 30000);
  setupLive();

});
