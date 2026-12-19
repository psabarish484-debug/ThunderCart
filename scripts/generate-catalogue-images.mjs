// Generates one unique 3D-style SVG artwork per catalogue product.
// Run from the repo root: node scripts/generate-catalogue-images.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CATALOGUE_NAMES,
  CATEGORY_RANGES,
  productImagePath
} from '../server/src/data/catalogue.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../client/public/images/catalog');

// Ordered keyword rules - first match wins, so put specific terms first.
const EMOJI_RULES = [
  ['screen protector', '🛡️'], ['privacy filter', '🕶️'], ['phone case', '📱'], ['phone pouch', '📱'],
  ['phone ring', '📱'], ['pop-socket', '📱'], ['phone mount', '📱'], ['phone tripod', '📱'],
  ['feature phone', '📞'], ['smartphone', '📱'], ['gimbal', '🤳'], ['selfie stick', '🤳'],
  ['ring light', '💡'], ['macro lens', '🔍'], ['gaming trigger', '🎮'], ['cooling fan', '❄️'],
  ['wireless charging', '🔋'], ['charging stand', '🔋'], ['power bank', '🔋'], ['charger', '🔌'], ['cable', '🔌'],
  ['ultrabook', '💻'], ['laptop', '💻'], ['chromebook', '💻'], ['mini pc', '🖥️'], ['all-in-one', '🖥️'],
  ['gaming desktop', '🖥️'], ['monitor', '🖥️'], ['keyboard', '⌨️'], ['keypad', '⌨️'], ['desk mat', '🖱️'],
  ['wrist rest', '🖱️'], ['trackball', '🖱️'], ['mouse', '🖱️'], ['webcam', '📹'],
  ['boom arm', '🎙️'], ['pop filter', '🎙️'], ['lavalier', '🎙️'], ['vlog', '🎙️'], ['microphone', '🎙️'],
  ['cooling pad', '💻'], ['laptop stand', '💻'], ['monitor arm', '🖥️'], ['hub', '🔌'], ['docking', '🔌'],
  ['hdmi', '🔌'], ['displayport', '🔌'], ['ethernet', '🌐'], ['dvd', '💿'], ['drawing tablet', '🎨'],
  ['stylus', '🖊️'], ['cable management', '🔌'], ['cleaning kit', '🧽'],
  ['nvme', '💾'], ['ssd', '💾'], ['hard drive', '💾'], ['hdd', '💾'], ['flash drive', '💾'], ['microsd', '💾'],
  ['sdxc', '💾'], ['cfexpress', '💾'], ['card reader', '💾'], ['enclosure', '💾'], ['sata', '💾'],
  ['ram ', '🧠'], ['cpu', '⚙️'], ['cooler', '❄️'], ['motherboard', '🔲'], ['graphics card', '🎮'],
  ['gpu', '🎮'], ['power supply', '🔌'], ['pc case', '🗄️'], ['case fan', '🌀'], ['thermal paste', '🧴'],
  ['nas', '💾'], ['blu-ray', '💿'], ['wi-fi 6e', '📡'], ['bluetooth', '📶'], ['ups', '🔋'],
  ['earbuds', '🎧'], ['headphones', '🎧'], ['headset', '🎧'], ['earphones', '🎧'], ['neckband', '🎧'],
  ['iem', '🎧'], ['speaker', '🔊'], ['soundbar', '🔊'], ['turntable', '💿'], ['voice recorder', '🎙️'],
  ['transmitter', '📶'], ['headphone stand', '🎧'], ['ear cushions', '🎧'], ['carry case', '🎧'],
  ['dac', '🎚️'], ['ear tips', '🎧'], ['radio', '📻'], ['sound machine', '🔊'],
  ['smartwatch', '⌚'], ['fitness tracker', '⌚'], ['smart ring', '💍'], ['strap', '⌚'], ['watch band', '⌚'],
  ['magnetic charger', '⌚'], ['audio sunglasses', '🕶️'], ['sleep headband', '😴'], ['alarm clock', '⏰'],
  ['camera', '📷'], ['lens', '📷'], ['drone', '🚁'], ['tripod', '📷'], ['video light', '💡'],
  ['softbox', '💡'], ['green screen', '🟩'], ['dry cabinet', '🗄️'],
  ['e-reader', '📖'], ['tablet', '📱'], ['keyboard folio', '⌨️'],
  ['projector screen', '📽️'], ['projector', '📽️'], ['streaming stick', '📺'], ['tv', '📺'],
  ['console', '🎮'], ['controller', '🎮'], ['charging dock', '🎮'], ['vr', '🥽'], ['racing wheel', '🏎️'],
  ['capture card', '🎥'], ['stream deck', '🎛️'], ['wall mount', '📺'],
  ['router', '📡'], ['mesh wi-fi', '📡'], ['range extender', '📡'], ['network switch', '🔀'], ['poe', '📡'],
  ['led bulb', '💡'], ['led strip', '💡'], ['light panels', '💡'], ['smart plug', '🔌'],
  ['doorbell', '🔔'], ['security camera', '📹'], ['door lock', '🔒'], ['contact sensor', '🚪'],
  ['motion sensor', '🚶'], ['smoke', '🚨'], ['water leak', '💧'], ['universal remote', '🕹️'],
  ['thermostat', '🌡️'], ['air quality', '🌬️'], ['robot vacuum', '🤖'], ['pet feeder', '🐾'],
  ['weighing scale', '⚖️'],
  ['dash cam', '🚗'], ['fm transmitter', '🚗'], ['compressor', '🚗'], ['obd2', '🚗'],
  ['screwdriver', '🪛'], ['multimeter', '⚡'], ['laser distance', '📏'], ['tracker tag', '📍'],
  ['soldering', '🔧'], ['label printer', '🏷️'], ['receipt printer', '🧾'], ['barcode', '📊'],
  ['fingerprint', '🔐'], ['surge protector', '🔌'],
  ['espresso', '☕'], ['coffee', '☕'], ['french press', '☕'], ['moka', '☕'], ['frother', '☕'],
  ['grinder', '☕'], ['kettle', '🫖'], ['air fryer', '🍟'], ['toaster', '🍞'], ['sandwich', '🥪'],
  ['microwave', '🍲'], ['oven', '🍲'], ['mixer', '🥤'], ['blender', '🥤'], ['food processor', '🥤'],
  ['rice cooker', '🍚'], ['induction', '🍳'], ['gas stove', '🔥'], ['juicer', '🍊'], ['egg beater', '🥚'],
  ['kitchen weighing', '⚖️'], ['skillet', '🍳'], ['pressure cooker', '🍲'], ['kadai', '🍳'],
  ['frying pan', '🍳'], ['knife', '🔪'], ['chopping board', '🪵'], ['containers', '🍱'],
  ['lunch box', '🍱'], ['water bottle', '🥤'], ['mug', '☕'], ['glass set', '🥃'], ['oil dispenser', '🫒'],
  ['spice rack', '🧂'], ['baking mat', '🍪'], ['dish drying', '🍽️'],
  ['t-shirt', '👕'], ['polo', '👕'], ['kurta set', '👕'], ['kurta', '👕'], ['shirt', '👕'],
  ['saree', '🥻'], ['kurti', '👘'], ['dress', '👗'], ['sweater', '🧶'], ['blazer', '🕴️'],
  ['hoodie', '🧥'], ['sweatshirt', '🧥'], ['jacket', '🧥'], ['raincoat', '🧥'], ['jeans', '👖'],
  ['trousers', '👖'], ['joggers', '👖'], ['shorts', '🩳'], ['leggings', '👖'],
  ['sneakers', '👟'], ['shoes', '👟'], ['loafers', '👞'], ['boots', '🥾'], ['socks', '🧦'],
  ['sandals', '🩴'], ['flip-flops', '🩴'], ['belt', '🧵'], ['cap', '🧢'], ['beanie', '🧢'],
  ['sunglasses', '🕶️'], ['watch', '⌚'], ['necktie', '👔'], ['scarf', '🧣'],
  ['backpack', '🎒'], ['suitcase', '🧳'], ['trolley', '🧳'], ['spinner', '🧳'], ['duffle', '🎒'],
  ['sling', '🎒'], ['messenger', '🎒'], ['tote', '🛍️'], ['handbag', '👜'], ['clutch', '👝'],
  ['wallet', '👛'], ['card holder', '💳'], ['passport', '🛂'], ['packing cubes', '🧳'],
  ['toiletry', '🧴'], ['neck pillow', '😴'], ['eye mask', '😴'], ['luggage scale', '⚖️'],
  ['tsa', '🔒'], ['umbrella', '☂️'], ['makeup pouch', '💄'], ['picnic bag', '🧺'],
  ['office chair', '🪑'], ['desk chair', '🪑'], ['desk lamp', '💡'], ['desk', '🪑'], ['bed table', '🛏️'],
  ['bookshelf', '📚'], ['coffee table', '🪑'], ['nightstand', '🪑'], ['armchair', '🪑'], ['shoe rack', '👟'],
  ['floor lamp', '💡'], ['table lamp', '💡'], ['string lights', '✨'], ['mirror', '🪞'],
  ['wall clock', '🕰️'], ['wall art', '🖼️'], ['vase', '🏺'], ['plant', '🪴'], ['candle', '🕯️'],
  ['diffuser', '🌿'], ['bedsheet', '🛏️'], ['comforter', '🛏️'], ['pillow', '🛏️'], ['cushion', '🛋️'],
  ['throw blanket', '🛋️'], ['curtains', '🪟'], ['rug', '🧶'], ['bath mat', '🛁'], ['towel', '🧺'],
  ['laundry basket', '🧺'], ['hangers', '👔'], ['dustbin', '🗑️'], ['mattress protector', '🛏️'],
  ['under-bed', '🗄️'], ['pen organizer', '✏️'], ['pinboard', '📌'], ['whiteboard', '📝'],
  ['first aid', '🩹'], ['cleaning cloths', '🧽'],
  ['face wash', '🧼'], ['serum', '🧴'], ['moisturizer', '🧴'], ['sunscreen', '🧴'], ['face mask', '🧖'],
  ['lip balm', '💋'], ['shampoo', '🧴'], ['conditioner', '🧴'], ['hair oil', '🧴'], ['body wash', '🧴'],
  ['body lotion', '🧴'], ['body scrub', '🧴'], ['deodorant', '🧴'], ['parfum', '🌸'], ['body mist', '🌸'],
  ['shaver', '🪒'], ['trimmer', '🪒'], ['hair dryer', '💇'], ['straightener', '💇'],
  ['curling iron', '💇'], ['toothbrush heads', '🪥'], ['toothbrush', '🪥'], ['flosser', '🪥'],
  ['hairbrush', '💇'], ['manicure', '💅'], ['vanity mirror', '🪞'], ['makeup remover', '🧼'],
  ['cosmetic organizer', '💄'], ['lipstick', '💄'], ['eyeliner', '✏️'],
  ['yoga mat', '🧘'], ['yoga block', '🧘'], ['resistance bands', '🏋️'], ['dumbbell', '🏋️'],
  ['kettlebell', '🏋️'], ['skipping rope', '🤸'], ['massage roller', '💪'], ['ab roller', '💪'],
  ['grip strengthener', '💪'], ['pull-up bar', '🏋️'], ['gloves', '🧤'], ['shaker', '🥤'],
  ['gym towel', '🧺'], ['football', '⚽'], ['basketball', '🏀'], ['badminton', '🏸'],
  ['table tennis', '🏓'], ['cricket bat', '🏏'], ['hydration belt', '🥤'], ['safety vest', '🦺'],
  ['tent', '⛺'], ['sleeping bag', '🛌'], ['camping chair', '🪑'], ['lantern', '🔦'],
  ['pocket knife', '🔪'], ['helmet', '🚴'], ['bicycle light', '🚲'], ['u-lock', '🔒'], ['bike pump', '🚲'],
  ['swim goggles', '🥽'],
  ['journal', '📓'], ['notebook', '📓'], ['fountain pen', '🖋️'], ['gel pen', '🖊️'],
  ['highlighter', '🖍️'], ['sticky notes', '🗒️'], ['planner', '📅'], ['calendar', '📅'],
  ['paint set', '🎨'], ['pencil kit', '✏️'], ['sketchpad', '🎨'], ['marker', '🖍️'], ['stapler', '📎'],
  ['scissors', '✂️'], ['tape dispenser', '📎'], ['file folder', '📁'], ['calculator', '🧮'],
  ['chess', '♟️'], ['puzzle', '🧩'], ['playing cards', '🃏'], ['board game', '🎲'],
  ['speed cube', '🎲'], ['teddy', '🧸'], ['building tiles', '🧱'], ['stunt car', '🚗'],
  ['dog food bowl', '🐕'], ['leash', '🐕'], ['pet bed', '🐾'], ['cat feather', '🐈'],
  ['plant pots', '🪴'], ['trowel', '🌱'], ['watering can', '🌱'], ['potting soil', '🌱']
];

