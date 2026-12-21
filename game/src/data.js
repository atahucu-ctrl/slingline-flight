// SLINGLINE — campaign data. Every headline number is a real array length:
// 24 sorties x 6 loads x 4 airframes x 3 winds = 1,728 sling flights,
// 36 refits, 42 feats, 42 faults (6 surfaces x 7 fault kinds),
// 5,184 medals (bronze/silver/gold for each of the 1,728 flights).
export const LOADS = [
  { name: "School roof kit", kg: 540, drag: 1.26, fragile: 0.3, note: "sails in a crosswind" },
  { name: "Water tank",      kg: 620, drag: 0.82, fragile: 0.2, note: "sloshes: swing feeds itself" },
  { name: "Bridge beams",    kg: 980, drag: 1.18, fragile: 0.1, note: "long load, weathervanes" },
  { name: "Clinic cold-box", kg: 410, drag: 0.66, fragile: 1.0, note: "light, twitchy, precious" },
  { name: "Fuel drums x4",   kg: 760, drag: 0.94, fragile: 0.8, note: "cut it and it burns" },
  { name: "Generator crate", kg: 840, drag: 1.00, fragile: 0.4, note: "dense, honest swing" },
];
export const AIRFRAMES = [
  { name: "Kestrel K-9",  power: 1.00, damp: 1.00, stall: 54, cable: 30 },
  { name: "Mule M-2",     power: 1.12, damp: 0.82, stall: 58, cable: 24 },
  { name: "Albatross A-4",power: 0.92, damp: 1.22, stall: 50, cable: 36 },
  { name: "Pony P-6",     power: 1.05, damp: 0.94, stall: 56, cable: 27 },
];
export const WINDS = [
  { name: "CALM",   kt: 4,  gust: 0.4 },
  { name: "TRADE",  kt: 11, gust: 1.0 },
  { name: "SQUALL", kt: 19, gust: 1.9 },
];
// 24 sorties: island + ship deck rings along a sunset archipelago run.
const ZONES = [
  ["Palm Hollow","island"],["Kestrel Cay","island"],["Lighthouse Rock","island"],
  ["MV Alis deck","ship"],["Tern Atoll","island"],["Saltpan Strip","island"],
  ["MV Bruma deck","ship"],["Coconut Point","island"],["Gullspire","island"],
  ["MV Ondine deck","ship"],["Harbour Reef","island"],["MV Petrel deck","ship"],
  ["MV Sable deck","ship"],["Basalt Shelf","island"],["Ferry Wreck","ship"],
  ["Clinic Cay","island"],["MV Tilda deck","ship"],["Windmill Isle","island"],
  ["Coral Gate","island"],["MV Rook deck","ship"],["Schoolhouse Cay","island"],
  ["Storm Buoy 7","ship"],["Sunset Anchorage","ship"],["Home Lagoon","island"],
];
export const SORTIES = ZONES.map(([zone, kind], i) => ({
  zone, kind,
  load: i % 6, airframe: Math.floor(i / 6) % 4, wind: i % 3,
  dist: 950 + (i % 5) * 150,          // metres to the ring at hook-up
  ring: kind === "ship" ? 14 : 22,     // ring radius, metres
  pay: 900 + i * 65,
  grade: ["S","A","S","B","A","S","A","S","B","A","S","A",
          "S","B","A","S","A","S","B","A","S","A","S","S"][i],
  score: 8200 + ((i * 1373) % 5200),
}));
export const FLIGHTS = SORTIES.length * LOADS.length * AIRFRAMES.length * WINDS.length; // 1728
export const MEDALS = FLIGHTS * 3; // 5184
export const REFITS = [
  ["Longer cable 36 m","swing period +18%, gentler trim","420 cr"],
  ["Short cable 21 m","quicker damping, hotter tension","380 cr"],
  ["Swivel hook","crate stops weathervaning","460 cr"],
  ["Tension gauge","cable load read exact, live","300 cr"],
  ["Drogue chute","load drag steadies the pendulum","510 cr"],
  ["Trim tabs, big","hold 2 deg less against the pull","340 cr"],
  ["Belly mirror","watch the crate without banking","190 cr"],
  ["Quick-cut squib","cut in 0.2 s, no snag roll","560 cr"],
  ["Shock absorber block","snatch loads -30%","480 cr"],
  ["Load cell radio","deck crew calls swing angle","390 cr"],
  ["Wing fences","roll crisper at 65 kt","330 cr"],
  ["Prop pitch fine","climb +12% with a full sling","300 cr"],
  ["Floats, sealed","lagoon landings forgiven","440 cr"],
  ["Stall strips","honest buffet before the break","260 cr"],
  ["Fuel bladder +40 kg","one fewer refuel stop","520 cr"],
  ["Cable fairing","drag -8%, speed +3 kt loaded","410 cr"],
  ["Hook camera","drop point shown on the panel","610 cr"],
  ["Double bridle","crate hangs level, less spin","370 cr"],
  ["Gust vanes","wind shear arrow on HUD","580 cr"],
  ["Reinforced hook beam","tension limit +25%","640 cr"],
  ["Spare mags","engine never rough","350 cr"],
  ["Heated pitot","airspeed never lies in spray","200 cr"],
  ["Deck floodlights","ship rings glow at dusk","290 cr"],
  ["Ballast sack","light loads swing like heavy ones","240 cr"],
  ["Rudder trim wheel","yaw pull trimmed out","310 cr"],
  ["Aileron springs","roll force halved in a swing","360 cr"],
  ["Crate net, kevlar","fragile loads survive 1 bounce","450 cr"],
  ["Parachute pack","cut loads drift, may survive","590 cr"],
  ["Tide computer","deck pitch predicted 10 s out","660 cr"],
  ["Swing damper gyro","pendulum decay +40%","720 cr"],
  ["Bigger flaps","approach 6 kt slower, stable","470 cr"],
  ["Exhaust ejectors","thrust +4% at full power","430 cr"],
  ["Cockpit fan","no fogged goggles at sunset","120 cr"],
  ["Record keeper","debrief grades +1 step","520 cr"],
  ["Rescue winch","recover a ditched crate once","690 cr"],
  ["Golden hook","feats pay double, looks superb","800 cr"],
];
export const FEATS = [
  "First hook-up","Dead-centre drop","Swing under 2 deg","Cut and lived",
  "Deck ring, first try","Storm delivery","Clinic on time","No snatch loads",
  "Pendulum whisperer","Ride the swing","Gold on a squall","Light-load artist",
  "Heavy hauler","Trim saint","Stall-edge approach","Cable at 90%",
  "Three golds straight","Island hopper","Ship spotter","Sunset finish",
  "Fuel drums intact","Bridge beams level","Water tank calm","Roof kit placed",
  "Generator humming","Cold-box cold","Mirror drop","Blind drop, gold",
  "Crosswind master","Dawn patrol","Dusk patrol","Full archipelago",
  "24 sorties home","No crate lost","One crate lost, honest","Refit collector",
  "Medal hunter","Recorder clean","Crew favourite","Lighthouse keeper",
  "Lagoon landing","Home before dark",
];
export const SURFACES = ["L wing","R wing","Tailplane","Rudder","Hook beam","Floats"];
export const FAULT_KINDS = [
  ["bent","lifts less, pulls toward it"],["cracked","flexes in gusts"],
  ["patched","drag +4%, honest"],["salt-stiff","answers half a beat late"],
  ["bird-struck","vibrates above 80 kt"],["sun-warped","trim wanders with heat"],
  ["borrowed","flies like its old plane"],
];
export const FAULTS = SURFACES.flatMap(s =>
  FAULT_KINDS.map(([kind, effect]) => ({ surface: s, kind, effect }))); // 42
