// 1–50 Free Starter Materials | 51–100 Pro Architectural Pack
const MATERIALS = [
  // TERRAIN (1–12)
  { id: 1, name: "Meadow", cat: "terrain", kind: "grass", color: "#93ad88", cost: 5, pop: 0, inc: 0, hap: 0, free: true, desc: "Base watercolor meadow wash." },
  { id: 2, name: "Water", cat: "terrain", kind: "water", color: "#7aa7bd", cost: 10, pop: 0, inc: 0, hap: 1, free: true, desc: "Calm river or canal tile." },
  { id: 3, name: "Sandbank", cat: "terrain", kind: "sand", color: "#d9c7a3", cost: 5, pop: 0, inc: 0, hap: 0, free: true, desc: "Warm shoreline terrain." },
  { id: 4, name: "Limestone", cat: "terrain", kind: "stone", color: "#b8b4aa", cost: 8, pop: 0, inc: 0, hap: 0, free: true, desc: "Paved stone ground." },
  { id: 5, name: "Gravel", cat: "terrain", kind: "stone", color: "#a19e96", cost: 6, pop: 0, inc: 0, hap: 0, free: true, desc: "Subtle courtyard gravel." },
  { id: 6, name: "Soil", cat: "terrain", kind: "soil", color: "#9c826b", cost: 5, pop: 0, inc: 0, hap: 0, free: true, desc: "Garden earth base." },
  { id: 7, name: "Slate", cat: "terrain", kind: "stone", color: "#747b82", cost: 10, pop: 0, inc: 0, hap: 0, free: true, desc: "Dark architectural slate." },
  { id: 8, name: "Terracotta", cat: "terrain", kind: "plaza", color: "#c98e73", cost: 10, pop: 0, inc: 0, hap: 0, free: true, desc: "Mediterranean clay paving." },
  { id: 9, name: "Timber Deck", cat: "terrain", kind: "deck", color: "#b3906e", cost: 12, pop: 0, inc: 0, hap: 1, free: true, desc: "Boardwalk wooden planking." },
  { id: 10, name: "Snow", cat: "terrain", kind: "sand", color: "#e3e8eb", cost: 5, pop: 0, inc: 0, hap: 0, free: true, desc: "Winter ground wash." },
  { id: 11, name: "Marsh", cat: "terrain", kind: "water", color: "#6d8c85", cost: 8, pop: 0, inc: 0, hap: 0, free: true, desc: "Shallow wetland wash." },
  { id: 12, name: "Plaza Tile", cat: "terrain", kind: "plaza", color: "#d4cbbd", cost: 12, pop: 0, inc: 0, hap: 1, free: true, desc: "Clean public square tile." },

  // RESIDENTIAL / HOUSING (13–24)
  { id: 13, name: "Cottage", cat: "residential", kind: "house", color: "#c77d63", cost: 60, pop: 4, inc: 5, hap: 1, free: true, desc: "Cozy sloped-roof home." },
  { id: 14, name: "Townhouse", cat: "residential", kind: "house", color: "#8c9eb0", cost: 90, pop: 8, inc: 9, hap: 0, free: true, desc: "Row house for urban blocks." },
  { id: 15, name: "Villa", cat: "residential", kind: "villa", color: "#d4b58f", cost: 140, pop: 6, inc: 14, hap: 2, free: true, desc: "Courtyard home with terracotta roof." },
  { id: 16, name: "Duplex", cat: "residential", kind: "house", color: "#a39181", cost: 110, pop: 10, inc: 11, hap: 0, free: true, desc: "Compact two-family residence." },
  { id: 17, name: "Studio Loft", cat: "residential", kind: "midrise", color: "#808c99", cost: 160, pop: 14, inc: 18, hap: 0, free: true, desc: "Modern loft apartments." },
  { id: 18, name: "Midrise Apt", cat: "residential", kind: "midrise", color: "#9c8f83", cost: 220, pop: 22, inc: 25, hap: -1, free: true, desc: "Dense city housing block." },
  { id: 19, name: "Cabin", cat: "residential", kind: "house", color: "#8f6f54", cost: 50, pop: 3, inc: 4, hap: 2, free: true, desc: "Minimalist timber retreat." },
  { id: 20, name: "Row Flat", cat: "residential", kind: "house", color: "#b58b84", cost: 85, pop: 7, inc: 8, hap: 0, free: true, desc: "Brick-toned city residence." },
  { id: 21, name: "Garden Home", cat: "residential", kind: "villa", color: "#8ca68f", cost: 130, pop: 5, inc: 12, hap: 3, free: true, desc: "Eco residence with green roof." },
  { id: 22, name: "Canal House", cat: "residential", kind: "house", color: "#788ea3", cost: 120, pop: 6, inc: 13, hap: 2, free: true, desc: "Narrow waterfront home." },
  { id: 23, name: "Dormitory", cat: "residential", kind: "midrise", color: "#a69e94", cost: 180, pop: 18, inc: 16, hap: 0, free: true, desc: "Student housing complex." },
  { id: 24, name: "Mansion", cat: "residential", kind: "villa", color: "#c9b393", cost: 280, pop: 10, inc: 30, hap: 3, free: true, desc: "Large estate home." },

  // CIVIC & ROADS (25–38)
  { id: 25, name: "Asphalt Road", cat: "civic", kind: "road", color: "#575b61", cost: 15, pop: 0, inc: 0, hap: 0, free: true, desc: "Connects blocks. Boosts adjacent income +25%." },
  { id: 26, name: "Crosswalk", cat: "civic", kind: "crosswalk", color: "#575b61", cost: 20, pop: 0, inc: 0, hap: 1, free: true, desc: "Pedestrian intersection." },
  { id: 27, name: "Bridge", cat: "civic", kind: "bridge", color: "#9c8369", cost: 35, pop: 0, inc: 0, hap: 1, free: true, desc: "Spans across rivers cleanly." },
  { id: 28, name: "Corner Café", cat: "civic", kind: "shop", color: "#d19c73", cost: 120, pop: 0, inc: 26, hap: 2, free: true, desc: "Steady revenue & neighborhood vibe." },
  { id: 29, name: "Bakery", cat: "civic", kind: "shop", color: "#c98c6f", cost: 110, pop: 0, inc: 24, hap: 2, free: true, desc: "Warm artisan storefront." },
  { id: 30, name: "Market Hall", cat: "civic", kind: "shop", color: "#a8836b", cost: 190, pop: 0, inc: 42, hap: 2, free: true, desc: "High-traffic indoor market." },
  { id: 31, name: "Office Block", cat: "civic", kind: "office", color: "#6d849c", cost: 240, pop: 0, inc: 55, hap: -1, free: true, desc: "Corporate revenue generator." },
  { id: 32, name: "Library", cat: "civic", kind: "office", color: "#998878", cost: 160, pop: 0, inc: 10, hap: 5, free: true, desc: "Major boost to city happiness." },
  { id: 33, name: "Streetlamp", cat: "civic", kind: "lamp", color: "#4a4e54", cost: 25, pop: 0, inc: 0, hap: 2, free: true, desc: "Glows warmly in Sunset & Night modes." },
  { id: 34, name: "Fountain", cat: "civic", kind: "fountain", color: "#88b6c7", cost: 95, pop: 0, inc: 0, hap: 4, free: true, desc: "Civic centerpiece." },
  { id: 35, name: "Solar Array", cat: "civic", kind: "solar", color: "#4e6d8a", cost: 140, pop: 0, inc: 20, hap: 1, free: true, desc: "Clean energy savings." },
  { id: 36, name: "Bookshop", cat: "civic", kind: "shop", color: "#7d8c78", cost: 130, pop: 0, inc: 22, hap: 3, free: true, desc: "Independent bookstore." },
  { id: 37, name: "Transit Stop", cat: "civic", kind: "shop", color: "#7a828c", cost: 100, pop: 0, inc: 18, hap: 2, free: true, desc: "Improves commuter flow." },
  { id: 38, name: "Gallery", cat: "civic", kind: "office", color: "#b8a898", cost: 200, pop: 0, inc: 30, hap: 5, free: true, desc: "Modern art museum." },

  // LANDSCAPE / NATURE (39–50)
  { id: 39, name: "Oak Tree", cat: "landscape", kind: "tree", color: "#5e855c", cost: 15, pop: 0, inc: 0, hap: 2, free: true, desc: "Full watercolor canopy." },
  { id: 40, name: "Pine Tree", cat: "landscape", kind: "pine", color: "#486e56", cost: 15, pop: 0, inc: 0, hap: 2, free: true, desc: "Tall northern evergreen." },
  { id: 41, name: "Cypress", cat: "landscape", kind: "pine", color: "#51735a", cost: 18, pop: 0, inc: 0, hap: 2, free: true, desc: "Slender courtyard tree." },
  { id: 42, name: "Hedge", cat: "landscape", kind: "hedge", color: "#688c60", cost: 10, pop: 0, inc: 0, hap: 1, free: true, desc: "Trimmed garden border." },
  { id: 43, name: "Park Bench", cat: "landscape", kind: "lamp", color: "#8c6d53", cost: 20, pop: 0, inc: 0, hap: 2, free: true, desc: "Quiet seating spot." },
  { id: 44, name: "Flower Bed", cat: "landscape", kind: "flowers", color: "#c98598", cost: 20, pop: 0, inc: 0, hap: 2, free: true, desc: "Soft botanical color." },
  { id: 45, name: "Willow", cat: "landscape", kind: "tree", color: "#789c78", cost: 25, pop: 0, inc: 0, hap: 3, free: true, desc: "Graceful riverside tree." },
  { id: 46, name: "Olive Tree", cat: "landscape", kind: "tree", color: "#879678", cost: 22, pop: 0, inc: 0, hap: 2, free: true, desc: "Silvery-green foliage." },
  { id: 47, name: "Rock Garden", cat: "landscape", kind: "stone", color: "#9c988f", cost: 18, pop: 0, inc: 0, hap: 2, free: true, desc: "Minimalist zen stones." },
  { id: 48, name: "Gazebo", cat: "landscape", kind: "fountain", color: "#cfc4b4", cost: 75, pop: 0, inc: 0, hap: 4, free: true, desc: "Shaded park pavilion." },
  { id: 49, name: "Bamboo", cat: "landscape", kind: "pine", color: "#749e6b", cost: 20, pop: 0, inc: 0, hap: 2, free: true, desc: "Dense green grove." },
  { id: 50, name: "Reflecting Pool", cat: "landscape", kind: "water", color: "#689cb5", cost: 45, pop: 0, inc: 0, hap: 3, free: true, desc: "Still architectural basin." },

  // PRO ARCHITECTURAL PACK (51–100)
  { id: 51, name: "Sakura Grove", cat: "pro", kind: "tree", color: "#d99ab0", cost: 40, unlock: 200, pop: 0, inc: 0, hap: 6, desc: "Spring cherry blossom canopy." },
  { id: 52, name: "Glass Tower", cat: "pro", kind: "tower", color: "#6e98b8", cost: 450, unlock: 350, pop: 0, inc: 110, hap: 0, desc: "Landmark corporate skyscraper." },
  { id: 53, name: "Sky Residence", cat: "pro", kind: "tower", color: "#8a9dad", cost: 420, unlock: 350, pop: 45, inc: 60, hap: 2, desc: "Luxury high-rise condos." },
  { id: 54, name: "Botanical Dome", cat: "pro", kind: "fountain", color: "#7fb8a4", cost: 360, unlock: 300, pop: 0, inc: 45, hap: 9, desc: "Glass greenhouse landmark." },
  { id: 55, name: "Neon Plaza", cat: "pro", kind: "shop", color: "#8f6db8", cost: 280, unlock: 250, pop: 0, inc: 75, hap: 3, desc: "Glows vividly at night." },
  { id: 56, name: "Marina Pier", cat: "pro", kind: "deck", color: "#8c7054", cost: 160, unlock: 200, pop: 0, inc: 38, hap: 4, desc: "Waterfront yacht promenade." },
  { id: 57, name: "Observatory", cat: "pro", kind: "fountain", color: "#a8b3bd", cost: 390, unlock: 320, pop: 0, inc: 50, hap: 8, desc: "Stargazing hilltop dome." },
  { id: 58, name: "Hotel Grand", cat: "pro", kind: "tower", color: "#c4a26a", cost: 500, unlock: 400, pop: 20, inc: 130, hap: 3, desc: "Five-star brass & glass tower." },
  { id: 59, name: "Tea Pavilion", cat: "pro", kind: "villa", color: "#a88362", cost: 190, unlock: 180, pop: 0, inc: 42, hap: 6, desc: "Tranquil waterfront teahouse." },
  { id: 60, name: "Jazz Lounge", cat: "pro", kind: "shop", color: "#6e5c6b", cost: 240, unlock: 220, pop: 0, inc: 68, hap: 5, desc: "Evening nightlife income." },
  ...Array.from({ length: 40 }, (_, i) => {
    const id = 61 + i;
    const themes = [
      ["Art Center", "office", "#8b9db0", 300, 70, 5],
      ["Maple Park", "tree", "#c7744c", 35, 0, 5],
      ["Gold Plaza", "plaza", "#d4b46a", 90, 20, 4],
      ["Tech Hub", "tower", "#5c7d96", 460, 120, 1],
      ["Eco Loft", "villa", "#7aa384", 220, 35, 5],
      ["Boulevard", "road", "#4c5159", 30, 8, 2],
      ["Aquarium", "fountain", "#5e9eb8", 380, 80, 7],
      ["Concert Hall", "office", "#b09a82", 410, 95, 6]
    ];
    const [baseName, kind, color, cost, inc, hap] = themes[i % themes.length];
    return {
      id,
      name: `${baseName} ${Math.floor(i / themes.length) + 1}`,
      cat: "pro",
      kind,
      color,
      cost,
      unlock: 250 + (i % 4) * 50,
      pop: kind === "villa" ? 12 : 0,
      inc,
      hap,
      desc: "Pro architectural asset."
    };
  })
];