const CATEGORY_EMOJI = {
  Phones: '📱', 'Phone Accessories': '📱', 'Charging & Power': '🔌', 'Computers & Laptops': '💻',
  Monitors: '🖥️', 'Computer Peripherals': '⌨️', 'Computer Accessories': '🔌', 'Storage & Drives': '💾',
  'PC Components': '⚙️', Audio: '🎧', Wearables: '⌚', 'Home & Living': '🏠', Photography: '📷',
  'Tablets & E-Readers': '📱', 'TV & Projectors': '📺', Gaming: '🎮', Networking: '📡',
  'Smart Home': '🏠', 'Car Accessories': '🚗', 'Tools & Office': '🛠️', 'Kitchen & Dining': '🍳',
  Clothing: '👕', Footwear: '👟', 'Fashion Accessories': '🕶️', 'Bags & Travel': '🎒',
  Furniture: '🪑', 'Home Decor': '🏺', 'Personal Care': '🧴', 'Beauty & Grooming': '💄',
  'Fitness & Sports': '🏋️', 'Outdoor & Adventure': '⛺', 'Stationery & Office': '✏️',
  'Toys & Games': '🎲', 'Pet Supplies': '🐾', 'Garden & Plants': '🪴'
};

const hash = (value) => [...value].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 7);