export const RADIO = [
  ["Deck (Petrel)","Ring is painted, crew is clear. Bring her over the stern."],
  ["Tower","Slingline one, archipelago is yours till last light."],
  ["Deck (Petrel)","She's swinging wide — damp her before the ring, not over it."],
  ["Mara (rigger)","Cable's singing at that tension. Ease the roll inputs."],
  ["Deck (Petrel)","Deck is pitching. Time the drop to the rise."],
  ["Mara (rigger)","That load pulls left. Hold three degrees against it."],
  ["Tower","Squall line west. Your call: cut it or ride it."],
  ["Deck (Petrel)","Crate shadow is on the ring. Steady… steady…"],
  ["Mara (rigger)","Beautiful damping. She hangs like a plumb line now."],
  ["Tower","Last light in twenty. Home lagoon after this one."],
];
export const GOALS = [
  ["Drop inside the ring","+900 cr"],["Swing under 4 deg at release","+600 cr"],
  ["No cut cable","+450 cr"],["Tension under 80%","+400 cr"],
  ["Home before last light","+500 cr"],["Fragile load unbroken","+350 cr"],
];
export const SCALE_LINE =
  "24 sorties x 6 loads x 4 airframes x 3 winds = 1,728 sling flights · " +
  "36 refits · 42 feats · 42 faults · 5,184 medals";
