export const Q=25,R=7,N=7,PT={C:10,F:25,R:70,O:80,L:100},NM={C:'Common',F:'Familiar',R:'Rare',O:'Obscure',L:'Legendary'},UB=10;
export const BANK=[
["ART","Name a famous painting.","Just the painting's name is enough.",{
  C:["Mona Lisa","Starry Night|The Starry Night","The Scream","The Last Supper","The Birth of Venus"],
  F:["Guernica","The Persistence of Memory|melting clocks","American Gothic","Girl with a Pearl Earring","The Great Wave off Kanagawa","The Kiss"],
  R:["Las Meninas","The Night Watch","Liberty Leading the People","The Raft of the Medusa","The Son of Man","A Bar at the Folies-Bergere"],
  O:["The School of Athens","Nighthawks","The Fighting Temeraire","Whistler's Mother","The Two Fridas","Watson and the Shark"],
  L:["The Garden of Earthly Delights","Saturn Devouring His Son","The Ambassadors","The Arnolfini Portrait","Wanderer Above the Sea of Fog","The Swing","Ophelia"]
}],
["STYLE","Name a shoe brand.","Sneakers, boots, sandals or dress shoes.",{
  C:["Nike","Adidas","Puma","Brooks","Salomon"],
  F:["Converse","Vans","Reebok","New Balance","Altra","K-Swiss","Hummel","Diadora"],
  R:["Asics","Saucony","Hoka","Mizuno","Karhu","Merrell","Scarpa","Camper"],
  O:["Ecco","Clarks","Geox","Birkenstock","Dr Martens","Superga","Tretorn","Lowa"],
  L:["Erke","Peak","Feiyue","Veja","Onitsuka Tiger","Flower Mountain","Groundies","Satisfy"]
}],
["GAMING","Name an arcade game.","Coin-op video games or classic machines.",{
  C:["Pac-Man","Space Invaders","Pong","Asteroids","Frogger"],
  F:["Pop-A-Shot|pop a shot","Skee-Ball","Galaga","Donkey Kong","Dig Dug","Q*bert","Joust","BurgerTime"],
  R:["Plinko","Dance Dance Revolution","Time Crisis","Tempest","Defender","Marble Madness","Crazy Taxi","Out Run"],
  O:["Vindicators","Joust 2","Black Widow","Zaxxon","Spy Hunter","Crystal Castles","Paperboy","Centipede"],
  L:["Dragon's Lair","Gauntlet","Robotron 2084","Ikaruga","Darius","Battlezone","Gyruss","The House of the Dead"]
}],
["FOOD","Name a pasta shape.","Any shape counts.",{
  C:["Spaghetti","Penne","Macaroni"],
  F:["Fusilli","Farfalle","Rigatoni","Linguine","Gemelli","Paccheri"],
  R:["Orecchiette","Pappardelle","Cavatappi","Malloreddus","Garganelli","Pici","Radiatori"],
  O:["Fregola","Agnolotti","Rotelle","Tortellini","Anelli","Tagliatelle","Farfel"],
  L:["Strozzapreti","Trofie","Mafaldine","Casarecce","Busiate","Corzetti","Strangozzi","Bigoli","Cencioni","Fregola","Lorighittas","Croxetti"]
}],
["GEO","Name a country in Africa.","Any recognised country.",{
  C:["Egypt","Nigeria","South Africa","Kenya","Uganda","Zambia"],
  F:["Ghana","Morocco","Ethiopia","Tanzania","Zimbabwe","Madagascar","Mozambique"],
  R:["Botswana","Senegal","Namibia","Rwanda","Lesotho","Malawi","Benin","Gabon","Eritrea","Burundi","Liberia"],
  O:["Seychelles","Mauritius","Cape Verde","South Sudan","Sao Tome and Principe","Comoros","Djibouti","Eswatini"],
  L:["Eswatini","Djibouti","Comoros","Sao Tome and Principe","Cabo Verde|Cape Verde","Gambia|The Gambia","Sierra Leone","Togo","Niger","Mali","Mauritania","Angola","Chad","Burkina Faso","Central African Republic","Democratic Republic of the Congo|DR Congo","Republic of the Congo|Congo-Brazzaville","Equatorial Guinea","Guinea-Bissau","Guinea","South Sudan"]
}],
["SCIENCE","Name a chemical element.","Name or symbol-free; just the name.",{
  C:["Oxygen","Hydrogen","Gold","Carbon","Nitrogen"],
  F:["Helium","Sodium","Iron","Neon","Lithium","Chlorine","Calcium","Zinc","Lead","Tin","Mercury"],
  R:["Tungsten","Bismuth","Rubidium","Osmium","Gallium","Tellurium","Rhenium","Iridium","Lanthanum","Neodymium","Uranium"],
  O:["Samarium","Promethium","Terbium","Thallium","Vanadium","Ytterbium","Niobium","Hafnium","Xenon","Bromine"],
  L:["Praseodymium","Dysprosium","Thulium","Hassium","Astatine","Francium","Berkelium","Seaborgium","Copernicium","Moscovium","Oganesson"]
}],
["MUSIC","Name a musical instrument.","Any instrument.",{
  C:["Guitar","Piano","Drums","Violin"],
  F:["Flute","Trumpet","Saxophone","Cello","Piccolo","Didgeridoo","Balalaika"],
  R:["Oboe","Sitar","Harp","Bassoon","Erhu","Shamisen","Kora","Mbira","Oud"],
  O:["Bansuri","Vibraphone","Marimba","Bandura","Balafon","Clavichord","Zither","Contrabass","Sousaphone"],
  L:["Theremin","Hurdy-gurdy","Nyckelharpa","Sarangi","Qanun","Duduk","Serpent","Waterphone","Musical saw","Glass armonica|Glass harmonica","Hardanger fiddle","Alphorn"]
}],
["ANIMALS","Name a bird.","Any species.",{
  C:["Eagle","Parrot","Crow","Owl","Sparrow","Robin","Pigeon"],
  F:["Flamingo","Penguin","Toucan","Peacock","Rhea","Emu"],
  R:["Kingfisher","Hornbill","Cassowary","Secretarybird","Lyrebird","Motmot","Bowerbird","Sunbittern","Weka","Oilbird","Bearded vulture"],
  O:["Hoopoe","Crested Ibis","Takahe","Spix's Macaw","Cobra Bird","Greater Coucal","Inca Tern","Quetzal","Crown Crane"],
  L:["Shoebill","Kakapo","Hoatzin","Kagu","Potoo","Kaki|Black stilt","Resplendent quetzal","Philippine eagle","Kiwikiu|Maui parrotbill"]
}],
["MOVIES","Name a Pixar movie.","Any Pixar feature film.",{
  C:["Toy Story","Finding Nemo","Cars","Up","Monsters, Inc.","The Incredibles"],
  F:["Ratatouille","WALL-E|wall e","Coco","Inside Out","Toy Story 2","Finding Dory"],
  R:["Brave","A Bug's Life","Onward","Luca","Cars 3","Incredibles 2","Soul","Toy Story 3","Monsters University"],
  O:["Elemental","The Good Dinosaur","Lightyear","Turning Red","Toy Story 4","Cars 2","Coco","Inside Out 2"],
  L:["Elemental","Lightyear","Turning Red","The Good Dinosaur","Toy Story 4","Cars 2","Inside Out 2"]
}],
["SPORTS","Name an Olympic sport.","Summer or winter.",{
  C:["Swimming","Running|Athletics","Gymnastics","Football|Soccer","Tennis","Badminton"],
  F:["Fencing","Archery","Rowing","Judo","Table tennis","Boxing","Wrestling"],
  R:["Curling","Biathlon","Skeleton","Modern Pentathlon","Sport climbing","Skateboarding","Surfing","Speed skating"],
  O:["Canoe Slalom","Trampoline","Handball","Ski jumping","Luge","Bobsleigh","Nordic combined","Race walking"],
  L:["Canoe Slalom","Trampoline","Handball","Skijoring","Breaking","Ski jumping","Luge","Bobsleigh","Nordic combined","Ice hockey","Figure skating"]
}],
["HISTORY","Name a Roman emperor.","Any emperor of Rome.",{
  C:["Julius Caesar|Caesar","Augustus","Nero","Caligula","Claudius","Domitian"],
  F:["Marcus Aurelius","Constantine","Hadrian","Trajan","Nerva","Antoninus Pius"],
  R:["Vespasian","Diocletian","Commodus","Tiberius","Septimius Severus","Galba","Otho","Vitellius","Caracalla","Aurelian"],
  O:["Decius","Valerian","Claudius Gothicus","Probus","Macrinus","Gordian III","Hostilian","Trebonianus Gallus","Saloninus"],
  L:["Elagabalus","Gordian III","Probus","Macrinus","Decius","Valerian","Claudius Gothicus","Julian","Theodosius I"]
}],
["TECH","Name a programming language.","Any language.",{
  C:["Python","JavaScript","Java","C++","C#","PHP","TypeScript","Kotlin"],
  F:["Rust","Go","Swift","Ruby","Scala","Dart","Fortran","Pascal","Objective-C"],
  R:["Haskell","Elixir","Lua","Julia","OCaml","F#","Erlang","Clojure","Ada"],
  O:["Nim","Zig","Crystal","Racket","Bash","COBOL","PowerShell","Groovy","Perl"],
  L:["Prolog","Forth","Brainfuck","Smalltalk","Common Lisp","Scheme","Zig","Nim","COBOL","Crystal","Racket"]
}],
["NATURE","Name a type of tree.","Any tree.",{
  C:["Oak","Pine","Maple","Palm","Elm","Ash","Beech","Fir","Spruce","Eucalyptus","Acacia"],
  F:["Birch","Willow","Cedar","Baobab","Teak|Tectona grandis","Deodar|Cedrus deodara","Neem|Azadirachta indica","Peepal|Sacred fig|Ficus religiosa","Jamun|Java plum|Syzygium cumini","Shisham|Sheesham|Dalbergia sissoo","Arjun tree|Terminalia arjuna","Khejri|Prosopis cineraria","Sandalwood|Santalum album"],
  R:["Ginkgo","Sequoia","Jacaranda","Banyan","Sal tree|Sal|Saal|Shorea robusta","Kachnar|Bauhinia variegata","Kadamba|Kadam|Neolamarckia cadamba","Bael tree|Aegle marmelos","Amla tree|Indian gooseberry|Phyllanthus emblica","Indian laburnum|Golden shower tree|Cassia fistula","Kauri","Dawn redwood","Japanese larch","Cork oak","Yew","Hornbeam","Katsura tree"],
  O:["Boojum tree","Jabuticaba|Brazilian grapetree","Cannonball tree","Handkerchief tree|Dove tree","Tualang","Frankincense tree","Bristlecone pine","Tamarind","Yew berry"],
  L:["Dragon's Blood Tree","Monkey Puzzle","Wollemi Pine","Quiver Tree","Rainbow Eucalyptus","Boojum tree","Jabuticaba|Brazilian grapetree","Cannonball tree","Handkerchief tree|Dove tree","Tualang","Frankincense tree","Socotra dragon tree|Dracaena cinnabari","Bristlecone pine"]
}],
["SPACE","Name a moon in our solar system.","Any moon, not just Earth's.",{
  C:["The Moon|Moon","Titan","Europa"],
  F:["Ganymede","Io","Phobos","Triton","Mimas","Dione"],
  R:["Enceladus","Callisto","Miranda","Charon","Ariel","Umbriel","Tethys","Rhea","Proteus"],
  O:["Nix","Hydra","Kerberos","Styx","Himalia","Metis","Thebe","Adrastea","Amalthea","Janus","Epimetheus"],
  L:["Iapetus","Oberon","Nereid","Hyperion","Mab","Himalia","Nix","Dysnomia","Kerberos","Hydra","Sinope","Phoebe","Janus","Epimetheus"]
}]
].map(([c,p,h,t])=>{const ix={},keys=[];for(const k in t)t[k].forEach(e=>{const a=e.split('|');a.forEach(x=>{const n=norm(x);if(!ix[n]){ix[n]={n:a[0],t:k};keys.push(n)}})});return{c,p,h,ix,keys}});
function norm(s){return s.toLowerCase().replace(/[^a-z0-9]/g,'')}
function lev(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]}
export function resolve(pr, txt) {
  const k = norm(txt);
  if (!k) return [null];
  if (pr.ix[k]) return ['x', pr.ix[k]];

  let best = null;
  let bd = Infinity;
  for (const candidate of pr.keys) {
    const distance = lev(k, candidate);
    if (distance < bd) {
      bd = distance;
      best = pr.ix[candidate];
    }
  }

  if (!best) return [null];

  const longest = Math.max(k.length, norm(best.n).length);
  const allowedDistance = longest <= 4
    ? 1
    : longest <= 8
      ? 2
      : Math.floor(longest * 0.28);
  return bd <= allowedDistance ? ['s', best] : [null];
}
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function order(gs){const r=rng(gs%2147483647),a=BANK.map((_,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