const pickEmoji = (name, category) => {
  const lower = name.toLowerCase();
  for (const [keyword, emoji] of EMOJI_RULES) {
    if (lower.includes(keyword)) return emoji;
  }
  return CATEGORY_EMOJI[category] || '🛍️';
};

const escapeXml = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const buildSvg = (name, emoji, seed) => {
  const hue = seed % 360;
  const hue2 = (hue + 45 + ((seed >> 3) % 110)) % 360;
  const hue3 = (hue + 200) % 360;
  const cx1 = 140 + (seed % 380);
  const cy1 = 80 + ((seed >> 4) % 200);
  const r1 = 130 + ((seed >> 6) % 140);
  const cx2 = 320 + ((seed >> 2) % 380);
  const cy2 = 380 + ((seed >> 5) % 160);
  const r2 = 110 + ((seed >> 7) % 130);
  const tilt = -8 + (seed % 17);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" role="img" aria-label="${escapeXml(name)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 72% 56%)"/>
      <stop offset="0.55" stop-color="hsl(${hue2} 70% 44%)"/>
      <stop offset="1" stop-color="hsl(${hue3} 62% 34%)"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.25" cy="0.18" r="0.9">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.4"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="18" stdDeviation="20" flood-color="#0f172a" flood-opacity="0.38"/>
    </filter>
    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>
  </defs>
  <rect width="800" height="600" fill="url(#bg)"/>
  <circle cx="${cx1}" cy="${cy1}" r="${r1}" fill="#ffffff" opacity="0.09"/>
  <circle cx="${cx2}" cy="${cy2}" r="${r2}" fill="#ffffff" opacity="0.07"/>
  <circle cx="${800 - cx1}" cy="${560 - cy1 / 2}" r="${Math.round(r2 * 0.6)}" fill="#0f172a" opacity="0.08"/>
  <ellipse cx="400" cy="498" rx="180" ry="38" fill="#0f172a" opacity="0.32" filter="url(#blur)"/>
  <g transform="rotate(${tilt} 400 340)" filter="url(#soft)">
    <text x="400" y="412" font-family="'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif" font-size="210" text-anchor="middle">${emoji}</text>
  </g>
  <rect width="800" height="600" fill="url(#glow)"/>
</svg>
`;
};

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

CATALOGUE_NAMES.forEach((name, index) => {
  const position = index + 1;
  const range = CATEGORY_RANGES.find((entry) => position >= entry.from && position <= entry.to);
  const emoji = pickEmoji(name, range?.category);
  const svg = buildSvg(name, emoji, hash(name));
  const target = path.resolve(OUT_DIR, path.basename(productImagePath(name, position)));
  fs.writeFileSync(target, svg, 'utf8');
});

console.log(`Generated ${CATALOGUE_NAMES.length} unique product images in ${OUT_DIR}`);
