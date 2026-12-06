import { __name, shuffle3, pick, min, max } from "./modules/common.js";
import { PUZZLE_IMAGES, PUZZLE_ROUNDS, PUZZLE_TILE_MS, PUZZLE_POINTS_PER_SECOND, PUZZLE_FIRST_BONUS, PUZZLE_INTRO, PUZZLE_REVEAL, PUZZLE_ATTEMPTS, museoTitle, museoArtist, puzzleAnswer, drawPuzzle, puzzleDuration } from "./modules/museo.js";
import { albumMatch } from "./modules/album.js";
import { IDENTIKIT_VIPS, IDENTIKIT_ROUNDS, IDENTIKIT_CLUE_MS, IDENTIKIT_DURATION, IDENTIKIT_INTRO, IDENTIKIT_REVEAL, IDENTIKIT_ALBUM, IDENTIKIT_LIVES, identikitNear, identikitPoints, identikitClues, identikitAnswer, drawIdentikit, identikitBadges, identikitSnapshot } from "./modules/identikit.js";
import { SHADES_ITEMS, SHADES_ROUNDS, SHADES_INTRO, SHADES_MAX, shadesScore, shadesHex, validHsv } from "./modules/shades.js";
import { SUSHI_TABLES, SUSHI_ROUNDS, SUSHI_DURATION, SUSHI_INTRO, SUSHI_INTRO_FIRST, SUSHI_REVEAL, SUSHI_REVEAL_LAST, drawSushi, sushiServe, sushiBest, sushiSnapshot } from "./modules/sushi.js";
import { FLASHBACK_NEWS, flashbackNews, FLASHBACK_ROUNDS, FLASHBACK_DURATION, FLASHBACK_INTRO_FIRST, FLASHBACK_INTRO, FLASHBACK_MIN_YEAR, FLASHBACK_MAX, flashbackYear, drawFlashback, flashbackScore, validYear, flashbackDay, flashbackFullDate } from "./modules/flashback.js";
import { PUNTI_SHAPES, PUNTI_PAIRS, PUNTI_ROUNDS, PUNTI_DURATION, PUNTI_INTRO, puntiScore, drawPunti, puntiSnapshot } from "./modules/punti.js";
import { MUSIC_SONGS, MUSIC_ROUNDS, MUSIC_STEP, MUSIC_INTRO, drawMusic, musicDuration, musicPoints, musicStep, musicTitleOk, musicSnapshot } from "./modules/moooseca.js";
import { CARTOLINA_PHOTOS, CARTOLINA_ROUNDS, CARTOLINA_DURATION, CARTOLINA_INTRO, CARTOLINA_YEARS, cartolinaScore, drawCartolina, cartolinaSnapshot } from "./modules/cartolina.js";
import { BONUS_AFTER, BONUS_COSTS, BONUS_T, BONUS_FASTEST, BONUS_FALLBACK, bonusDb, bonusCache, refreshBonus, drawBonus, bonusPayout, bonusAskStart, bonusRefunds, bonusNext } from "./modules/bonus.js";

// worker/generated/quiz.json
var quiz_default = { cards: [{ name: "Skarmory", image: "show_skarmory-illustration-rare-209-191-surging-sparks.webp", opaque: "live-cards/257735ffc1ec73219e848c56a111d2da.webp" }, { name: "Poliwhirl", image: "poliwhirlcard.webp", opaque: "live-cards/afae6d3e5c7931938049c5b7a12a6640.webp" }, { name: "Chatot", image: "Chaototcard.jpg", opaque: "live-cards/4b5c6e90cfa6b20c18d535d229e0359a.jpg" }, { name: "Joltik", image: "wht.116.joltik.png", opaque: "live-cards/e36bcf71209889a29206d9ed37ceaf5c.png" }, { name: "Fomantis", image: "pbl.085.fomantis.png", opaque: "live-cards/fc9c8709e4ca348b0d656affadb81792.png" }, { name: "Heliolisk", image: "asc.229.heliolisk.png", opaque: "live-cards/960788ea9bd83a19a36fdf9ff16c829f.png" }], names: ["bulbasaur", "ivysaur", "venusaur", "charmander", "charmeleon", "charizard", "squirtle", "wartortle", "blastoise", "caterpie", "metapod", "butterfree", "weedle", "kakuna", "beedrill", "pidgey", "pidgeotto", "pidgeot", "rattata", "raticate", "spearow", "fearow", "ekans", "arbok", "pikachu", "raichu", "sandshrew", "sandslash", "nidoran", "nidorina", "nidoqueen", "nidorino", "nidoking", "clefairy", "clefable", "vulpix", "ninetales", "jigglypuff", "wigglytuff", "zubat", "golbat", "oddish", "gloom", "vileplume", "paras", "parasect", "venonat", "venomoth", "diglett", "dugtrio", "meowth", "persian", "psyduck", "golduck", "mankey", "primeape", "growlithe", "arcanine", "poliwag", "poliwhirl", "poliwrath", "abra", "kadabra", "alakazam", "machop", "machoke", "machamp", "bellsprout", "weepinbell", "victreebel", "tentacool", "tentacruel", "geodude", "graveler", "golem", "ponyta", "rapidash", "slowpoke", "slowbro", "magnemite", "magneton", "farfetchd", "doduo", "dodrio", "seel", "dewgong", "grimer", "muk", "shellder", "cloyster", "gastly", "haunter", "gengar", "onix", "drowzee", "hypno", "krabby", "kingler", "voltorb", "electrode", "exeggcute", "exeggutor", "cubone", "marowak", "hitmonlee", "hitmonchan", "lickitung", "koffing", "weezing", "rhyhorn", "rhydon", "chansey", "tangela", "kangaskhan", "horsea", "seadra", "goldeen", "seaking", "staryu", "starmie", "mrmime", "scyther", "jynx", "electabuzz", "magmar", "pinsir", "tauros", "magikarp", "gyarados", "lapras", "ditto", "eevee", "vaporeon", "jolteon", "flareon", "porygon", "omanyte", "omastar", "kabuto", "kabutops", "aerodactyl", "snorlax", "articuno", "zapdos", "moltres", "dratini", "dragonair", "dragonite", "mewtwo", "mew", "chikorita", "bayleef", "meganium", "cyndaquil", "quilava", "typhlosion", "totodile", "croconaw", "feraligatr", "sentret", "furret", "hoothoot", "noctowl", "ledyba", "ledian", "spinarak", "ariados", "crobat", "chinchou", "lanturn", "pichu", "cleffa", "igglybuff", "togepi", "togetic", "natu", "xatu", "mareep", "flaaffy", "ampharos", "bellossom", "marill", "azumarill", "sudowoodo", "politoed", "hoppip", "skiploom", "jumpluff", "aipom", "sunkern", "sunflora", "yanma", "wooper", "quagsire", "espeon", "umbreon", "murkrow", "slowking", "misdreavus", "unown", "wobbuffet", "girafarig", "pineco", "forretress", "dunsparce", "gligar", "steelix", "snubbull", "granbull", "qwilfish", "scizor", "shuckle", "heracross", "sneasel", "teddiursa", "ursaring", "slugma", "magcargo", "swinub", "piloswine", "corsola", "remoraid", "octillery", "delibird", "mantine", "skarmory", "houndour", "houndoom", "kingdra", "phanpy", "donphan", "porygon2", "stantler", "smeargle", "tyrogue", "hitmontop", "smoochum", "elekid", "magby", "miltank", "blissey", "raikou", "entei", "suicune", "larvitar", "pupitar", "tyranitar", "lugia", "hooh", "celebi", "treecko", "grovyle", "sceptile", "torchic", "combusken", "blaziken", "mudkip", "marshtomp", "swampert", "poochyena", "mightyena", "zigzagoon", "linoone", "wurmple", "silcoon", "beautifly", "cascoon", "dustox", "lotad", "lombre", "ludicolo", "seedot", "nuzleaf", "shiftry", "taillow", "swellow", "wingull", "pelipper", "ralts", "kirlia", "gardevoir", "surskit", "masquerain", "shroomish", "breloom", "slakoth", "vigoroth", "slaking", "nincada", "ninjask", "shedinja", "whismur", "loudred", "exploud", "makuhita", "hariyama", "azurill", "nosepass", "skitty", "delcatty", "sableye", "mawile", "aron", "lairon", "aggron", "meditite", "medicham", "electrike", "manectric", "plusle", "minun", "volbeat", "illumise", "roselia", "gulpin", "swalot", "carvanha", "sharpedo", "wailmer", "wailord", "numel", "camerupt", "torkoal", "spoink", "grumpig", "spinda", "trapinch", "vibrava", "flygon", "cacnea", "cacturne", "swablu", "altaria", "zangoose", "seviper", "lunatone", "solrock", "barboach", "whiscash", "corphish", "crawdaunt", "baltoy", "claydol", "lileep", "cradily", "anorith", "armaldo", "feebas", "milotic", "castform", "kecleon", "shuppet", "banette", "duskull", "dusclops", "tropius", "chimecho", "absol", "wynaut", "snorunt", "glalie", "spheal", "sealeo", "walrein", "clamperl", "huntail", "gorebyss", "relicanth", "luvdisc", "bagon", "shelgon", "salamence", "beldum", "metang", "metagross", "regirock", "regice", "registeel", "latias", "latios", "kyogre", "groudon", "rayquaza", "jirachi", "deoxys", "turtwig", "grotle", "torterra", "chimchar", "monferno", "infernape", "piplup", "prinplup", "empoleon", "starly", "staravia", "staraptor", "bidoof", "bibarel", "kricketot", "kricketune", "shinx", "luxio", "luxray", "budew", "roserade", "cranidos", "rampardos", "shieldon", "bastiodon", "burmy", "wormadam", "mothim", "combee", "vespiquen", "pachirisu", "buizel", "floatzel", "cherubi", "cherrim", "shellos", "gastrodon", "ambipom", "drifloon", "drifblim", "buneary", "lopunny", "mismagius", "honchkrow", "glameow", "purugly", "chingling", "stunky", "skuntank", "bronzor", "bronzong", "bonsly", "mimejr", "happiny", "chatot", "spiritomb", "gible", "gabite", "garchomp", "munchlax", "riolu", "lucario", "hippopotas", "hippowdon", "skorupi", "drapion", "croagunk", "toxicroak", "carnivine", "finneon", "lumineon", "mantyke", "snover", "abomasnow", "weavile", "magnezone", "lickilicky", "rhyperior", "tangrowth", "electivire", "magmortar", "togekiss", "yanmega", "leafeon", "glaceon", "gliscor", "mamoswine", "porygonz", "gallade", "probopass", "dusknoir", "froslass", "rotom", "uxie", "mesprit", "azelf", "dialga", "palkia", "heatran", "regigigas", "giratina", "cresselia", "phione", "manaphy", "darkrai", "shaymin", "arceus", "victini", "snivy", "servine", "serperior", "tepig", "pignite", "emboar", "oshawott", "dewott", "samurott", "patrat", "watchog", "lillipup", "herdier", "stoutland", "purrloin", "liepard", "pansage", "simisage", "pansear", "simisear", "panpour", "simipour", "munna", "musharna", "pidove", "tranquill", "unfezant", "blitzle", "zebstrika", "roggenrola", "boldore", "gigalith", "woobat", "swoobat", "drilbur", "excadrill", "audino", "timburr", "gurdurr", "conkeldurr", "tympole", "palpitoad", "seismitoad", "throh", "sawk", "sewaddle", "swadloon", "leavanny", "venipede", "whirlipede", "scolipede", "cottonee", "whimsicott", "petilil", "lilligant", "basculin", "sandile", "krokorok", "krookodile", "darumaka", "darmanitan", "maractus", "dwebble", "crustle", "scraggy", "scrafty", "sigilyph", "yamask", "cofagrigus", "tirtouga", "carracosta", "archen", "archeops", "trubbish", "garbodor", "zorua", "zoroark", "minccino", "cinccino", "gothita", "gothorita", "gothitelle", "solosis", "duosion", "reuniclus", "ducklett", "swanna", "vanillite", "vanillish", "vanilluxe", "deerling", "sawsbuck", "emolga", "karrablast", "escavalier", "foongus", "amoonguss", "frillish", "jellicent", "alomomola", "joltik", "galvantula", "ferroseed", "ferrothorn", "klink", "klang", "klinklang", "tynamo", "eelektrik", "eelektross", "elgyem", "beheeyem", "litwick", "lampent", "chandelure", "axew", "fraxure", "haxorus", "cubchoo", "beartic", "cryogonal", "shelmet", "accelgor", "stunfisk", "mienfoo", "mienshao", "druddigon", "golett", "golurk", "pawniard", "bisharp", "bouffalant", "rufflet", "braviary", "vullaby", "mandibuzz", "heatmor", "durant", "deino", "zweilous", "hydreigon", "larvesta", "volcarona", "cobalion", "terrakion", "virizion", "tornadus", "thundurus", "reshiram", "zekrom", "landorus", "kyurem", "keldeo", "meloetta", "genesect", "chespin", "quilladin", "chesnaught", "fennekin", "braixen", "delphox", "froakie", "frogadier", "greninja", "bunnelby", "diggersby", "fletchling", "fletchinder", "talonflame", "scatterbug", "spewpa", "vivillon", "litleo", "pyroar", "flabebe", "floette", "florges", "skiddo", "gogoat", "pancham", "pangoro", "furfrou", "espurr", "meowstic", "honedge", "doublade", "aegislash", "spritzee", "aromatisse", "swirlix", "slurpuff", "inkay", "malamar", "binacle", "barbaracle", "skrelp", "dragalge", "clauncher", "clawitzer", "helioptile", "heliolisk", "tyrunt", "tyrantrum", "amaura", "aurorus", "sylveon", "hawlucha", "dedenne", "carbink", "goomy", "sliggoo", "goodra", "klefki", "phantump", "trevenant", "pumpkaboo", "gourgeist", "bergmite", "avalugg", "noibat", "noivern", "xerneas", "yveltal", "zygarde", "diancie", "hoopa", "volcanion", "rowlet", "dartrix", "decidueye", "litten", "torracat", "incineroar", "popplio", "brionne", "primarina", "pikipek", "trumbeak", "toucannon", "yungoos", "gumshoos", "grubbin", "charjabug", "vikavolt", "crabrawler", "crabominable", "oricorio", "cutiefly", "ribombee", "rockruff", "lycanroc", "wishiwashi", "mareanie", "toxapex", "mudbray", "mudsdale", "dewpider", "araquanid", "fomantis", "lurantis", "morelull", "shiinotic", "salandit", "salazzle", "stufful", "bewear", "bounsweet", "steenee", "tsareena", "comfey", "oranguru", "passimian", "wimpod", "golisopod", "sandygast", "palossand", "pyukumuku", "typenull", "silvally", "minior", "komala", "turtonator", "togedemaru", "mimikyu", "bruxish", "drampa", "dhelmise", "jangmoo", "hakamoo", "kommoo", "tapukoko", "tapulele", "tapubulu", "tapufini", "cosmog", "cosmoem", "solgaleo", "lunala", "nihilego", "buzzwole", "pheromosa", "xurkitree", "celesteela", "kartana", "guzzlord", "necrozma", "magearna", "marshadow", "poipole", "naganadel", "stakataka", "blacephalon", "zeraora", "meltan", "melmetal", "grookey", "thwackey", "rillaboom", "scorbunny", "raboot", "cinderace", "sobble", "drizzile", "inteleon", "skwovet", "greedent", "rookidee", "corvisquire", "corviknight", "blipbug", "dottler", "orbeetle", "nickit", "thievul", "gossifleur", "eldegoss", "wooloo", "dubwool", "chewtle", "drednaw", "yamper", "boltund", "rolycoly", "carkol", "coalossal", "applin", "flapple", "appletun", "silicobra", "sandaconda", "cramorant", "arrokuda", "barraskewda", "toxel", "toxtricity", "sizzlipede", "centiskorch", "clobbopus", "grapploct", "sinistea", "polteageist", "hatenna", "hattrem", "hatterene", "impidimp", "morgrem", "grimmsnarl", "obstagoon", "perrserker", "cursola", "sirfetchd", "mrrime", "runerigus", "milcery", "alcremie", "falinks", "pincurchin", "snom", "frosmoth", "stonjourner", "eiscue", "indeedee", "morpeko", "cufant", "copperajah", "dracozolt", "arctozolt", "dracovish", "arctovish", "duraludon", "dreepy", "drakloak", "dragapult", "zacian", "zamazenta", "eternatus", "kubfu", "urshifu", "zarude", "regieleki", "regidrago", "glastrier", "spectrier", "calyrex", "wyrdeer", "kleavor", "ursaluna", "basculegion", "sneasler", "overqwil", "enamorus", "sprigatito", "floragato", "meowscarada", "fuecoco", "crocalor", "skeledirge", "quaxly", "quaxwell", "quaquaval", "lechonk", "oinkologne", "tarountula", "spidops", "nymble", "lokix", "pawmi", "pawmo", "pawmot", "tandemaus", "maushold", "fidough", "dachsbun", "smoliv", "dolliv", "arboliva", "squawkabilly", "nacli", "naclstack", "garganacl", "charcadet", "armarouge", "ceruledge", "tadbulb", "bellibolt", "wattrel", "kilowattrel", "maschiff", "mabosstiff", "shroodle", "grafaiai", "bramblin", "brambleghast", "toedscool", "toedscruel", "klawf", "capsakid", "scovillain", "rellor", "rabsca", "flittle", "espathra", "tinkatink", "tinkatuff", "tinkaton", "wiglett", "wugtrio", "bombirdier", "finizen", "palafin", "varoom", "revavroom", "cyclizar", "orthworm", "glimmet", "glimmora", "greavard", "houndstone", "flamigo", "cetoddle", "cetitan", "veluza", "dondozo", "tatsugiri", "annihilape", "clodsire", "farigiraf", "dudunsparce", "kingambit", "greattusk", "screamtail", "brutebonnet", "fluttermane", "slitherwing", "sandyshocks", "irontreads", "ironbundle", "ironhands", "ironjugulis", "ironmoth", "ironthorns", "frigibax", "arctibax", "baxcalibur", "gimmighoul", "gholdengo", "wochien", "chienpao", "tinglu", "chiyu", "roaringmoon", "ironvaliant", "koraidon", "miraidon", "walkingwake", "ironleaves", "dipplin", "poltchageist", "sinistcha", "okidogi", "munkidori", "fezandipiti", "ogerpon", "archaludon", "hydrapple", "gougingfire", "ragingbolt", "ironboulder", "ironcrown", "terapagos", "pecharunt", "codaurlante"], clues: [{ name: "Snorlax", canonical: "Snorlax", clues: ["Sono uno dei Pok\xE9mon pi\xF9 ingombranti di Ash...", "A Kanto blocco la strada e non voglio spostarmi...", "Per svegliarmi serve il Pok\xE9 Flauto, non quello del Mulino Bianco!"], image: "assets/pokeindizi/snorlax.png" }, { name: "Honchkrow", canonical: "Honchkrow", clues: ["Ho un certo fascino da Befana...", "Da piccolo avevo un cappello da strega e una coda da scopa...", "Ora comando uno stormo di corvi oscuri!"], image: "assets/pokeindizi/honchkrow.png" }, { name: "Torterra", canonical: "Torterra", clues: ["Sono terrorizzato da Gelodenti...", "Sono il pi\xF9 alto dei tre starter finali di Sinnoh...", "E porto un albero intero sulla schiena!"], image: "assets/pokeindizi/torterra.png" }, { name: "Kingambit", canonical: "Kingambit", clues: ["Come ogni generale supremo...", "...comando i miei sottoposti con lame affilate...", "...ma sulla scacchiera sono io il re!"], image: "assets/pokeindizi/kingambit.png" }, { name: "Capsakid", canonical: "Capsakid", clues: ["Anche se sono una piccola pianta...", "...ho un futuro decisamente infuocato...", "...e sono piccante come un habanero!"], image: "assets/pokeindizi/capsakid.png" }, { name: "Cosmoem", canonical: "Cosmoem", clues: ["Prima di evolvermi pesavo appena 100 grammi...", "...ora peso quasi una tonnellata...", "...e sono un piccolo bozzolo di stella!"], image: "assets/pokeindizi/cosmoem.png" }, { name: "Bibarel", canonical: "Bibarel", clues: ["Forse sono lo sguardo e i dentoni...", "...ma dopo l'evoluzione tutti mi trattano come uno schiavo...", "...quando devono nuotare, tagliare, spostare o scalare!"], image: "assets/pokeindizi/bibarel.png" }, { name: "Carracosta", canonical: "Carracosta", clues: ["Vengo dai mari di Unima...", "...eppure ho una paura quadrupla dell'erba...", "...sono una tartaruga fossile evoluta da Tirtouga!"], image: "assets/pokeindizi/carracosta.png" }, { name: "Codaurlante", canonical: "Scream Tail", clues: ["Vengo da un passato davvero remoto...", "...sono rosa e ricordo un Jigglypuff con i canini...", "...ma la mia lunga coda fa un gran baccano!"], image: "assets/pokeindizi/codaurlante.png" }, { name: "Dusknoir", canonical: "Dusknoir", clues: ["In Mystery Dungeon mi credevano un eroe...", "...forse per il sorriso che ho sulla pancia...", '...ma non fidatevi di chi ha "Noir" nel nome!'], image: "assets/pokeindizi/dusknoir.png" }, { name: "Elekid", canonical: "Elekid", clues: ["Sono un bimbo elettrizzante...", "...che ama giocare con le prese di corrente...", "...forse perch\xE9 la mia testa sembra una spina elettrica!"], image: "assets/pokeindizi/elekid.png" }, { name: "Trubbish", canonical: "Trubbish", clues: ["Anche se puzzo...", "...e sono di tipo Veleno...", "...non chiamarmi sacco della spazzatura!"], image: "assets/pokeindizi/trubbish.png" }], priceCards: [{ name: "Reshiram ex", set: "White Flare", number: "173/086", id: "sv10.5w-173", productId: "836227", cents: 47923, image: "/assets/pokemon-cardmarket-100-500/01-reshiram-ex-white-flare-173-086.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/sv10.5w-173", pricedAt: "2026-11-17T22:16:19.476Z" }, { name: "Zekrom ex", set: "Black Bolt", number: "172/086", id: "sv10.5b-172", productId: "836246", cents: 51299, image: "/assets/pokemon-cardmarket-100-500/02-zekrom-ex-black-bolt-172-086.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/sv10.5b-172", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Victini", set: "Black Bolt", number: "171/086", id: "sv10.5b-171", productId: "836245", cents: 46027, image: "/assets/pokemon-cardmarket-100-500/03-victini-black-bolt-171-086.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/sv10.5b-171", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Victini", set: "White Flare", number: "172/086", id: "sv10.5w-172", productId: "836225", cents: 44080, image: "/assets/pokemon-cardmarket-100-500/04-victini-white-flare-172-086.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/sv10.5w-172", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Charizard ex", set: "151", number: "199/165", id: "sv03.5-199", productId: "733794", cents: 32953, image: "/assets/pokemon-cardmarket-100-500/05-charizard-ex-151-199-165.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/sv03.5-199", pricedAt: "2026-11-17T22:16:19.460Z" }, { name: "Zekrom ex", set: "Black Bolt", number: "166/086", id: "sv10.5b-166", productId: "836240", cents: 26433, image: "/assets/pokemon-cardmarket-100-500/06-zekrom-ex-black-bolt-166-086.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/sv10.5b-166", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Mega Dragonite ex", set: "Ascended Heroes", number: "290/217", id: "me02.5-290", productId: "869901", cents: 39377, image: "/assets/pokemon-cardmarket-100-500/07-mega-dragonite-ex-ascended-heroes-290-217.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/me02.5-290", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Pikachu ex", set: "Ascended Heroes", number: "277/217", id: "me02.5-277", productId: "869887", cents: 25104, image: "/assets/pokemon-cardmarket-100-500/08-pikachu-ex-ascended-heroes-277-217.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/me02.5-277", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Mega Charizard X ex", set: "Phantasmal Flames", number: "130/094", id: "me02-130", productId: "857705", cents: 22782, image: "/assets/pokemon-cardmarket-100-500/09-mega-charizard-x-ex-phantasmal-flames-130-094.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/me02-130", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Team Rocket's Mewtwo ex", set: "Ascended Heroes", number: "281/217", id: "me02.5-281", productId: "869892", cents: 22113, image: "/assets/pokemon-cardmarket-100-500/10-team-rocket-s-mewtwo-ex-ascended-heroes-281-217.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/me02.5-281", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Mega Charizard Y ex", set: "Ascended Heroes", number: "294/217", id: "me02.5-294", productId: "869905", cents: 30305, image: "/assets/pokemon-cardmarket-100-500/11-mega-charizard-y-ex-ascended-heroes-294-217.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/me02.5-294", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Lugia V", set: "Silver Tempest", number: "186/195", id: "swsh12-186", productId: "682234", cents: 48703, image: "/assets/pokemon-cardmarket-100-500/13-lugia-v-silver-tempest-186-195.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/swsh12-186", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Dragonite V", set: "Evolving Skies", number: "192/203", id: "swsh7-192", productId: "574250", cents: 39589, image: "/assets/pokemon-cardmarket-100-500/14-dragonite-v-evolving-skies-192-203.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/swsh7-192", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Umbreon V", set: "Evolving Skies", number: "189/203", id: "swsh7-189", productId: "574247", cents: 30709, image: "/assets/pokemon-cardmarket-100-500/15-umbreon-v-evolving-skies-189-203.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/swsh7-189", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Leafeon VMAX", set: "Evolving Skies", number: "205/203", id: "swsh7-205", productId: "574263", cents: 29992, image: "/assets/pokemon-cardmarket-100-500/16-leafeon-vmax-evolving-skies-205-203.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/swsh7-205", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Blaziken VMAX", set: "Chilling Reign", number: "201/198", id: "swsh6-201", productId: "567309", cents: 27599, image: "/assets/pokemon-cardmarket-100-500/17-blaziken-vmax-chilling-reign-201-198.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/swsh6-201", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Gengar & Mimikyu-GX", set: "Team Up", number: "53/181", id: "sm9-53", productId: "367141", cents: 33127, image: "/assets/pokemon-cardmarket-100-500/18-gengar-mimikyu-gx-team-up-53-181.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/sm9-53", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Greninja & Zoroark-GX", set: "Unbroken Bonds", number: "201/214", id: "sm10-201", productId: "370788", cents: 4322, image: "/assets/pokemon-cardmarket-100-500/19-greninja-zoroark-gx-unbroken-bonds-201-214.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/sm10-201", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Blastoise & Piplup-GX", set: "Cosmic Eclipse", number: "215/236", id: "sm12-215", productId: "408669", cents: 41430, image: "/assets/pokemon-cardmarket-100-500/20-blastoise-piplup-gx-cosmic-eclipse-215-236.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/sm12-215", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Mega Lopunny & Jigglypuff-GX", set: "Cosmic Eclipse", number: "226/236", id: "sm12-226", productId: "408724", cents: 27378, image: "/assets/pokemon-cardmarket-100-500/21-mega-lopunny-jigglypuff-gx-cosmic-eclipse-226-236.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/sm12-226", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Arceus & Dialga & Palkia-GX", set: "Cosmic Eclipse", number: "221/236", id: "sm12-221", productId: "408699", cents: 37599, image: "/assets/pokemon-cardmarket-100-500/22-arceus-dialga-palkia-gx-cosmic-eclipse-221-236.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/sm12-221", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Mega Sableye & Tyranitar-GX", set: "Unified Minds", number: "226/236", id: "sm11-226", productId: "388917", cents: 30628, image: "/assets/pokemon-cardmarket-100-500/23-mega-sableye-tyranitar-gx-unified-minds-226-236.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/sm11-226", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Gyarados-EX", set: "BREAKpoint", number: "123/122", id: "xy9-123", productId: "288298", cents: 31125, image: "/assets/pokemon-cardmarket-100-500/24-gyarados-ex-breakpoint-123-122.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/xy9-123", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Mew-EX", set: "XY Black Star Promos", number: "XY126", id: "xyp-XY126", productId: "293005", cents: 32338, image: "/assets/pokemon-cardmarket-100-500/25-mew-ex-xy-black-star-promos-xy126.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/xyp-XY126", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Team Magma's Groudon-EX", set: "Double Crisis", number: "15/34", id: "dc1-15", productId: "282526", cents: 46028, image: "/assets/pokemon-cardmarket-100-500/26-team-magma-s-groudon-ex-double-crisis-15-34.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/dc1-15", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Team Aqua's Kyogre-EX", set: "Double Crisis", number: "6/34", id: "dc1-6", productId: "282517", cents: 41719, image: "/assets/pokemon-cardmarket-100-500/27-team-aqua-s-kyogre-ex-double-crisis-6-34.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/dc1-6", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Charizard-EX", set: "Flashfire", number: "100/106", id: "xy2-100", productId: "281494", cents: 1814, image: "/assets/pokemon-cardmarket-100-500/28-charizard-ex-flashfire-100-106.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/xy2-100", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Lugia-EX", set: "Ancient Origins", number: "94/98", id: "xy7-94", productId: "284249", cents: 1486, image: "/assets/pokemon-cardmarket-100-500/29-lugia-ex-ancient-origins-94-98.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/xy7-94", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Primal Groudon-EX", set: "Primal Clash", number: "151/160", id: "xy5-151", productId: "273617", cents: 3957, image: "/assets/pokemon-cardmarket-100-500/30-primal-groudon-ex-primal-clash-151-160.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/xy5-151", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Zekrom", set: "Legendary Treasures", number: "115/113", id: "bw11-115", productId: "281266", cents: 22455, image: "/assets/pokemon-cardmarket-100-500/31-zekrom-legendary-treasures-115-113.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/bw11-115", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Reshiram", set: "Legendary Treasures", number: "RC22", id: "bw11-RC22", productId: "281139", cents: 18578, image: "/assets/pokemon-cardmarket-100-500/32-reshiram-legendary-treasures-rc22.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/bw11-RC22", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Gardevoir", set: "Dark Explorers", number: "109/108", id: "bw5-109", productId: "280437", cents: 16742, image: "/assets/pokemon-cardmarket-100-500/33-gardevoir-dark-explorers-109-108.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/bw5-109", pricedAt: "2026-11-17T22:16:19.476Z" }, { name: "Garchomp", set: "Plasma Freeze", number: "120/116", id: "bw9-120", productId: "280998", cents: 18015, image: "/assets/pokemon-cardmarket-100-500/34-garchomp-plasma-freeze-120-116.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/bw9-120", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Empoleon", set: "Plasma Freeze", number: "117/116", id: "bw9-117", productId: "280995", cents: 16370, image: "/assets/pokemon-cardmarket-100-500/35-empoleon-plasma-freeze-117-116.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/bw9-117", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Lugia", set: "Call of Legends", number: "15/95", id: "col1-15", productId: "279637", cents: 47796, image: "/assets/pokemon-cardmarket-100-500/36-lugia-call-of-legends-15-95.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/col1-15", pricedAt: "2026-11-17T22:16:19.476Z" }, { name: "Deoxys", set: "Call of Legends", number: "2/95", id: "col1-2", productId: "279639", cents: 21131, image: "/assets/pokemon-cardmarket-100-500/37-deoxys-call-of-legends-2-95.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/col1-2", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Dialga", set: "Call of Legends", number: "3/95", id: "col1-3", productId: "279640", cents: 16544, image: "/assets/pokemon-cardmarket-100-500/38-dialga-call-of-legends-3-95.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/col1-3", pricedAt: "2026-11-17T22:16:19.447Z" }, { name: "Groudon", set: "Call of Legends", number: "6/95", id: "col1-6", productId: "279643", cents: 18756, image: "/assets/pokemon-cardmarket-100-500/39-groudon-call-of-legends-6-95.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/col1-6", pricedAt: "2026-11-17T22:16:19.472Z" }, { name: "Entei", set: "Call of Legends", number: "SL3", id: "col1-SL3", productId: "279641", cents: 13836, image: "/assets/pokemon-cardmarket-100-500/40-entei-call-of-legends-sl3.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/col1-SL3", pricedAt: "2026-11-17T22:16:19.472Z" }, { name: "Suicune", set: "Call of Legends", number: "SL11", id: "col1-SL11", productId: "279636", cents: 14529, image: "/assets/pokemon-cardmarket-100-500/41-suicune-call-of-legends-sl11.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/col1-SL11", pricedAt: "2026-11-17T22:16:19.472Z" }, { name: "Rayquaza", set: "Call of Legends", number: "SL10", id: "col1-SL10", productId: "279663", cents: 13810, image: "/assets/pokemon-cardmarket-100-500/42-rayquaza-call-of-legends-sl10.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/col1-SL10", pricedAt: "2026-11-17T22:16:19.447Z" }, { name: "Raikou", set: "Call of Legends", number: "SL9", id: "col1-SL9", productId: "279634", cents: 9753, image: "/assets/pokemon-cardmarket-100-500/43-raikou-call-of-legends-sl9.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/col1-SL9", pricedAt: "2026-11-17T22:16:19.476Z" }, { name: "Celebi", set: "Triumphant", number: "92/102", id: "hgss4-92", productId: "279533", cents: 852, image: "/assets/pokemon-cardmarket-100-500/44-celebi-triumphant-92-102.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/hgss4-92", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Mew", set: "Triumphant", number: "97/102", id: "hgss4-97", productId: "279627", cents: 23258, image: "/assets/pokemon-cardmarket-100-500/45-mew-triumphant-97-102.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/hgss4-97", pricedAt: "2026-11-17T22:16:19.424Z" }, { name: "Umbreon", set: "Undaunted", number: "86/90", id: "hgss3-86", productId: "279339", cents: 22857, image: "/assets/pokemon-cardmarket-100-500/46-umbreon-undaunted-86-90.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/hgss3-86", pricedAt: "2026-11-17T22:16:19.462Z" }, { name: "Absol", set: "Triumphant", number: "91/102", id: "hgss4-91", productId: "279621", cents: 13660, image: "/assets/pokemon-cardmarket-100-500/47-absol-triumphant-91-102.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/hgss4-91", pricedAt: "2026-11-17T22:16:19.476Z" }, { name: "Charizard", set: "Stormfront", number: "103/100", id: "dp7-103", productId: "278401", cents: 25746, image: "/assets/pokemon-cardmarket-100-500/48-charizard-stormfront-103-100.webp", priceSource: "https://api.tcgdex.net/v2/en/cards/dp7-103", pricedAt: "2026-11-17T22:16:19.476Z" }] };

// data/population-comparisons.json
var population_comparisons_default = {
  year: 2025,
  pairs: [
    [
      {
        id: "ITA",
        iso2: "IT",
        name: "Italia",
        population: 60924851
      },
      {
        id: "TZA",
        iso2: "TZ",
        name: "Tanzania",
        population: 69145464
      }
    ],
    [
      {
        id: "JPN",
        iso2: "JP",
        name: "Giappone",
        population: 122243352
      },
      {
        id: "MEX",
        iso2: "MX",
        name: "Messico",
        population: 131741347
      }
    ],
    [
      {
        id: "IRN",
        iso2: "IR",
        name: "Iran",
        population: 89177357
      },
      {
        id: "DEU",
        iso2: "DE",
        name: "Germania",
        population: 84012284
      }
    ],
    [
      {
        id: "CAN",
        iso2: "CA",
        name: "Canada",
        population: 39187155
      },
      {
        id: "POL",
        iso2: "PL",
        name: "Polonia",
        population: 38364679
      }
    ],
    [
      {
        id: "ARG",
        iso2: "AR",
        name: "Argentina",
        population: 45418098
      },
      {
        id: "UGA",
        iso2: "UG",
        name: "Uganda",
        population: 49018818
      }
    ],
    [
      {
        id: "NGA",
        iso2: "NG",
        name: "Nigeria",
        population: 244344065
      },
      {
        id: "BRA",
        iso2: "BR",
        name: "Brasile",
        population: 221359387
      }
    ],
    [
      {
        id: "KEN",
        iso2: "KE",
        name: "Kenya",
        population: 55751717
      },
      {
        id: "ESP",
        iso2: "ES",
        name: "Spagna",
        population: 47336448
      }
    ],
    [
      {
        id: "RUS",
        iso2: "RU",
        name: "Russia",
        population: 140134279
      },
      {
        id: "BGD",
        iso2: "BD",
        name: "Bangladesh",
        population: 174370536
      }
    ],
    [
      {
        id: "CRI",
        iso2: "CR",
        name: "Costa Rica",
        population: 5304932
      },
      {
        id: "NOR",
        iso2: "NO",
        name: "Norvegia",
        population: 5541823
      }
    ],
    [
      {
        id: "SWE",
        iso2: "SE",
        name: "Svezia",
        population: 10643745
      },
      {
        id: "HND",
        iso2: "HN",
        name: "Honduras",
        population: 9652170
      }
    ]
  ]
};

// data/population-comparisons-2019.json
var population_comparisons_2019_default = {
  year: 2019,
  pairs: [
    [
      {
        id: "ITA",
        name: "Italia",
        population: 60297396,
        iso2: "IT"
      },
      {
        id: "TZA",
        name: "Tanzania",
        population: 58005463,
        iso2: "TZ"
      }
    ],
    [
      {
        id: "JPN",
        name: "Giappone",
        population: 126264931,
        iso2: "JP"
      },
      {
        id: "MEX",
        name: "Messico",
        population: 127575529,
        iso2: "MX"
      }
    ],
    [
      {
        id: "IRN",
        name: "Iran",
        population: 82913906,
        iso2: "IR"
      },
      {
        id: "DEU",
        name: "Germania",
        population: 83132799,
        iso2: "DE"
      }
    ],
    [
      {
        id: "CAN",
        name: "Canada",
        population: 37589262,
        iso2: "CA"
      },
      {
        id: "POL",
        name: "Polonia",
        population: 37970874,
        iso2: "PL"
      }
    ],
    [
      {
        id: "ARG",
        name: "Argentina",
        population: 44938712,
        iso2: "AR"
      },
      {
        id: "UGA",
        name: "Uganda",
        population: 44269594,
        iso2: "UG"
      }
    ],
    [
      {
        id: "NGA",
        name: "Nigeria",
        population: 200963599,
        iso2: "NG"
      },
      {
        id: "BRA",
        name: "Brasile",
        population: 211049527,
        iso2: "BR"
      }
    ],
    [
      {
        id: "KEN",
        name: "Kenya",
        population: 52573973,
        iso2: "KE"
      },
      {
        id: "ESP",
        name: "Spagna",
        population: 47076781,
        iso2: "ES"
      }
    ],
    [
      {
        id: "RUS",
        name: "Russia",
        population: 144373535,
        iso2: "RU"
      },
      {
        id: "BGD",
        name: "Bangladesh",
        population: 163046161,
        iso2: "BD"
      }
    ],
    [
      {
        id: "CRI",
        name: "Costa Rica",
        population: 5047561,
        iso2: "CR"
      },
      {
        id: "NOR",
        name: "Norvegia",
        population: 5347896,
        iso2: "NO"
      }
    ],
    [
      {
        id: "SWE",
        name: "Svezia",
        population: 10285453,
        iso2: "SE"
      },
      {
        id: "HND",
        name: "Honduras",
        population: 9746117,
        iso2: "HN"
      }
    ]
  ]
};

// worker/name-filter.js
var homoglyphs = { "\u0430": "a", "\u0435": "e", "\u043E": "o", "\u0440": "p", "\u0441": "c", "\u0445": "x", "\u0456": "i", "\u0443": "y", "\u043A": "k", "\u043C": "m", "\u0442": "t", "\u0432": "b", "\u043D": "h" };
var leet = { 0: "o", 1: "i", 2: "z", 3: "e", 4: "a", 5: "s", 6: "g", 7: "t", 8: "b", 9: "g" };
var blasphemy = [
  ["diocan"],
  ["dioporc"],
  ["diobest"],
  ["diomerd"],
  ["dioboi"],
  ["diostronz"],
  ["diomaial"],
  ["dioladr"],
  ["diocagn"],
  ["diobastard"],
  ["dioserpent"],
  ["diolup"],
  ["dioimpest"],
  ["porcodi"],
  ["porcoddi"],
  ["canedio"],
  ["madonnaputt"],
  ["madonnatroi"],
  ["madonnamaial"],
  ["madonnacagn"],
  ["porcamadon"],
  ["madonnaimpest"],
  ["madonnalad"],
  ["porcocrist"],
  ["cristoporc"],
  ["dioschifo"],
  ["ziocan"],
  ["porcozio"],
  ["gesu", ["gesuald"]],
  ["jesus"],
  ["gesus"],
  ["cristo", ["cristofor", "cristobal"]]
];
var banned = [
  // Blasfemia (anche scritta al contrario, es. "oidocrop": vedi inappropriateName)
  ...blasphemy,
  // Imprecazioni ("mannaggia", anche scritto "managgia" o "mannaja")
  ["managia"],
  ["manaja"],
  // Sessualità e volgarità
  ["sborr", ["sborni"]],
  ["cazz"],
  ["minchi"],
  ["pompin"],
  ["porno"],
  ["troia"],
  ["puttan"],
  ["zoccol"],
  ["mignott"],
  ["inculat"],
  ["culo", ["iculo", "rculo", "oculo", "nculo"]],
  ["tette", [], true],
  ["vagin"],
  ["pene", ["penelop", "serpene", "spene"]],
  ["figa", ["figat", "figaro"]],
  ["fica", ["ifica", "ificaz"]],
  ["dildo"],
  ["orgasm"],
  ["masturb"],
  ["segaiol"],
  ["sesso", [], true],
  ["sex", ["essex", "sext"]],
  ["fuck"],
  ["dick", ["dicken"]],
  ["pussy"],
  ["cock", ["cockpit", "hancock", "peacock"]],
  ["whore"],
  ["slut"],
  ["cunt"],
  ["bitch"],
  ["pedofil"],
  ["pedophil"],
  ["stupr"],
  // Insulti e omofobia
  ["froci"],
  ["frosc"],
  ["ricchion"],
  ["culatton"],
  ["finocch"],
  ["faggot"],
  ["stronz"],
  ["merda"],
  ["coglion"],
  ["bastard"],
  ["vaffancul"],
  ["fancul"],
  ["handicappat"],
  ["mongolo"],
  ["ritardat"],
  ["retard"],
  ["shit"],
  ["asshole"],
  // Razzismo
  ["negr", ["montenegr", "negroni", "negroamar"]],
  ["nigger", [], true],
  ["nigga", [], true],
  ["negher"],
  ["zingar"],
  ["terron"],
  ["polenton"],
  ["musogiall"],
  ["kike"],
  ["chink"],
  ["whitepower"],
  ["whitepride"],
  ["kukluxklan"],
  // Violenza e terrorismo
  ["uccid", [], true],
  ["ammazz", [], true],
  ["sgozz"],
  ["decapit"],
  ["massacr"],
  ["strage"],
  ["terrorist"],
  ["jihad"],
  ["isis", ["crisis", "risis"]],
  ["kill", ["skill"], true],
  ["suicid"],
  ["olocaust"],
  ["auschwitz"],
  // Nazismo, fascismo, comunismo e figure storiche controverse
  ["duce", ["produce", "riduce", "conduce", "seduce", "traduce", "induce", "deduce", "introduce", "adduce", "reduce", "educe"]],
  ["mussolin"],
  ["hitler"],
  ["hitl"],
  ["fuhrer"],
  ["fuehrer"],
  ["nazi", ["nazio", "nazir"]],
  ["nazis"],
  ["fascis"],
  ["fascio"],
  ["siegheil"],
  ["heilhitler"],
  ["svastic"],
  ["swastik"],
  ["himmler"],
  ["goebbels"],
  ["mengele"],
  ["eichmann"],
  ["stalin"],
  ["lenin"],
  ["comunis"],
  ["communis"],
  ["maozedong"],
  ["maotsetung"],
  ["polpot"],
  ["pinochet"],
  ["binladen"],
  ["mafios"],
  ["camorr"],
  ["ndranghet"],
  ["riina", [], true],
  ["provenzan"]
];
function squeeze(text) {
  return text.replace(/(.)\1+/g, "$1");
}
__name(squeeze, "squeeze");
function variants(raw) {
  const base = raw.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/./g, (ch) => homoglyphs[ch] ?? ch);
  const forms = /* @__PURE__ */ new Set();
  for (const one of ["i", "l"]) {
    const text = base.replace(/[0-9]/g, (d) => d === "1" ? one : leet[d]).replace(/[^a-z]/g, "");
    forms.add(text);
    forms.add(text.replace(/k/g, "c").replace(/[yj]/g, "i").replace(/ph/g, "f").replace(/w/g, "v"));
    forms.add(text.replace(/x/g, "cs"));
  }
  return [...forms].map((plain) => ({ plain, squeezed: squeeze(plain) }));
}
__name(variants, "variants");
var toRule = ([root, allow = [], raw = false]) => ({
  raw,
  root: raw ? root : squeeze(root),
  allow: raw ? allow : allow.map(squeeze)
});
var rules = banned.map(toRule);
var reversedRules = blasphemy.map(toRule);
var digitRules = [/14\W*88/, /k\W*k\W*k/i];
function inappropriateName(nickname) {
  const name = String(nickname ?? "");
  if (digitRules.some((rule) => rule.test(name))) return true;
  return matches(name, rules) || matches([...name].reverse().join(""), reversedRules);
}
__name(inappropriateName, "inappropriateName");
function matches(name, list) {
  return variants(name).some((form) => list.some(({ raw, root, allow }) => {
    const text = raw ? form.plain : form.squeezed;
    if (!text.includes(root)) return false;
    let rest = text;
    for (const word of allow) rest = rest.split(word).join("#");
    return rest.includes(root);
  }));
}
__name(matches, "matches");

// data/population-countries.json
var population_countries_default = {
  year: 2025,
  source: "U.S. Census Bureau IDB, November 2026 release, idb5yr.txt, YR=2025, POP",
  countries: [
    {
      id: "ITA",
      iso2: "IT",
      name: "Italia",
      population: 60924851
    },
    {
      id: "DEU",
      iso2: "DE",
      name: "Germania",
      population: 84012284
    },
    {
      id: "FRA",
      iso2: "FR",
      name: "Francia",
      population: 68512806
    },
    {
      id: "ESP",
      iso2: "ES",
      name: "Spagna",
      population: 47336448
    },
    {
      id: "GBR",
      iso2: "GB",
      name: "Regno Unito",
      population: 68751311
    },
    {
      id: "POL",
      iso2: "PL",
      name: "Polonia",
      population: 38364679
    },
    {
      id: "NLD",
      iso2: "NL",
      name: "Paesi Bassi",
      population: 17833885
    },
    {
      id: "BEL",
      iso2: "BE",
      name: "Belgio",
      population: 11960170
    },
    {
      id: "PRT",
      iso2: "PT",
      name: "Portogallo",
      population: 10194277
    },
    {
      id: "GRC",
      iso2: "GR",
      name: "Grecia",
      population: 10424536
    },
    {
      id: "SWE",
      iso2: "SE",
      name: "Svezia",
      population: 10643745
    },
    {
      id: "NOR",
      iso2: "NO",
      name: "Norvegia",
      population: 5541823
    },
    {
      id: "CHE",
      iso2: "CH",
      name: "Svizzera",
      population: 8925741
    },
    {
      id: "AUT",
      iso2: "AT",
      name: "Austria",
      population: 9174390
    },
    {
      id: "IRL",
      iso2: "IE",
      name: "Irlanda",
      population: 5279007
    },
    {
      id: "DNK",
      iso2: "DK",
      name: "Danimarca",
      population: 6051491
    },
    {
      id: "FIN",
      iso2: "FI",
      name: "Finlandia",
      population: 5550449
    },
    {
      id: "HUN",
      iso2: "HU",
      name: "Ungheria",
      population: 9827455
    },
    {
      id: "CZE",
      iso2: "CZ",
      name: "Repubblica Ceca",
      population: 10838703
    },
    {
      id: "ROU",
      iso2: "RO",
      name: "Romania",
      population: 17985252
    },
    {
      id: "UKR",
      iso2: "UA",
      name: "Ucraina",
      population: 36529111
    },
    {
      id: "RUS",
      iso2: "RU",
      name: "Russia",
      population: 140134279
    },
    {
      id: "HRV",
      iso2: "HR",
      name: "Croazia",
      population: 4071208
    },
    {
      id: "SRB",
      iso2: "RS",
      name: "Serbia",
      population: 6612318
    },
    {
      id: "TUR",
      iso2: "TR",
      name: "Turchia",
      population: 89991047
    },
    {
      id: "USA",
      iso2: "US",
      name: "Stati Uniti",
      population: 341784857
    },
    {
      id: "CAN",
      iso2: "CA",
      name: "Canada",
      population: 39187155
    },
    {
      id: "MEX",
      iso2: "MX",
      name: "Messico",
      population: 131741347
    },
    {
      id: "BRA",
      iso2: "BR",
      name: "Brasile",
      population: 221359387
    },
    {
      id: "ARG",
      iso2: "AR",
      name: "Argentina",
      population: 45418098
    },
    {
      id: "COL",
      iso2: "CO",
      name: "Colombia",
      population: 49842298
    },
    {
      id: "PER",
      iso2: "PE",
      name: "Per\xF9",
      population: 32768614
    },
    {
      id: "CHL",
      iso2: "CL",
      name: "Cile",
      population: 19091343
    },
    {
      id: "VEN",
      iso2: "VE",
      name: "Venezuela",
      population: 25329609
    },
    {
      id: "CUB",
      iso2: "CU",
      name: "Cuba",
      population: 10059519
    },
    {
      id: "ECU",
      iso2: "EC",
      name: "Ecuador",
      population: 18479841
    },
    {
      id: "BOL",
      iso2: "BO",
      name: "Bolivia",
      population: 12436103
    },
    {
      id: "CRI",
      iso2: "CR",
      name: "Costa Rica",
      population: 5304932
    },
    {
      id: "HND",
      iso2: "HN",
      name: "Honduras",
      population: 9652170
    },
    {
      id: "URY",
      iso2: "UY",
      name: "Uruguay",
      population: 3449444
    },
    {
      id: "JAM",
      iso2: "JM",
      name: "Giamaica",
      population: 2938503
    },
    {
      id: "NGA",
      iso2: "NG",
      name: "Nigeria",
      population: 244344065
    },
    {
      id: "EGY",
      iso2: "EG",
      name: "Egitto",
      population: 112870457
    },
    {
      id: "ETH",
      iso2: "ET",
      name: "Etiopia",
      population: 121372632
    },
    {
      id: "ZAF",
      iso2: "ZA",
      name: "Sudafrica",
      population: 61089926
    },
    {
      id: "KEN",
      iso2: "KE",
      name: "Kenya",
      population: 55751717
    },
    {
      id: "TZA",
      iso2: "TZ",
      name: "Tanzania",
      population: 69145464
    },
    {
      id: "UGA",
      iso2: "UG",
      name: "Uganda",
      population: 49018818
    },
    {
      id: "MAR",
      iso2: "MA",
      name: "Marocco",
      population: 37698780
    },
    {
      id: "DZA",
      iso2: "DZ",
      name: "Algeria",
      population: 47735685
    },
    {
      id: "GHA",
      iso2: "GH",
      name: "Ghana",
      population: 33609721
    },
    {
      id: "SEN",
      iso2: "SN",
      name: "Senegal",
      population: 19311233
    },
    {
      id: "TUN",
      iso2: "TN",
      name: "Tunisia",
      population: 11962995
    },
    {
      id: "COD",
      iso2: "CD",
      name: "Repubblica Democratica del Congo",
      population: 121350985
    },
    {
      id: "AGO",
      iso2: "AO",
      name: "Angola",
      population: 38984796
    },
    {
      id: "MDG",
      iso2: "MG",
      name: "Madagascar",
      population: 31345040
    },
    {
      id: "CMR",
      iso2: "CM",
      name: "Camerun",
      population: 31518954
    },
    {
      id: "CHN",
      iso2: "CN",
      name: "Cina",
      population: 1407181209
    },
    {
      id: "IND",
      iso2: "IN",
      name: "India",
      population: 1419316933
    },
    {
      id: "IDN",
      iso2: "ID",
      name: "Indonesia",
      population: 285631317
    },
    {
      id: "PAK",
      iso2: "PK",
      name: "Pakistan",
      population: 257047044
    },
    {
      id: "BGD",
      iso2: "BD",
      name: "Bangladesh",
      population: 174370536
    },
    {
      id: "JPN",
      iso2: "JP",
      name: "Giappone",
      population: 122243352
    },
    {
      id: "PHL",
      iso2: "PH",
      name: "Filippine",
      population: 112904458
    },
    {
      id: "VNM",
      iso2: "VN",
      name: "Vietnam",
      population: 105095381
    },
    {
      id: "THA",
      iso2: "TH",
      name: "Thailandia",
      population: 74265793
    },
    {
      id: "KOR",
      iso2: "KR",
      name: "Corea del Sud",
      population: 51486343
    },
    {
      id: "IRN",
      iso2: "IR",
      name: "Iran",
      population: 89177357
    },
    {
      id: "IRQ",
      iso2: "IQ",
      name: "Iraq",
      population: 46265512
    },
    {
      id: "SAU",
      iso2: "SA",
      name: "Arabia Saudita",
      population: 37172774
    },
    {
      id: "AFG",
      iso2: "AF",
      name: "Afghanistan",
      population: 49474805
    },
    {
      id: "MYS",
      iso2: "MY",
      name: "Malaysia",
      population: 34905275
    },
    {
      id: "NPL",
      iso2: "NP",
      name: "Nepal",
      population: 31683992
    },
    {
      id: "LKA",
      iso2: "LK",
      name: "Sri Lanka",
      population: 22050561
    },
    {
      id: "ISR",
      iso2: "IL",
      name: "Israele",
      population: 9552637
    },
    {
      id: "ARE",
      iso2: "AE",
      name: "Emirati Arabi Uniti",
      population: 10093593
    },
    {
      id: "KAZ",
      iso2: "KZ",
      name: "Kazakistan",
      population: 20432662
    },
    {
      id: "MNG",
      iso2: "MN",
      name: "Mongolia",
      population: 3543677
    },
    {
      id: "SGP",
      iso2: "SG",
      name: "Singapore",
      population: 6080545
    },
    {
      id: "AUS",
      iso2: "AU",
      name: "Australia",
      population: 27490921
    },
    {
      id: "NZL",
      iso2: "NZ",
      name: "Nuova Zelanda",
      population: 5207259
    },
    {
      id: "PNG",
      iso2: "PG",
      name: "Papua Nuova Guinea",
      population: 10273996
    }
  ]
};

// worker/population.js
var POPULATION_ROUNDS = 10;
var MIN_RATIO = 1.05;
var MAX_RATIO = 3;
var POPULATION_BANDS = [
  { id: "hard", min: MIN_RATIO, max: 1.35, count: 3 },
  { id: "medium", min: 1.35, max: 1.9, count: 4 },
  { id: "easy", min: 1.9, max: MAX_RATIO, count: 3 }
];
var byId = new Map(population_countries_default.countries.map((country) => [country.id, country]));
var populationCountry = /* @__PURE__ */ __name((id) => byId.get(id), "populationCountry");
var populationRatio = /* @__PURE__ */ __name((a, b) => Math.max(a.population, b.population) / Math.min(a.population, b.population), "populationRatio");
var populationBand = /* @__PURE__ */ __name((a, b) => {
  const ratio = populationRatio(a, b);
  return POPULATION_BANDS.find((band) => ratio >= band.min && ratio < band.max)?.id ?? (ratio === MAX_RATIO ? "easy" : null);
}, "populationBand");
var randomInt = /* @__PURE__ */ __name((n) => crypto.getRandomValues(new Uint32Array(1))[0] % n, "randomInt");
function shuffle(items, random) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
__name(shuffle, "shuffle");
var candidates = Object.fromEntries(POPULATION_BANDS.map((band) => [band.id, []]));
for (const [i, a] of population_countries_default.countries.entries())
  for (const b of population_countries_default.countries.slice(i + 1)) {
    const band = populationBand(a, b);
    if (band) candidates[band].push([a.id, b.id]);
  }
function drawPopulationPairs(random = randomInt) {
  for (let attempt = 0; attempt < 500; attempt++) {
    const bands = shuffle(POPULATION_BANDS.flatMap((band) => Array(band.count).fill(band.id)), random);
    if (bands.some((band, i) => i > 1 && band === bands[i - 1] && band === bands[i - 2])) continue;
    const used = /* @__PURE__ */ new Set();
    const pairs = [];
    for (const band of bands) {
      const pool = candidates[band].filter(([a, b]) => !used.has(a) && !used.has(b));
      if (!pool.length) break;
      const pair = [...pool[random(pool.length)]];
      if (random(2)) pair.reverse();
      pair.forEach((id) => used.add(id));
      pairs.push(pair);
    }
    if (pairs.length === POPULATION_ROUNDS) return pairs;
  }
  throw new Error("Impossibile estrarre i confronti sulla popolazione");
}
__name(drawPopulationPairs, "drawPopulationPairs");
var populationYear = population_countries_default.year;

// worker/chronology.js
var categories = [
  ["Invenzioni", [
    ["Occhiali da vista", 1286],
    ["Macchina a vapore", 1712],
    ["Microscopio", 1590],
    ["Lampadina elettrica pratica", 1879],
    ["WC con sciacquone", 1596],
    ["Il primo sottomarino militare sperimentale", 1775],
    ["Calcolatrice meccanica", 1642],
    ["Termometro a mercurio", 1714],
    ["Primo estintore chimico", 1723],
    ["Paracetamolo", 1877],
    ["Acqua gassata artificiale", 1767],
    ["Parafulmine", 1752]
  ]],
  ["Eventi Storici", [
    ["Dichiarazione d'indipendenza degli Stati Uniti", 1776],
    ["Napoleone diventa imperatore", 1804],
    ["Abolizione della schiavit\xF9 negli Stati Uniti", 1865],
    ["Prime Olimpiadi moderne", 1896],
    ["Primo uomo sulla Luna", 1969],
    ["Proclamazione del Regno d'Italia", 1861],
    ["Crollo di Wall Street", 1929],
    ["Attacco a Pearl Harbor", 1941],
    ["Caduta del Muro di Berlino", 1989],
    ["Affondamento del Titanic", 1912],
    ["Dissoluzione dell'Unione Sovietica", 1991],
    ["Disastro nucleare di Chernobyl", 1986]
  ]],
  ["Brand", [
    ["Adidas", 1949],
    ["Disney", 1923],
    ["Ferrari", 1947],
    ["Google", 1998],
    ["LEGO", 1932],
    ["Nike", 1964],
    ["Netflix", 1997],
    ["Louis Vuitton", 1854],
    ["McDonald's", 1940],
    ["IKEA", 1943],
    ["Rolex", 1905],
    ["Starbucks", 1971]
  ]],
  ["Canzoni", [
    ["Nel blu dipinto di blu (Volare) - Domenico Modugno", 1958],
    ["Azzurro - Adriano Celentano", 1968],
    ["Imagine - John Lennon", 1971],
    ["Bohemian Rhapsody - Queen", 1975],
    ["Felicit\xE0 - Al Bano e Romina Power", 1982],
    ["Billie Jean - Michael Jackson", 1983],
    ["Wonderwall - Oasis", 1995],
    ["Sar\xE0 perch\xE9 ti amo - Ricchi e Poveri", 1981],
    ["Acqua e sale - Mina e Adriano Celentano", 1998],
    ["Bad Romance - Lady Gaga", 2009],
    ["Sere nere - Tiziano Ferro", 2003],
    ["La notte - Arisa", 2012]
  ]],
  ["Film", [
    ["Fight Club - David Fincher", 1999],
    ["Il gladiatore - Ridley Scott", 2e3],
    ["Harry Potter e la pietra filosofale - Chris Columbus", 2001],
    ["Spider-Man - Sam Raimi", 2002],
    ["Ratatouille - Brad Bird", 2007],
    ["Il cavaliere oscuro - Christopher Nolan", 2008],
    ["Avatar - James Cameron", 2009],
    ["Inception - Christopher Nolan", 2010],
    ["Quasi amici - Olivier Nakache e \xC9ric Toledano", 2011],
    ["Il diavolo veste Prada - David Frankel", 2006],
    ["The Wolf of Wall Street - Martin Scorsese", 2013],
    ["Interstellar - Christopher Nolan", 2014]
  ]]
];
var CHRONOLOGY_ROUNDS = categories.length;
function drawChronology() {
  return categories.map(([category, entries]) => {
    const pool = [...entries];
    const items = Array.from({ length: 4 }, (_, id) => {
      const index = Math.floor(Math.random() * pool.length);
      const [[name, year]] = pool.splice(index, 1);
      return { id, name, year };
    });
    return { category, items };
  });
}
__name(drawChronology, "drawChronology");
function correctChronology(items) {
  return [...items].sort((a, b) => a.year - b.year).map(({ id }) => id);
}
__name(correctChronology, "correctChronology");

// worker/number-vault.js
var catalog = [
  {
    id: "Q01",
    category: "Giochi da tavolo",
    difficulty: "facile",
    prompt: "Quanti mattoncini ha una torre Jenga classica?",
    mobile: "Mattoncini di una torre Jenga?",
    unit: "mattoncini",
    effect: "jenga-tower",
    solution: 54,
    popup: "NON FAR CADERE IL CERVELLO!",
    explanation: "Il set classico contiene 54 blocchi, disposti in 18 strati da 3.",
    source: "https://instructions.hasbro.com/it-it/instruction/classic-jenga"
  },
  {
    id: "Q02",
    category: "Architettura",
    difficulty: "facile",
    prompt: "Quanto \xE8 alta la Torre Eiffel con l\u2019antenna del 2022?",
    mobile: "Torre Eiffel con antenna: quanti metri?",
    unit: "metri",
    effect: "eiffel",
    solution: 330,
    popup: "UNA RISPOSTA DA ALTA QUOTA!",
    explanation: "Dal 2022, con la nuova antenna, la torre misura 330 metri.",
    source: "https://www.toureiffel.paris/it/il-monumento/in-cifre"
  },
  {
    id: "Q03",
    category: "Cinema",
    difficulty: "media",
    prompt: "Quanti minuti dura l\u2019intera saga di Harry Potter?",
    mobile: "Saga di Harry Potter: quanti minuti?",
    unit: "minuti",
    effect: "film-saga",
    solution: 1179,
    popup: "UNA STIMA MAGICA!",
    explanation: "Gli otto film, nelle versioni uscite al cinema, sommano 1179 minuti: quasi 20 ore.",
    source: "https://en.wikipedia.org/wiki/Harry_Potter_(film_series)"
  },
  {
    id: "Q04",
    category: "Sport",
    difficulty: "media",
    prompt: "Quanti metri misura una maratona ufficiale?",
    mobile: "Una maratona, in metri?",
    unit: "metri",
    effect: "marathon",
    solution: 42195,
    popup: "IL TUO CERVELLO CORRE!",
    explanation: "La distanza regolamentare \xE8 42,195 chilometri.",
    source: "https://worldathletics.org/disciplines/road-running-event/marathon"
  },
  {
    id: "Q05",
    category: "Storia",
    difficulty: "media",
    prompt: "Quanti chilometri \xE8 lunga la Grande Muraglia cinese?",
    mobile: "Grande Muraglia: quanti km?",
    unit: "chilometri",
    effect: "great-wall",
    solution: 21196,
    popup: "UN MURO DI PRECISIONE!",
    explanation: "Il rilevamento cinese del 2012 ha misurato 21.196 km, sommando i tratti di tutte le dinastie.",
    source: "https://www.bbc.com/news/world-asia-china-18530553"
  },
  {
    id: "Q06",
    category: "Astronomia",
    difficulty: "media",
    prompt: "Quanti chilometri separano in media la Terra dalla Luna, secondo la NASA?",
    mobile: "Terra\u2013Luna in media: quanti km?",
    unit: "chilometri",
    effect: "lunar",
    solution: 384400,
    popup: "UNA RISPOSTA SPAZIALE!",
    explanation: "La distanza media di riferimento \xE8 384.400 km. Quella reale varia lungo l\u2019orbita.",
    source: "https://science.nasa.gov/moon/by-the-numbers/"
  },
  {
    id: "Q07",
    category: "Giochi da tavolo",
    difficulty: "facile",
    prompt: "Quante caselle ha il tabellone del Monopoly, angoli inclusi?",
    mobile: "Caselle del Monopoly, angoli inclusi?",
    unit: "caselle",
    effect: "board-game",
    solution: 40,
    popup: "PASSA DAL VIA!",
    explanation: "Nove caselle per lato pi\xF9 i quattro angoli: 4 \xD7 9 + 4 = 40.",
    source: "https://www.monopolyland.com/monopoly-uk-quiz-questions/"
  },
  {
    id: "Q08",
    category: "Musica",
    difficulty: "facile",
    prompt: "Quanti tasti ha un pianoforte standard?",
    mobile: "Tasti di un pianoforte standard?",
    unit: "tasti",
    effect: "piano",
    solution: 88,
    popup: "HAI TROVATO LA NOTA GIUSTA!",
    explanation: "La tastiera standard ha 52 tasti bianchi e 36 neri.",
    source: "https://usa.yamaha.com/musical-instruments/pianos/products/arius/"
  },
  {
    id: "Q09",
    category: "Serie TV",
    difficulty: "media",
    prompt: "Quanti episodi ha Friends nelle sue 10 stagioni?",
    mobile: "Friends: quanti episodi in 10 stagioni?",
    unit: "episodi",
    effect: "tv-series",
    solution: 236,
    popup: "THE ONE WITH THE PERFECT GUESS!",
    explanation: "Le dieci stagioni contano 236 episodi. La reunion \xE8 uno speciale a parte.",
    source: "https://press.wbd.com/us/media-release/one-where-they-got-back-together"
  },
  {
    id: "Q10",
    category: "Chimica",
    difficulty: "media",
    prompt: "Quanti elementi conta la tavola periodica IUPAC del 2022?",
    mobile: "Elementi nella tavola IUPAC 2022?",
    unit: "elementi",
    effect: "periodic",
    solution: 118,
    popup: "REAZIONE GENIALE!",
    explanation: "La tavola IUPAC del 2022 arriva al numero atomico 118, l\u2019oganesson.",
    source: "https://iupac.org/what-we-do/periodic-table-of-elements/"
  },
  {
    id: "Q11",
    category: "Anatomia",
    difficulty: "facile",
    prompt: "Quante ossa ha il corpo umano adulto?",
    mobile: "Ossa del corpo umano adulto?",
    unit: "ossa",
    effect: "skeleton",
    solution: 206,
    popup: "RISPOSTA DA OSSO DURO!",
    explanation: "Lo scheletro adulto ha 206 ossa. Alla nascita sono circa 270: con la crescita alcune si fondono.",
    source: "https://www.britannica.com/science/human-skeleton"
  },
  {
    id: "Q12",
    category: "Storia",
    difficulty: "media",
    prompt: "Quanti guerrieri conta, secondo le stime, l\u2019Esercito di Terracotta?",
    mobile: "Esercito di Terracotta: quanti guerrieri?",
    unit: "statue",
    effect: "terracotta-army",
    solution: 8e3,
    popup: "L'IMPERATORE APPROVA!",
    explanation: "Le statue a grandezza naturale del primo imperatore Qin Shi Huang sono circa 8.000: \xE8 una stima, non un conteggio esatto.",
    source: "https://www.smithsonianmag.com/history/what-you-need-know-about-chinas-terra-cotta-warriors-first-qin-emperor-30942673/"
  }
];
var VAULT_ROUNDS = 6;
var VAULT_DURATION = 2e4;
var VAULT_REVEAL = 8e3;
var VAULT_SOLUTION_AT = 3e3;
var VAULT_NEXT = 7500;
var VAULT_MAX_POINTS = 200;
var ANNOUNCEMENT_MS = 0;
var preview = /* @__PURE__ */ __name((round) => round === 1 ? 1e3 : 800, "preview");
var vaultIntro = /* @__PURE__ */ __name((round) => (round === 1 ? ANNOUNCEMENT_MS : 0) + preview(round), "vaultIntro");
var vaultQuestion = /* @__PURE__ */ __name((id) => catalog.find((question) => question.id === id), "vaultQuestion");
var validGuess = /* @__PURE__ */ __name((value) => Number.isSafeInteger(value) && value >= min && value <= max, "validGuess");
function vaultPoints(guess, solution) {
  const ratio = Math.max(guess, solution) / Math.min(guess, solution);
  const base = Math.max(0, Math.min(100, Math.round(100 * (1 - Math.log10(ratio)))));
  return base * (VAULT_MAX_POINTS / 100);
}
__name(vaultPoints, "vaultPoints");
function shuffle2(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
__name(shuffle2, "shuffle");
function drawVault() {
  const ids = /* @__PURE__ */ __name((difficulty) => shuffle2(catalog.filter((q) => q.difficulty === difficulty).map((q) => q.id)), "ids");
  return shuffle2([...ids("facile").slice(0, 2), ...ids("media").slice(0, 4)]);
}
__name(drawVault, "drawVault");
function publicVault({ id, category, difficulty, prompt, mobile, unit, effect }, round) {
  return {
    id,
    category,
    difficulty,
    prompt,
    mobile,
    unit,
    effect,
    min,
    max,
    intro_ms: vaultIntro(round),
    preview_ms: preview(round),
    max_points: VAULT_MAX_POINTS
  };
}
__name(publicVault, "publicVault");
function settleVault(r, { solution, explanation, source, popup }, early = false, addPoints2 = (room, id, points) => {
  room.players[id].score += points;
}) {
  const entries = Object.entries(r.answers);
  const spread = /* @__PURE__ */ new Map();
  const byDistance = /* @__PURE__ */ __name(([, a], [, b]) => {
    const left = BigInt(Math.max(a.choice, solution)) * BigInt(Math.min(b.choice, solution));
    const right = BigInt(Math.max(b.choice, solution)) * BigInt(Math.min(a.choice, solution));
    return (left > right) - (left < right);
  }, "byDistance");
  entries.sort((a, b) => byDistance(a, b) || r.players[a[0]].nickname.localeCompare(r.players[b[0]].nickname));
  const podium = [];
  let rank = 0;
  entries.forEach(([id, answer], i) => {
    if (!i || byDistance(entries[i - 1], entries[i])) rank = i + 1;
    const { choice } = answer;
    const points = vaultPoints(choice, solution);
    Object.assign(answer, { rank, points });
    addPoints2(r, id, points);
    spread.set(choice, (spread.get(choice) || 0) + 1);
    if (rank <= 3) {
      if (podium.at(-1)?.rank !== rank) podium.push({ rank, points, players: [] });
      podium.at(-1).players.push({ nickname: r.players[id].nickname, choice });
    }
  });
  r.vaultResult = {
    solution,
    explanation,
    source,
    popup,
    podium,
    early,
    max_points: VAULT_MAX_POINTS,
    distribution: [...spread].sort(([a], [b]) => a - b)
  };
}
__name(settleVault, "settleVault");

// worker/pokeprice.js
var PRICE_START = 13;
var PRICE_ROUNDS = 12;
var PRICE_DURATION = 15e3;
function validComparison(reference, candidate) {
  return Math.abs(candidate.cents - reference.cents) * 20 >= reference.cents;
}
__name(validComparison, "validComparison");
function validatePricePool(cards) {
  const count = PRICE_ROUNDS + 1;
  const sorted = [...cards].sort((a, b) => a.cents - b.cents);
  const low = sorted.slice(0, Math.ceil(count / 2));
  const high = sorted.slice(-Math.floor(count / 2));
  if (cards.length < count || !validComparison(high[0], low.at(-1)))
    throw Error("Pok\xE9Price: non ci sono abbastanza carte con prezzi confrontabili");
  return { low, high };
}
__name(validatePricePool, "validatePricePool");
function selectPriceCards(cards, random = Math.random) {
  const count = PRICE_ROUNDS + 1;
  const shuffle4 = /* @__PURE__ */ __name((items) => {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, "shuffle");
  const pool = shuffle4(cards);
  const selected = [pool.shift()];
  while (selected.length < count) {
    const next = pool.findIndex((card) => validComparison(selected.at(-1), card));
    if (next === -1) break;
    selected.push(pool.splice(next, 1)[0]);
  }
  if (selected.length === count) return selected;
  const fallback = validatePricePool(cards);
  const low = shuffle4(fallback.low);
  const high = shuffle4(fallback.high);
  return low.flatMap((card, i) => i < high.length ? [card, high[i]] : [card]);
}
__name(selectPriceCards, "selectPriceCards");
function priceCards(room) {
  const index = room.round - PRICE_START;
  return [room.priceOrder[index], room.priceOrder[index + 1]];
}
__name(priceCards, "priceCards");
function priceDirection(reference, candidate) {
  return candidate.cents > reference.cents ? "higher" : "lower";
}
__name(priceDirection, "priceDirection");
function settlePrice(room) {
  const correct = priceDirection(...priceCards(room));
  for (const [id, player] of Object.entries(room.players)) {
    const answer = room.answers[id];
    const won = answer?.choice === correct;
    player.streak = won ? (player.streak || 0) + 1 : 0;
    if (!answer) continue;
    answer.result = won ? "correct" : "wrong";
    answer.bonus = won && player.streak % 3 === 0 ? 20 : 0;
    answer.points = (won ? 100 : -50) + answer.bonus;
    player.score += answer.points;
  }
}
__name(settlePrice, "settlePrice");
function priceSnapshot(room, revealed) {
  const [reference, candidate] = priceCards(room);
  return {
    round: room.round - PRICE_START + 1,
    total: PRICE_ROUNDS,
    reference,
    candidate: revealed ? candidate : {
      id: candidate.id,
      name: candidate.name,
      set: candidate.set,
      number: candidate.number,
      image: candidate.image
    },
    direction: revealed ? priceDirection(reference, candidate) : null,
    correct: revealed ? Object.values(room.answers).filter((answer) => answer.result === "correct").length : null
  };
}
__name(priceSnapshot, "priceSnapshot");

// worker/meadow.js
var categories2 = [
  [
    "Hanno presentato Sanremo",
    ["Pippo Baudo", "Mike Bongiorno", "Nunzio Filogamo", "Amadeus", "Carlo Conti", "Fabio Fazio", "Corrado", "Raffaella Carr\xE0", "Antonella Clerici", "Claudio Baglioni", "Claudio Cecchetto", "Rosita Celentano", "Loretta Goggi", "Paolo Bonolis", "Simona Ventura", "Giorgio Panariello", "Gianni Morandi", "Raimondo Vianello"],
    ["Gerry Scotti", "Massimo Giletti", "Vanessa Incontrada", "Marco Liorni", "Silvia Toffanin", "Barbara d\u2019Urso"]
  ],
  [
    "Ha scritto un libro",
    ["Fabio Volo", "Cicciogamer89", "Donato Carrisi", "Elena Ferrante", "Alberto Moravia", "Primo Levi", "Luigi Pirandello", "Levante", "Chiara Ferragni", "Luciano Ligabue", "Elsa Morante", "Alex Zanardi", "Carlo Verdone", "Valentino Rossi", "Checco Zalone", "Luca Argentero", "Giorgia Meloni", "Bruno Barbieri"],
    ["Lucio Battisti", "Belen Rodriguez", "Pierfrancesco Favino", "Paolo Maldini", "Federico Fellini", "Maria De Filippi"]
  ],
  [
    "Programmi Mediaset",
    ["C\u2019\xE8 Posta per te", "Verissimo", "Mistero", "Ok il prezzo \xE8 giusto", "The Cube", "La Fattoria", "Io canto", "Chi ha incastrato Peter Pan?", "I menu di Giallo Zafferano", "La ruota della fortuna", "La sai l\u2019ultima?", "Dritto e Rovescio", "Forum", "\xC8 sempre Cartabianca", "Radio Belva", "Quarto Grado", "La pupa e il secchione", "Buona Domenica"],
    ["Cartabianca", "Chi l\u2019ha visto?", "The Floor", "Vita da Cani", "Voyager", "Scanzonissima"]
  ],
  [
    "Attori/attrici sopra i 50 anni",
    ["Edoardo Leo", "George Clooney", "Raoul Bova", "Pierfrancesco Favino", "Alessandro Gassmann", "Brad Pitt", "Stefano Accorsi", "Alessandro Siani", "Monica Bellucci", "Sabrina Ferilli", "Elena Sofia Ricci", "Claudia Gerini", "Claudia Pandolfi", "Paola Cortellesi", "Angelina Jolie", "Nicole Kidman"],
    ["Luca Argentero", "Riccardo Scamarcio", "James Franco", "Zoe Saldana", "Elisabetta Canalis", "Valentina Lodovini"]
  ],
  [
    "Ha dei tatuaggi",
    ["Fedez", "Damiano David", "Francesco Totti", "Michele Morrone", "Kendall Jenner", "Emma Stone", "Carlo Calenda", "Zendaya", "Elodie", "Marcell Jacobs", "Lorenzo Musetti", "Mario Balotelli", "Stefano De Martino", "Charlize Theron", "Anne Hathaway", "Ringo Starr", "Jim Carrey", "Luciano Spalletti"],
    ["Timoth\xE9e Chalamet", "Cristiano Ronaldo", "Jannik Sinner", "Kourtney Kardashian", "Elon Musk", "Paul McCartney"]
  ],
  [
    "\xC8 una citazione vera",
    ["\u201CSe puoi sognarlo, puoi farlo.\u201D \u2014 Walt Disney", "\u201CUn giorno senza sorriso \xE8 un giorno perso.\u201D \u2014 Charlie Chaplin", "\u201CLa violenza \xE8 l\u2019ultimo rifugio degli incapaci.\u201D \u2014 Isaac Asimov", "\u201CFare! O non fare! Non c\u2019\xE8 provare!\u201D \u2014 Yoda", "\u201CNon preoccuparti di fallire. Preoccupati di non averci provato.\u201D \u2014 Michael Jordan", "\u201CLa gente \xE8 il pi\xF9 grande spettacolo del mondo. E non si paga il biglietto.\u201D \u2014 Charles Bukowski", "\u201CIl tuo tempo \xE8 limitato, quindi non sprecarlo vivendo la vita di qualcun altro.\u201D \u2014 Steve Jobs", "\u201COgni persona che incontri sta combattendo una battaglia di cui non sai nulla. Sii gentile. Sempre.\u201D \u2014 Platone", "\u201CUna bugia, ripetuta a sufficienza, diventa verit\xE0.\u201D \u2014 Lenin", "\u201CColoro che sognano di giorno sanno molte cose che sfuggono a chi sogna soltanto di notte.\u201D \u2014 Edgar Allan Poe", "\u201CMira alla luna. Anche se sbagli, atterrerai tra le stelle.\u201D \u2014 Les Brown", "\u201CAnche un viaggio di mille miglia inizia con un singolo passo.\u201D \u2014 Lao Tzu", "\u201CSii il cambiamento che vuoi vedere nel mondo.\u201D \u2014 Gandhi", "\u201CCi\xF2 che non ti uccide ti rende pi\xF9 forte.\u201D \u2014 Friedrich Nietzsche", "\u201CIl paradiso lo preferisco per il clima, l\u2019inferno per la compagnia.\u201D \u2014 Mark Twain", "\u201CDio \xE8 morto, Marx \xE8 morto, e anche io non mi sento molto bene.\u201D \u2014 Woody Allen"],
    ["\u201CHouston, abbiamo un problema.\u201D \u2014 Astronauti dell\u2019Apollo 13", "\u201CFollia \xE8 fare sempre la stessa cosa e aspettarsi ogni volta un risultato diverso.\u201D \u2014 Albert Einstein", "\u201CTu quoque, Brute, fili mi!\u201D \u2014 Giulio Cesare", "\u201CPer me un White Russian, grazie.\u201D \u2014 Barack Obama", "\u201CIo rispetto gli omosessuali.\u201D \u2014 Francesco Totti", "\u201CFatta l\u2019Italia, bisogna fare gli italiani.\u201D \u2014 Benito Mussolini", "\u201CPanta rei.\u201D \u2014 Aristotele"]
  ],
  [
    "Fa parte delle meraviglie del mondo (antiche o moderne)",
    ["Piramide di Cheope", "Giardini pensili di Babilonia", "Statua di Zeus", "Tempio di Artemide", "Mausoleo di Alicarnasso", "Colosso di Rodi", "Faro di Alessandria", "Colosseo", "Grande Muraglia Cinese", "Machu Picchu", "Petra", "Cristo Redentore", "Taj Mahal", "Chich\xE9n Itz\xE1"],
    ["Grand Canyon", "Torre Eiffel", "Torre di Pisa", "Stonehenge", "Angkor Wat", "Cascate del Niagara"]
  ],
  [
    "\xC8 una capitale",
    ["Canberra", "Tokyo", "Tbilisi", "Riga", "Vilnius", "Ankara", "Ottawa", "Dublino", "Atene", "Baku", "Varsavia", "Praga", "Nairobi", "Helsinki", "Copenaghen", "Bogot\xE0"],
    ["Barcellona", "New York", "Toronto", "Sydney", "Istanbul", "Shanghai"]
  ],
  [
    "\xC8 un film tratto da un libro",
    ["Il Signore degli Anelli", "Il Padrino", "Jurassic Park", "Dune", "Il silenzio degli innocenti", "Via col vento", "Harry Potter", "Gomorra", "Fight Club", "Colazione da Tiffany", "Forrest Gump", "Blade Runner", "Il curioso caso di Benjamin Button", "Povere creature!", "American Psycho", "Le pagine della nostra vita", "Hugo Cabret", "L\u2019arte di vincere"],
    ["Nuovo Cinema Paradiso", "La grande bellezza", "Star Wars", "Perfetti sconosciuti", "Interstellar", "C\u2019era una volta a Hollywood"]
  ],
  [
    "\xC8 un film ispirato a una storia vera",
    ["Schindler\u2019s List", "A Beautiful Mind", "12 anni schiavo", "Oppenheimer", "Zodiac", "The Wolf of Wall Street", "Prova a prendermi", "Into the Wild", "I cento passi", "Il caso Spotlight", "Green Book", "La ricerca della felicit\xE0", "Balto", "Una tomba per le lucciole", "Sulla mia pelle", "Il divo", "Quasi amici", "The Imitation Game"],
    ["Salvate il soldato Ryan", "Fargo", "Il labirinto del fauno", "La leggenda del pianista sull\u2019oceano", "The Prestige", "2001: Odissea nello spazio"]
  ],
  [
    "Costa pi\xF9 di un milione",
    ["Spada laser di Luke Skywalker", "Animatronic di E.T.", "Aston Martin DB5 di James Bond", "Fender Stratocaster di David Gilmour", "Patek Philippe Grandmaster Chime", "Ferrari 250 GTO", "Spada d\u2019oro di Napoleone (Marengo)", "Copia della Magna Carta del 1297", "Air Jordan XIII firmate da Michael Jordan", "Computer Apple-1 (1976)", "Maglia di Maradona dei Mondiali 1986", "Action Comics #1 (1938)", "Carta Pok\xE9mon \u201CPikachu Illustrator\u201D", "Abito bianco di Marilyn Monroe", "Manoscritto della Costituzione USA", "Buckingham Palace", "\u201CSalvator Mundi\u201D di Leonardo da Vinci", "Bibbia di Gutenberg"],
    ["Ferrari SF90 XX Spider", "Primo violino di Albert Einstein", "Casco originale di Darth Vader", "DeLorean DMC-12 di Ritorno al futuro", "Nike Air Yeezy 1 \u201CPrototype\u201D", "Prima edizione di Harry Potter e la pietra filosofale"]
  ],
  [
    "Ha vinto il Mondiale 1982 con l\u2019Italia",
    ["Dino Zoff", "Franco Baresi", "Giuseppe Bergomi", "Antonio Cabrini", "Fulvio Collovati", "Gaetano Scirea", "Gabriele Oriali", "Bruno Conti", "Alessandro Altobelli", "Ciccio Graziani", "Paolo Rossi", "Marco Tardelli", "Giancarlo Antognoni", "Ivano Bordon", "Daniele Massaro", "Franco Causio"],
    ["Gigi Riva", "Roberto Bettega", "Evaristo Beccalossi", "Roberto Pruzzo", "Agostino Di Bartolomei", "Franco Tancredi"]
  ]
];
var MEADOW_ROUNDS = 5;
var MEADOW_OPTIONS = 6;
var MEADOW_POINTS = 40;
var MEADOW_FASTEST_BONUS = 40;
var MEADOW_CATEGORIES = categories2.length;
function drawMeadow() {
  return pick(categories2, MEADOW_ROUNDS).map(([category, safe, bombs]) => {
    const names = shuffle3([...pick(safe, MEADOW_OPTIONS - 1).map((name) => ({ name, bomb: false })), { name: pick(bombs, 1)[0], bomb: true }]);
    const items = names.map((item, id) => ({ id, ...item }));
    if (items.length !== MEADOW_OPTIONS || items.filter((item) => item.bomb).length !== 1 || new Set(items.map((item) => item.name)).size !== MEADOW_OPTIONS)
      throw new Error(`Prato fiorito: round non valido per ${category}`);
    return { category, items };
  });
}
__name(drawMeadow, "drawMeadow");
var meadowPerfect = /* @__PURE__ */ __name((items, choice) => choice.length === items.length - 1 && !items.some((item) => item.bomb && choice.includes(item.id)), "meadowPerfect");
var meadowPoints = /* @__PURE__ */ __name((items, choice) => items.some((item) => item.bomb && choice.includes(item.id)) ? 0 : choice.length * MEADOW_POINTS, "meadowPoints");


// worker/puzzle.js (manche 3)
// Il Museo (manche 3): solo dipinti di pubblico dominio (assets/puzzle/CREDITI.md). order = tessere nell'ordine in cui compaiono (riga*6+colonna).
// Classifica a fine manche (tranne l'ultima: lì c'è il gran finale): 15 giocatori per pagina, 10 s a pagina
var STANDINGS_PAGE = 15;
var STANDINGS_PAGE_MS = 1e4;
var AVATARS = ["frollo", "doppio", "crumb", "beat", "pepito", "fondente", "bruto", "ciocco", "bianca", "vaniglio"];
// Selfie: solo JPEG piccoli, cancellati 15 minuti dopo la fine della partita (o dopo 12 ore al massimo)
var SELFIE_MAX = 6e4;
var SELFIE_KEEP_MS = 9e5;
var quizOf = /* @__PURE__ */ __name((r) => r.quiz || "pokemon", "quizOf");
var cultureStages = [
  { id: "population", name: "Popolazione", count: population_comparisons_default.pairs.length, duration: 15e3 },
  { id: "chronology", name: "Cronologia", count: CHRONOLOGY_ROUNDS, duration: 3e4 },
  { id: "puzzle", name: "Il Museo", count: PUZZLE_ROUNDS, duration: 6e4 },
  { id: "meadow", name: "Prato fiorito", count: MEADOW_ROUNDS, duration: 3e4 },
  { id: "vault", name: "Per un pelo", count: VAULT_ROUNDS, duration: VAULT_DURATION },
  { id: "identikit", name: "Identikit", count: IDENTIKIT_ROUNDS, duration: IDENTIKIT_DURATION },
  { id: "sushi", name: "All you can quiz", count: SUSHI_ROUNDS, duration: SUSHI_DURATION },
  { id: "flashback", name: "Flashback", count: FLASHBACK_ROUNDS, duration: FLASHBACK_DURATION },
  { id: "punti", name: "Punti di vista", count: PUNTI_ROUNDS, duration: PUNTI_DURATION },
  { id: "cartolina", name: "Cartolina", count: CARTOLINA_ROUNDS, duration: CARTOLINA_DURATION },
  { id: "music", name: "Moooseca!", count: MUSIC_ROUNDS, duration: 5 * MUSIC_STEP }
];
// Stanze create prima dell'inversione delle manche 3 e 5 (26/11/2026): finiscono la partita nel vecchio ordine
var pokemonManches = [{ id: "cards", name: "Carte" }, { id: "clues", name: "Indizi" }, { id: "price", name: "Prezzo" }];
var legacyCultureStages = [0, 1, 4, 3, 2, 5].map((i) => cultureStages[i]);
var stagesOf = /* @__PURE__ */ __name((r) => r.culture_order === 2 ? cultureStages : legacyCultureStages, "stagesOf");
var cultureStage = /* @__PURE__ */ __name((r) => quizOf(r) === "culture" ? stagesOf(r)[(r.manche || 1) - 1] : null, "cultureStage");
var isVault = /* @__PURE__ */ __name((r) => cultureStage(r)?.id === "vault", "isVault");
var isChronology = /* @__PURE__ */ __name((r) => cultureStage(r)?.id === "chronology", "isChronology");
var isMeadow = /* @__PURE__ */ __name((r) => cultureStage(r)?.id === "meadow", "isMeadow");
var isPuzzle = /* @__PURE__ */ __name((r) => cultureStage(r)?.id === "puzzle", "isPuzzle");
var puzzleItem = /* @__PURE__ */ __name((r) => PUZZLE_IMAGES[r.puzzleOrder[r.round - 1]], "puzzleItem");
var isIdentikit = (r) => cultureStage(r)?.id === "identikit";
var isShades = /* @__PURE__ */ __name((r) => cultureStage(r)?.id === "shades", "isShades");
var isSushi = (r) => cultureStage(r)?.id === "sushi";
var isFlashback = /* @__PURE__ */ __name((r) => cultureStage(r)?.id === "flashback", "isFlashback");
var isPunti = (r) => cultureStage(r)?.id === "punti";
var isMusic = (r) => cultureStage(r)?.id === "music";
var isCartolina = (r) => cultureStage(r)?.id === "cartolina";
var isTimeline = /* @__PURE__ */ __name((r) => isChronology(r) || isMeadow(r), "isTimeline");
var MEADOW_INTRO = 3e3;
var MEADOW_REVEAL = 15e3;
var CHRONOLOGY_POINTS = 50;
var CHRONOLOGY_CARD_INTERVAL = 2e3;
var CHRONOLOGY_INTRO = 3e3 + 3 * CHRONOLOGY_CARD_INTERVAL;
var CHRONOLOGY_RANKING = 1e4;
var chronologyPoints = /* @__PURE__ */ __name((r) => r.chronology_points ?? 30, "chronologyPoints");
var chronologyView = /* @__PURE__ */ __name((r) => r.chronology_view ?? "ranking", "chronologyView");
function addPoints(r, id, points) {
  const player = r.players[id];
  player.score += points;
  if (quizOf(r) === "culture") {
    player.manche_scores ??= {};
    player.manche_scores[r.manche] = (player.manche_scores[r.manche] || 0) + points;
  }
}
__name(addPoints, "addPoints");
var POLL_PRESENCE_MS = 2e4;
var populationsFor = /* @__PURE__ */ __name((r) => r.population_pairs ? { year: r.population_year, pairs: r.population_pairs.map((pair) => pair.map(populationCountry)) } : (r.population_year || population_comparisons_2019_default.year) === population_comparisons_default.year ? population_comparisons_default : population_comparisons_2019_default, "populationsFor");
var roundDuration = /* @__PURE__ */ __name((r) => isPuzzle(r) && r.round ? puzzleDuration(puzzleItem(r)) : isMusic(r) && r.round ? musicDuration(MUSIC_SONGS[r.musicOrder[r.round - 1]]) : cultureStage(r)?.duration ?? (quizOf(r) === "culture" ? 0 : r.manche === "price" ? PRICE_DURATION : 3e4), "roundDuration");
var rounds = /* @__PURE__ */ __name((r) => quizOf(r) === "culture" ? cultureStage(r)?.count ?? 0 : PRICE_START + PRICE_ROUNDS - 1, "rounds");
function rankings(r, connected, extra = () => ({})) {
  const players = Object.values(r.players).map((p) => ({ ...p, connected: connected.has(p.user_id), ...extra(p) })).sort((a, b) => b.score - a.score || a.nickname.localeCompare(b.nickname));
  players.forEach((p, i) => {
    p.rank = i && players[i - 1].score === p.score ? players[i - 1].rank : i + 1;
  });
  return players;
}
__name(rankings, "rankings");
var DAY = 864e5;
var unavailable = /* @__PURE__ */ __name(() => {
  console.warn("Goku: operazione temporaneamente non disponibile");
  return json({ error: "Servizio temporaneamente non disponibile" }, 503);
}, "unavailable");
var json = /* @__PURE__ */ __name((data, status = 200, headers = {}) => Response.json(data, {
  status,
  headers: { "Cache-Control": "no-store", ...headers }
}), "json");
var fail = /* @__PURE__ */ __name((message, status = 403) => {
  throw Object.assign(new Error(message), { status });
}, "fail");
var token = /* @__PURE__ */ __name(() => [...crypto.getRandomValues(new Uint8Array(32))].map((n) => n.toString(16).padStart(2, "0")).join(""), "token");
var hash = /* @__PURE__ */ __name(async (value) => [
  ...new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))
  )
].map((n) => n.toString(16).padStart(2, "0")).join(""), "hash");
var cookie = /* @__PURE__ */ __name((value) => `__Host-goku=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${value ? 365 * 86400 : 0}`, "cookie");
var normalize = /* @__PURE__ */ __name((s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, ""), "normalize");
var canonical = /* @__PURE__ */ __name((name) => name === "codaurlante" ? "screamtail" : name, "canonical");
function resolveName(text) {
  const input = normalize(text);
  if (quiz_default.names.includes(input)) return canonical(input);
  let best = Infinity, matches = [];
  for (const name of quiz_default.names) {
    const limit = name.length >= 8 ? 2 : name.length >= 4 ? 1 : 0;
    if (Math.abs(input.length - name.length) > limit) continue;
    let row = Array.from({ length: name.length + 1 }, (_, i) => i);
    for (let i = 1; i <= input.length; i++) {
      const next = [i];
      for (let j = 1; j <= name.length; j++)
        next[j] = Math.min(
          next[j - 1] + 1,
          row[j] + 1,
          row[j - 1] + (input[i - 1] !== name[j - 1])
        );
      row = next;
    }
    const d = row[name.length];
    if (d > limit || d > best) continue;
    if (d < best) {
      best = d;
      matches = [];
    }
    matches.push(name);
  }
  return matches.length === 1 ? canonical(matches[0]) : null;
}
__name(resolveName, "resolveName");
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      if (request.headers.get("Origin") !== url.origin)
        fail("Origine non autorizzata");
      if (url.pathname !== "/api/rpc" && url.pathname !== "/api/socket")
        fail("Non trovato", 404);
      if (url.pathname === "/api/rpc" && (request.method !== "POST" || !request.headers.get("Content-Type")?.startsWith("application/json")))
        fail("Richiesta non valida", 400);
      const rawCookie = request.headers.get("Cookie")?.match(/(?:^|;\s*)__Host-goku=([a-f0-9]{64})(?:;|$)/)?.[1] || "";
      const session = rawCookie ? await hash(rawCookie) : "";
      if (url.pathname === "/api/socket") {
        if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
          fail("WebSocket richiesto", 400);
        return await env.GOKU.getByName("goku").fetch(
          new Request(
            "https://internal/socket?room=" + encodeURIComponent(url.searchParams.get("room") || ""),
            { headers: { Upgrade: "websocket", "X-Session": session } }
          )
        );
      }
      const raw = await request.text();
      if (raw.length > 8192) fail("Richiesta troppo grande", 413);
      let body;
      try {
        body = JSON.parse(raw);
      } catch {
        fail("Richiesta non valida", 400);
      }
      const { action, payload = {} } = body || {};
      if (typeof action !== "string") fail("Richiesta non valida", 400);
      if (!payload || typeof payload !== "object" || Array.isArray(payload))
        fail("Dati non validi", 400);
      const secret = token(), invite = token();
      const auth = {
        session,
        newHash: await hash(secret),
        inviteHash: await hash(invite),
        ip: await hash(request.headers.get("CF-Connecting-IP") || "local")
      };
      if (action === "login") {
        const supplied = await hash(String(payload.password || "")), expected = await hash(env.ADMIN_PASSWORD || token());
        let diff = 0;
        for (let i = 0; i < expected.length; i++)
          diff |= supplied.charCodeAt(i) ^ expected.charCodeAt(i);
        auth.passwordOK = !!env.ADMIN_PASSWORD && diff === 0;
        delete payload.password;
      }
      if (action === "redeem") {
        auth.tokenHash = await hash(String(payload.token || ""));
        delete payload.token;
      }
      const response = await env.GOKU.getByName("goku").fetch(
        "https://internal/rpc",
        { method: "POST", body: JSON.stringify({ action, payload, auth }) }
      );
      const data = await response.json();
      const headers = {};
      if (data.setSession) {
        headers["Set-Cookie"] = cookie(secret);
        delete data.setSession;
      }
      if (data.clearSession) {
        headers["Set-Cookie"] = cookie("");
        delete data.clearSession;
      }
      if (data.invite) {
        data.token = invite;
        delete data.invite;
      }
      return json(data, response.status, headers);
    } catch (e) {
      return e.status ? json({ error: e.message }, e.status) : unavailable();
    }
  }
};
var Goku = class {
  static {
    __name(this, "Goku");
  }
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.sql = ctx.storage.sql;
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS records (kind TEXT, id TEXT, data TEXT NOT NULL, PRIMARY KEY(kind,id))"
    );
  }
  get(kind, id) {
    const r = this.sql.exec("SELECT data FROM records WHERE kind=? AND id=?", kind, id).toArray()[0];
    return r ? JSON.parse(r.data) : null;
  }
  put(kind, id, data) {
    this.sql.exec(
      "INSERT OR REPLACE INTO records VALUES(?,?,?)",
      kind,
      id,
      JSON.stringify(data)
    );
  }
  del(kind, id) {
    this.sql.exec("DELETE FROM records WHERE kind=? AND id=?", kind, id);
  }
  all(kind) {
    return this.sql.exec("SELECT data FROM records WHERE kind=?", kind).toArray().map((r) => JSON.parse(r.data));
  }
  session(key) {
    const s = this.get("session", key);
    return s && s.expires > Date.now() ? s : null;
  }
  async adminSessionKey(key) {
    if (!this.env.ADMIN_PASSWORD) return "";
    const encoder = new TextEncoder();
    this.adminSigningKey ??= crypto.subtle.importKey(
      "raw",
      encoder.encode(this.env.ADMIN_PASSWORD),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const signature = await crypto.subtle.sign("HMAC", await this.adminSigningKey, encoder.encode(key));
    return "admin:" + [...new Uint8Array(signature)].map((n) => n.toString(16).padStart(2, "0")).join("");
  }
  async sessionKey(key) {
    if (!key) return "";
    const s = this.session(key);
    return s && s.role !== "admin" ? key : this.adminSessionKey(key);
  }
  pruneTemporaryRecords(now) {
    if (now < this.nextPruneAt) return;
    this.sql.exec(
      `DELETE FROM records
       WHERE (kind = 'rate' AND json_extract(data, '$.until') <= ?)
          OR (kind = 'session' AND json_extract(data, '$.expires') <= ?)`,
      now,
      now
    );
    this.nextPruneAt = now + 36e5;
    this.dropSelfies(now);
  }
  // Niente foto dopo la partita: via 15 minuti dopo la fine (tempo del podio), con la stanza o dopo 12 ore
  dropSelfies(now) {
    const rooms = new Map(this.all("room").map((r) => [r.id, r]));
    for (const x of this.all("selfie")) {
      const r = rooms.get(x.room);
      if (!r || x.expires <= now || r.finished_at && r.finished_at <= now - SELFIE_KEEP_MS) this.del("selfie", x.room + ":" + x.user_id);
    }
    for (const r of rooms.values()) if (r.selfies && r.finished_at && r.finished_at <= now - SELFIE_KEEP_MS) {
      delete r.selfies;
      this.put("room", r.id, r);
    }
  }

  // Tiene solo le 20 licenze o stanze più recenti (stanze vecchie senza data: conta l'ultima domanda).
  keepNewest(kind, limit = 20) {
    for (const old of this.newest(kind).slice(limit)) this.del(kind, old.id);
  }
  newest(kind) {
    return this.all(kind).sort((a, b) => (b.created || b.created_at || b.starts_at || 0) - (a.created || a.created_at || a.starts_at || 0));
  }
  license(s) {
    return s?.license ? this.get("license", s.license) : null;
  }
  control(s, r) {
    const l = this.license(s);
    return !!s && (s.role === "admin" || s.id === r.host_id && l && !l.revoked && (r.phase !== "lobby" || l.expires > Date.now()));
  }
  readable(s, r) {
    return s && r && (s.role === "admin" || s.id === r.host_id || r.players[s.id]);
  }
  publicRoom(r) {
    const { players, answers, order, standings_done, selfies, population_pairs, clueOrder, priceOrder, chronologyOrder, chronology_points, vaultOrder, meadowOrder, puzzleOrder, identikitOrder, identikit_log, shadesOrder, sushiOrder, sushi_feed, flashbackOrder, puntiOrder, musicOrder, cartolinaOrder, vaultResult, polling, settled, culture_order, bonus, bonus_used, bonus_done, ...publicData } = r;
    publicData.quiz ||= "pokemon";
    publicData.manche ||= publicData.quiz === "culture" ? 1 : "cards";
    if (publicData.quiz === "culture") {
      let total = 2;
      while (stagesOf(r)[total] && r[stagesOf(r)[total].id + "Order"]) total++;
      publicData.manche_total = total;
    }
    if (r.phase === "finished") publicData.manche_played = this.manchePlayed(r);
    return publicData;
  }
  // Manche giocate davvero, in ordine (quella in corso conta solo se è iniziato almeno un round)
  manchePlayed(r) {
    if (quizOf(r) === "pokemon") return r.round > 0 ? pokemonManches.slice(0, pokemonManches.findIndex((m) => m.id === (r.manche ?? "cards")) + 1) : [];
    return stagesOf(r).slice(0, (r.manche || 1) - (r.round > 0 ? 0 : 1)).map(({ id, name }) => ({ id, name }));
  }
  advanceRound(r, now = Date.now()) {
    if (r.bonus) return;
    if (r.standings) delete r.standings;
    else if (this.standingsDue(r)) return this.beginStandings(r, now);
    if (this.bonusDue(r)) return this.beginBonus(r, now);
    if (quizOf(r) === "pokemon") {
      if ((r.manche ?? "cards") === "cards" && r.round === 6) return this.beginClues(r);
      if (r.manche === "clues" && r.round === PRICE_START - 1) return this.beginPrice(r);
    }
    if (r.round === rounds(r)) {
      const next = quizOf(r) === "culture" ? stagesOf(r)[r.manche] : null;
      if (next?.id === "chronology") {
        r.manche = 2;
        r.chronologyOrder ??= drawChronology();
      } else if (next && r[next.id + "Order"]) {
        r.manche++;
      } else {
        r.phase = "finished";
        r.finished_at = now;
        return;
      }
      r.round = r.settled = 0;
    }
    if (quizOf(r) === "culture" && r.round === 0 && r.phase !== "intro") {
      r.phase = "intro";
      r.remaining_ms = 0;
      r.deadline = null;
      r.answers = {};
      return;
    }
    r.round++;
    r.phase = "question";
    delete r.chronology_view;
    if (isChronology(r)) r.chronology_points = CHRONOLOGY_POINTS;
    if (isVault(r)) delete r.vaultResult;
    r.starts_at = now + (isVault(r) ? vaultIntro(r.round) : isChronology(r) ? CHRONOLOGY_INTRO : isMeadow(r) ? MEADOW_INTRO : isPuzzle(r) ? PUZZLE_INTRO : isIdentikit(r) ? IDENTIKIT_INTRO : isShades(r) ? SHADES_INTRO : isSushi(r) ? r.round === 1 ? SUSHI_INTRO_FIRST : SUSHI_INTRO : isFlashback(r) ? r.round === 1 ? FLASHBACK_INTRO_FIRST : FLASHBACK_INTRO : isPunti(r) ? PUNTI_INTRO : isMusic(r) ? MUSIC_INTRO : isCartolina(r) ? CARTOLINA_INTRO : r.manche === "price" ? 0 : 2e3);
    r.remaining_ms = roundDuration(r);
    r.deadline = r.starts_at + r.remaining_ms;
    r.answers = {};
    r.cluesShown = 0;
  }
  chronologyParticipants(r, connected = this.connectedPlayers(r)) {
    const cutoff = Date.now() - POLL_PRESENCE_MS;
    return Object.keys(r.players).filter((id) => connected.has(id) || r.polling?.[id] > cutoff);
  }
  connectedPlayers(r) {
    return new Set(this.ctx.getWebSockets(r.id).filter((ws) => ws.readyState === 1).map((ws) => ws.deserializeAttachment()?.user));
  }
  recordPoll(r, id, now) {
    if (quizOf(r) !== "culture" || r.phase === "finished" || !r.players[id] || this.connectedPlayers(r).has(id)) return false;
    r.polling ??= {};
    r.polling[id] = now;
    return true;
  }
  bonusDue(r) {
    const next = stagesOf(r)[r.manche];
    return quizOf(r) === "culture" && stagesOf(r) === cultureStages && r.round === rounds(r) && r.phase !== "intro" && BONUS_AFTER.includes(r.manche) && !r.bonus_done?.includes(r.manche) && !!next && !!r[next.id + "Order"];
  }
  standingsDue(r) {
    const next = stagesOf(r)[r.manche];
    return quizOf(r) === "culture" && r.round > 0 && r.round === rounds(r) && r.phase !== "intro" && !r.standings_done?.includes(r.manche) && !!next && (next.id === "chronology" || !!r[next.id + "Order"]);
  }
  beginStandings(r, now) {
    const ms = Math.max(1, Math.ceil(Object.keys(r.players).length / STANDINGS_PAGE)) * STANDINGS_PAGE_MS;
    r.standings_done = [...r.standings_done || [], r.manche];
    r.standings = { manche: r.manche, ms };
    delete r.paused_from;
    r.phase = "reveal";
    r.remaining_ms = ms;
    r.deadline = now + ms;
    r.revision++;
  }
  standingsView(r, now) {
    const m = r.standings.manche, list = rankings(r, this.connectedPlayers(r));
    const before = [...list].sort((a, b) => b.score - (b.manche_scores?.[m] || 0) - (a.score - (a.manche_scores?.[m] || 0)));
    const old = new Map(before.map((p, i) => [p.user_id, i + 1]));
    return {
      manche: m,
      name: stagesOf(r)[m - 1]?.name ?? "",
      ms: r.standings.ms,
      page_ms: STANDINGS_PAGE_MS,
      per_page: STANDINGS_PAGE,
      paused: r.phase === "paused",
      remaining_ms: r.phase === "paused" ? r.remaining_ms : Math.max(0, r.deadline - now),
      players: list.map((p, i) => ({ user_id: p.user_id, nickname: p.nickname, avatar: p.avatar ?? null, score: p.score, rank: p.rank, gain: p.manche_scores?.[m] || 0, move: old.get(p.user_id) - (i + 1) }))
    };
  }
  beginBonus(r, now) {
    const number = Math.min(3, (r.bonus_done?.length ?? 0) + 1), intro_ms = BONUS_T.intro[number - 1];
    const { cards, lines } = drawBonus(bonusCache.db, r.bonus_used, number);
    r.bonus_used = [...r.bonus_used || [], ...Object.values(cards).map((c) => c.text)];
    r.bonus = { manche: r.manche, number, intro_ms, at: now, shop_end: now + intro_ms + BONUS_T.shop, picks: {}, answers: {}, cards, lines };
    // anche se l'Host ha saltato l'ultimo round: senza fase "reveal" la sveglia del server verrebbe cancellata
    r.phase = "reveal";
    r.deadline = null;
    r.remaining_ms = 0;
    r.revision++;
  }
  // Tempi del bonus: negozio, argomento, domanda, rivelazione carta per carta; poi si passa alla manche dopo
  settleBonus(r, now) {
    const b = r.bonus;
    let changed = false;
    if (!b.costs && now >= b.shop_end) {
      b.costs = [...new Set(Object.values(b.picks).filter(Boolean))].sort((a, z) => a - z);
      b.ask_end = bonusAskStart(b) + BONUS_T.ask;
      if (!b.costs.length) {
        b.result = {};
        b.fastest = {};
        b.end = b.shop_end + BONUS_T.none;
      }
      changed = true;
    }
    if (b.costs && !b.asked && now >= bonusAskStart(b)) b.asked = changed = true;
    if (b.costs && !b.result && now >= b.ask_end) {
      Object.assign(b, bonusPayout(b));
      for (const [id, res] of Object.entries(b.result)) if (r.players[id] && res.back) addPoints(r, id, res.back);
      b.end = b.ask_end + b.costs.length * BONUS_T.card + BONUS_T.final;
      changed = true;
    }
    if (b.end && now >= b.end) {
      r.bonus_done = [...r.bonus_done || [], b.manche];
      delete r.bonus;
      this.advanceRound(r, now);
      changed = true;
    }
    if (changed) {
      r.revision++;
      this.put("room", r.id, r);
    }
    return changed;
  }
  bonusView(s, r, now = Date.now()) {
    const b = r.bonus, mine = b.picks[s.id], card = mine ? b.cards[mine] : null, open = !!b.costs && now >= bonusAskStart(b);
    const nick = (id) => r.players[id]?.nickname ?? "?";
    return {
      server_now: now,
      at: b.at,
      number: b.number,
      intro_ms: b.intro_ms,
      shop_ms: BONUS_T.shop,
      ask_ms: BONUS_T.ask,
      shop_end: b.shop_end,
      ask_start: bonusAskStart(b),
      ask_end: b.costs ? b.ask_end : null,
      end: b.end ?? null,
      card_ms: BONUS_T.card,
      costs: BONUS_COSTS,
      fastest_points: BONUS_FASTEST,
      lines: b.lines,
      players: Object.keys(r.players).length,
      decided: Object.keys(b.picks).length,
      brave: Object.entries(b.picks).filter(([, c]) => c).map(([id, cost]) => ({ nickname: nick(id), cost, answered: !!b.answers[id], ...b.result ? { gain: b.result[id].gain, ok: b.result[id].ok } : {} })),
      me: r.players[s.id] ? {
        score: r.players[s.id].score,
        pick: mine ?? null,
        choice: b.answers[s.id]?.choice ?? null,
        topic: card && b.costs ? card.topic : null,
        text: card && open ? card.text : null,
        options: card && open ? card.options : null,
        ...b.result && card ? { correct: card.correct, ...b.result[s.id] } : {}
      } : null,
      reveal: b.result ? b.costs.map((c) => ({ cost: c, topic: b.cards[c].topic, text: b.cards[c].text, answer: b.cards[c].options[b.cards[c].correct], fastest: b.fastest[c] ? nick(b.fastest[c]) : null })) : null
    };
  }
  settle(r, force = false, now = Date.now()) {
    if (r.bonus) return this.settleBonus(r, now);
    let changed = false;
    const complete = /* @__PURE__ */ __name(() => {
      const ids = isTimeline(r) || isPuzzle(r) || isIdentikit(r) || isShades(r) || isSushi(r) || isFlashback(r) || isPunti(r) || isMusic(r) || isCartolina(r) ? this.chronologyParticipants(r) : Object.keys(r.players);
      return ids.length > 0 && ids.every((id) => r.answers[id]?.done);
    }, "complete");
    const allAnswered = r.phase === "question" && now >= r.starts_at && now < r.deadline && complete();
    if (r.phase === "question" && (r.deadline <= now || allAnswered)) {
      if (quizOf(r) === "culture") {
        if (isChronology(r) || isShades(r) || isFlashback(r) || isPunti(r) || isMusic(r) || isCartolina(r)) {
          if (isChronology(r)) r.chronology_view = "solution";
          r.remaining_ms = 0;
          r.deadline = null;
        } else {
          r.remaining_ms = isVault(r) ? VAULT_REVEAL - (allAnswered ? VAULT_SOLUTION_AT : 0) : isMeadow(r) ? MEADOW_REVEAL : isPuzzle(r) ? PUZZLE_REVEAL : isIdentikit(r) ? IDENTIKIT_REVEAL + (r.round === IDENTIKIT_ROUNDS ? IDENTIKIT_ALBUM : 0) : isSushi(r) ? r.round === SUSHI_ROUNDS ? SUSHI_REVEAL_LAST : SUSHI_REVEAL : 1e4;
          r.deadline = now + r.remaining_ms;
        }
      } else r.deadline = Math.min(r.deadline, now);
      r.phase = "reveal";
      r.revision++;
      changed = true;
    }
    if ((force || ["reveal", "finished"].includes(r.phase)) && r.settled < r.round) {
      if (isVault(r)) settleVault(r, this.question(r), allAnswered, addPoints);
      else if (r.manche === "price") settlePrice(r);
      else {
        if (isSushi(r)) sushiBest(r.answers);
        for (const [id, a] of Object.entries(r.answers))
          addPoints(r, id, a.points || 0);
      }
      r.settled = r.round;
      changed = true;
    }
    if (!force && quizOf(r) === "culture" && r.phase === "reveal" && r.deadline !== null && r.deadline <= now) {
      this.advanceRound(r, now);
      r.revision++;
      changed = true;
    }
    if (isIdentikit(r) && r.phase === "question") {
      const count = identikitClues(r, Math.max(0, Math.min(IDENTIKIT_DURATION, r.deadline - Date.now())), false);
      if (count !== (r.cluesShown || 0)) {
        r.cluesShown = count;
        changed = true;
      }
    }
    if (r.manche === "clues" && r.phase === "question") {
      const count = Date.now() < r.starts_at ? 0 : r.deadline - Date.now() > 2e4 ? 1 : r.deadline - Date.now() > 1e4 ? 2 : 3;
      if (count !== (r.cluesShown || 0)) {
        r.cluesShown = count;
        changed = true;
      }
    }
    if (!force && quizOf(r) === "pokemon" && (r.manche ?? "cards") === "cards" && r.round === 6 && r.phase === "reveal") {
      this.advanceRound(r, now);
      changed = true;
    }
    if (!force && quizOf(r) === "pokemon" && r.manche === "clues" && r.round === PRICE_START - 1 && r.phase === "reveal") {
      this.advanceRound(r, now);
      changed = true;
    }
    if (changed) this.put("room", r.id, r);
    return changed;
  }
  beginClues(r) {
    r.manche = "clues";
    r.clueOrder = quiz_default.clues.map((_, i) => i);
    for (let i = r.clueOrder.length - 1; i > 0; i--) {
      const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
      [r.clueOrder[i], r.clueOrder[j]] = [r.clueOrder[j], r.clueOrder[i]];
    }
    r.clueOrder = r.clueOrder.slice(0, 6);
    r.round = 7;
    r.settled = 6;
    r.answers = {};
    r.cluesShown = 0;
    r.phase = "question";
    r.starts_at = Date.now() + 5e3;
    r.deadline = r.starts_at + 3e4;
    r.remaining_ms = 3e4;
    r.revision++;
  }
  beginPrice(r) {
    r.priceOrder ??= selectPriceCards(quiz_default.priceCards);
    r.manche = "price";
    r.round = PRICE_START;
    r.settled = PRICE_START - 1;
    r.answers = {};
    r.phase = "question";
    r.starts_at = Date.now() + 5e3;
    r.remaining_ms = roundDuration(r);
    r.deadline = r.starts_at + r.remaining_ms;
    r.revision++;
  }
  question(r) {
    if (isVault(r)) return vaultQuestion(r.vaultOrder[r.round - 1]);
    if (isChronology(r)) return r.chronologyOrder[r.round - 1];
    if (isMeadow(r)) return r.meadowOrder[r.round - 1];
    if (isPuzzle(r)) return puzzleItem(r);
    if (isIdentikit(r)) return IDENTIKIT_VIPS[r.identikitOrder[r.round - 1]];
    if (isShades(r)) return SHADES_ITEMS[r.shadesOrder[r.round - 1]];
    if (isSushi(r)) return r.sushiOrder[r.round - 1];
    if (isFlashback(r)) return FLASHBACK_NEWS[r.flashbackOrder[r.round - 1]];
    if (isPunti(r)) return r.puntiOrder[r.round - 1];
    if (isMusic(r)) return MUSIC_SONGS[r.musicOrder[r.round - 1]];
    if (isCartolina(r)) return CARTOLINA_PHOTOS[r.cartolinaOrder[r.round - 1]];
    if (quizOf(r) === "culture") return r.population_pairs ? populationsFor(r).pairs[r.round - 1] : populationsFor(r).pairs[r.order[r.round - 1]];
    return r.manche === "clues" ? quiz_default.clues[r.clueOrder[r.round - 7]] : quiz_default.cards[r.order[r.round - 1]];
  }
  vaultShared(r) {
    const connected = this.connectedPlayers(r);
    const server_now = Date.now();
    const duration_ms = r.vaultResult ? VAULT_REVEAL : VAULT_DURATION;
    return {
      room: this.publicRoom(r),
      server_now,
      duration_ms,
      remaining_ms: r.phase === "paused" ? r.remaining_ms : Math.max(0, Math.min(duration_ms, r.deadline - server_now)),
      received: Object.keys(r.answers).length,
      active: this.chronologyParticipants(r, connected).length,
      vault: publicVault(this.question(r), r.round),
      players: r.vaultResult || r.phase === "finished" ? rankings(r, connected) : []
    };
  }
  snapshot(s, r, shared) {
    const view = this.snapshotBase(s, r, shared);
    return r.standings ? { ...view, standings: this.standingsView(r, view.server_now) } : view;
  }
  snapshotBase(s, r, shared) {
    if (!this.readable(s, r)) fail("Stanza non accessibile");
    if (isVault(r) && r.phase !== "intro") {
      const common = shared ?? this.vaultShared(r);
      const answer = r.answers[s.id];
      const can_control = this.control(s, r);
      const { distribution, podium, ...solution } = r.vaultResult ?? {};
      const me = r.players[s.id];
      return {
        ...common,
        can_control,
        me: me ? {
          ...me,
          done: !!answer?.done,
          choice: answer?.choice ?? null,
          ...r.vaultResult ? { points: answer?.points ?? 0, rank: answer?.rank ?? null } : {}
        } : null,
        ...r.vaultResult ? { vault_result: can_control ? { ...solution, distribution, podium } : solution } : {}
      };
    }
    const connected = this.connectedPlayers(r);
    const cultureRevealed = ["reveal", "finished"].includes(r.phase) || r.phase === "paused" && r.paused_from === "reveal";
    const chronologyRevealed = isTimeline(r) && cultureRevealed;
    const players = rankings(r, connected, (p) => chronologyRevealed ? { round_points: r.answers[p.user_id]?.points || 0 } : {});
    const remaining = r.phase === "paused" ? r.remaining_ms : Math.max(0, Math.min(roundDuration(r), r.deadline - Date.now()));
    const revealed = ["reveal", "finished"].includes(r.phase) || r.manche === "clues" && r.answers[s.id]?.result === "correct";
    const price = r.manche === "price";
    const question = r.round && !price ? this.question(r) : null;
    const population = cultureStage(r)?.id === "population" && question;
    const chronology = isChronology(r) && question;
    const meadow = isMeadow(r) && question;
    const puzzle = isPuzzle(r) && question;
    const identikit = isIdentikit(r) && question;
    const shades = isShades(r) && question;
    const sushi = isSushi(r) && question;
    const flashback = isFlashback(r) && question;
    const punti = isPunti(r) && question;
    const music = isMusic(r) && question;
    const cartolina = isCartolina(r) && question;
    const participants = (chronology || meadow) && (/* @__PURE__ */ new Set([
      ...this.chronologyParticipants(r, connected),
      ...Object.keys(r.answers).filter((id) => r.answers[id].done)
    ])).size;
    return {
      clues: r.manche === "clues" && Date.now() >= r.starts_at ? question.clues.slice(0, ["reveal", "finished"].includes(r.phase) ? 3 : remaining > 2e4 ? 1 : remaining > 1e4 ? 2 : 3) : [],
      solution_image: revealed && r.manche === "clues" ? question.image : null,
      room: this.publicRoom(r),
      server_now: Date.now(),
      remaining_ms: remaining,
      ...r.bonus ? { bonus: this.bonusView(s, r) } : {},
      ...price ? { duration_ms: PRICE_DURATION, price: priceSnapshot(r, revealed) } : population || chronology || meadow || puzzle || identikit || shades || sushi || flashback || punti || music || cartolina ? { duration_ms: roundDuration(r) } : {},
      ...punti ? { punti: puntiSnapshot(r, punti, cultureRevealed) } : {},
      ...music ? { music: musicSnapshot(r, music, cultureRevealed, this.control(s, r)) } : {},
      ...cartolina ? { cartolina: cartolinaSnapshot(r, cartolina, cultureRevealed) } : {},
      ...chronology ? {
        chronology: {
          category: chronology.category,
          total: CHRONOLOGY_ROUNDS,
          card_interval_ms: CHRONOLOGY_CARD_INTERVAL,
          points_per_match: chronologyPoints(r),
          items: cultureRevealed ? chronology.items : chronology.items.map(({ id, name }) => ({ id, name })),
          ...cultureRevealed ? { correct: correctChronology(chronology.items), view: chronologyView(r), ranking_ms: CHRONOLOGY_RANKING } : {},
          participants
        }
      } : {},
      ...meadow ? {
        meadow: {
          category: meadow.category,
          total: MEADOW_ROUNDS,
          points_per_safe: MEADOW_POINTS,
          options: meadow.items.map(({ id, name }) => ({ id, name })),
          fastest_bonus: MEADOW_FASTEST_BONUS,
          ...cultureRevealed ? {
            bomb: meadow.items.find((item) => item.bomb).id,
            reveal_ms: MEADOW_REVEAL,
            fastest: r.players[Object.keys(r.answers).find((id) => r.answers[id].fastest)]?.nickname ?? null
          } : {},
          participants
        }
      } : {},
      ...puzzle ? {
        puzzle: {
          total: PUZZLE_ROUNDS,
          image: puzzle.image,
          ratio: puzzle.ratio,
          cols: puzzle.cols,
          rows: puzzle.rows,
          order: puzzle.order,
          tile_ms: PUZZLE_TILE_MS,
          points_per_second: PUZZLE_POINTS_PER_SECOND,
          first_bonus: PUZZLE_FIRST_BONUS,
          attempts: PUZZLE_ATTEMPTS,
          found: Object.values(r.answers).filter((a) => a.result === "correct").length,
          first: r.players[Object.keys(r.answers).find((id) => r.answers[id].first)]?.nickname ?? null,
          hint: puzzle.hint,
          ...cultureRevealed ? { answer: puzzle.name, artist: puzzle.artist[0], year: puzzle.year, museum: puzzle.museum, fact: puzzle.fact, reveal_ms: PUZZLE_REVEAL } : {}
        }
      } : {},
      ...identikit ? { identikit: identikitSnapshot(r, identikit, cultureRevealed, remaining, s.id) } : {},
      ...sushi ? { sushi: sushiSnapshot(r, sushi, cultureRevealed, s.id) } : {},
      ...shades ? {
        shades: {
          total: SHADES_ROUNDS,
          name: shades.name,
          category: shades.category,
          part: shades.part,
          image: shades.image,
          mask: shades.mask,
          ratio: shades.ratio,
          max: SHADES_MAX,
          ...cultureRevealed ? {
            color: shades.color,
            picks: Object.entries(r.answers).filter(([id, a]) => a.choice && r.players[id]).map(([id, a]) => ({ user_id: id, nickname: r.players[id].nickname, color: shadesHex(a.choice), accuracy: a.accuracy, points: a.points })).sort((a, b) => b.points - a.points || a.nickname.localeCompare(b.nickname))
          } : {}
        }
      } : {},
      ...flashback ? {
        flashback: {
          total: FLASHBACK_ROUNDS,
          title: flashback.title,
          subtitle: flashback.subtitle,
          day: flashbackDay(flashback.date),
          min_year: FLASHBACK_MIN_YEAR,
          max_year: (/* @__PURE__ */ new Date()).getUTCFullYear(),
          max: FLASHBACK_MAX,
          ...cultureRevealed ? {
            year: flashbackYear(flashback),
            date: flashbackFullDate(flashback.date),
            picks: Object.entries(r.answers).filter(([id, a]) => a.choice && r.players[id]).map(([id, a]) => ({ user_id: id, nickname: r.players[id].nickname, year: a.choice, points: a.points })).sort((a, b) => b.points - a.points || a.nickname.localeCompare(b.nickname))
          } : {}
        }
      } : {},
      ...population ? {
        population: {
          year: populationsFor(r).year,
          countries: question.map(({ id, iso2, name }) => ({ id, iso2, name })),
          ...cultureRevealed ? {
            values: question.map(({ population: value }) => value),
            correct: question.reduce((a, b) => a.population > b.population ? a : b).id
          } : {}
        }
      } : {},
      players,
      me: r.players[s.id] ? {
        ...r.players[s.id],
        attempts: r.answers[s.id]?.attempts || 0,
        done: r.answers[s.id]?.done || false,
        result: r.answers[s.id]?.result,
        points: !(chronology || meadow || shades || flashback || punti || cartolina) || cultureRevealed ? r.answers[s.id]?.points || 0 : 0,
        ...price ? {
          choice: r.answers[s.id]?.choice || null,
          streak: r.players[s.id].streak || 0,
          bonus: r.answers[s.id]?.bonus || 0
        } : population || chronology || meadow ? { choice: r.answers[s.id]?.choice || null } : {},
        ...meadow && cultureRevealed ? { fastest: !!r.answers[s.id]?.fastest } : {},
        ...puzzle ? { first: !!r.answers[s.id]?.first } : {},
        ...identikit ? { lives: IDENTIKIT_LIVES - (r.answers[s.id]?.attempts || 0), quasi: r.answers[s.id]?.quasi || 0, first: !!r.answers[s.id]?.first } : {},
        ...shades ? { choice: r.answers[s.id]?.choice || null, accuracy: cultureRevealed ? r.answers[s.id]?.accuracy ?? null : null } : {},
        ...flashback || punti || cartolina ? { choice: r.answers[s.id]?.choice || null } : {},
        ...music ? { guesses: r.answers[s.id]?.guesses || {}, step: r.answers[s.id]?.step || 0 } : {}
      } : null,
      can_control: this.control(s, r),
      received: Object.values(r.answers).filter((a) => a.done).length,
      solution: revealed && question && quizOf(r) !== "culture" ? question.name : null
    };
  }
  async broadcast(room) {
    const sockets = this.ctx.getWebSockets(room);
    const keys = await Promise.all(sockets.map((ws) => this.sessionKey(ws.deserializeAttachment()?.session)));
    const r = this.get("room", room);
    if (!r) return;
    const shared = isVault(r) && r.phase !== "intro" ? this.vaultShared(r) : void 0;
    for (const [i, ws] of sockets.entries()) {
      const s = this.session(keys[i]);
      try {
        if (this.readable(s, r)) ws.send(JSON.stringify(this.snapshot(s, r, shared)));
        else ws.close(1008, "Sessione o accesso non valido");
      } catch {
        console.warn("Goku: invio WebSocket non riuscito");
      }
    }
  }
  async schedule() {
    const deadlines = this.all("room").filter((r) => r.phase === "question" || quizOf(r) === "culture" && r.phase === "reveal" && r.deadline !== null).map((r) => r.phase === "question" && r.manche === "clues" ? [r.starts_at, r.deadline - 2e4, r.deadline - 1e4, r.deadline].find((time) => time > Date.now()) || r.deadline : r.phase === "question" && isIdentikit(r) ? [0, 1, 2, 3, 4].map((k) => r.deadline - IDENTIKIT_DURATION + k * IDENTIKIT_CLUE_MS).concat(r.deadline).find((time) => time > Date.now()) || r.deadline : r.deadline);
    for (const r of this.all("room")) if (r.selfies && r.finished_at) deadlines.push(r.finished_at + SELFIE_KEEP_MS + 1e3);
    for (const r of this.all("room")) if (r.bonus) deadlines.push(bonusNext(r.bonus, Date.now()) ?? Date.now() + 1e3);
    const next = deadlines.length ? Math.min(...deadlines) : null;
    if (await this.ctx.storage.getAlarm() !== next) {
      if (next) await this.ctx.storage.setAlarm(next);
      else await this.ctx.storage.deleteAlarm();
    }
  }
  async fetch(request) {
    return this.ctx.blockConcurrencyWhile(async () => {
      try {
        if (new URL(request.url).pathname === "/socket") {
          const key = request.headers.get("X-Session"), s = this.session(await this.sessionKey(key)), id = new URL(request.url).searchParams.get("room"), r = this.get("room", id);
          if (!this.readable(s, r)) fail("Stanza non accessibile");
          if (this.ctx.getWebSockets().length >= 500)
            fail("Troppe connessioni", 429);
          const pair = new WebSocketPair();
          this.ctx.acceptWebSocket(pair[1], [id]);
          pair[1].serializeAttachment({ session: key, user: s.id, room: id });
          if (r.polling?.[s.id]) {
            delete r.polling[s.id];
            this.put("room", r.id, r);
          }
          this.settle(r);
          await this.broadcast(id);
          await this.schedule();
          return new Response(null, { status: 101, webSocket: pair[0] });
        }
        const { action, payload, auth } = await request.json();
        this.pruneTemporaryRecords(Date.now());
        refreshBonus();
        auth.session = await this.sessionKey(auth.session);
        if (action === "login" && auth.passwordOK) auth.newHash = await this.adminSessionKey(auth.newHash);
        this.changed = /* @__PURE__ */ new Set();
        const now = Date.now();
        for (const r of this.all("room"))
          if (this.settle(r, false, now)) this.changed.add(r.id);
        let data, status = 200;
        try {
          data = this.ctx.storage.transactionSync(
            () => this.dispatch(action, payload, auth, now)
          );
        } catch (e) {
          if (!e.status) return unavailable();
          data = { error: e.message };
          status = e.status;
        }
        for (const id of this.changed) await this.broadcast(id);
        await this.schedule();
        return json(data, status);
      } catch (e) {
        return e.status ? json({ error: e.message }, e.status) : unavailable();
      }
    });
  }
  dispatch(action, p, a, now = Date.now()) {
    const s = this.session(a.session), admin = s?.role === "admin";
    const requireAdmin = /* @__PURE__ */ __name(() => {
      if (!admin) fail("Solo Admin");
    }, "requireAdmin");
    const newSession = /* @__PURE__ */ __name((role, license = null) => {
      const session = {
        id: crypto.randomUUID(),
        role,
        license,
        expires: now + 365 * DAY
      };
      this.put("session", a.newHash, session);
      return session;
    }, "newSession");
    if (action === "login") {
      const rate = this.get("rate", a.ip) || { count: 0, until: 0 };
      if (rate.until > now && rate.count >= 5)
        fail("Troppi tentativi. Riprova tra 15 minuti.", 429);
      if (!a.passwordOK) {
        if (rate.until <= now) {
          rate.count = 0;
          rate.until = now + 15 * 6e4;
        }
        rate.count++;
        this.put("rate", a.ip, rate);
        return { error: "Password errata" };
      }
      this.del("rate", a.ip);
      if (a.session) this.del("session", a.session);
      newSession("admin");
      return { setSession: true };
    }
    if (action === "logout") {
      this.del("session", a.session);
      for (const r2 of this.all("room")) this.changed.add(r2.id);
      return { clearSession: true };
    }
    if (action === "identity") {
      if (s) return { id: s.id, role: s.role };
      const player = newSession("player");
      return { id: player.id, role: player.role, setSession: true };
    }
    if (action === "redeem") {
      const l = this.all("license").find((l2) => l2.token_hash === a.tokenHash);
      if (!l) fail("Invito non valido");
      if (l.revoked) fail("Invito revocato");
      if (l.expires <= now) fail("Invito scaduto");
      if (l.redeemed) fail("Invito gi\xE0 riscattato");
      const host = newSession("host", l.id);
      l.redeemed = host.id;
      this.put("license", l.id, l);
      return { setSession: true };
    }
    if (!s) fail("Autenticazione necessaria", 401);
    if (action === "license_create") {
      requireAdmin();
      const hours = Number(p.hours), quota = Number(p.max_rooms);
      if (!Number.isFinite(hours) || hours <= 0 || hours > 8760 || !Number.isInteger(quota) || quota < 1 || quota > 1e4)
        fail("Durata o quota non valida", 400);
      if (p.name !== void 0 && (typeof p.name !== "string" || p.name.trim().length > 80))
        fail("Nome della licenza non valido (massimo 80 caratteri)", 400);
      const quizzes = p.quizzes ?? ["pokemon"];
      if (!Array.isArray(quizzes) || !quizzes.length || quizzes.some((q) => !["pokemon", "culture"].includes(q)) || new Set(quizzes).size !== quizzes.length)
        fail("Seleziona almeno un quiz valido", 400);
      const l = {
        name: (p.name || "").trim(),
        id: crypto.randomUUID(),
        token_hash: a.inviteHash,
        expires: now + hours * 36e5,
        created: now,
        max_rooms: quota,
        quizzes,
        used_rooms: 0,
        revoked: false,
        redeemed: null
      };
      this.put("license", l.id, l);
      this.keepNewest("license");
      return { id: l.id, invite: true };
    }
    if (action === "license_revoke") {
      requireAdmin();
      const l = this.get("license", p.license_id);
      if (!l) fail("Licenza inesistente", 404);
      l.revoked = true;
      this.put("license", l.id, l);
      for (const r2 of this.all("room"))
        if (r2.license_id === l.id) this.changed.add(r2.id);
      return { ok: true };
    }
    if (action === "dashboard") {
      if (s.role === "player") fail("Solo Admin o Host");
      return {
        admin,
        licenses: this.newest("license").filter((l) => admin || l.id === s.license).map((l) => ({
          id: l.id,
          name: l.name || "",
          starts_at: l.created,
          expires_at: l.expires,
          max_rooms: l.max_rooms,
          used_rooms: l.used_rooms,
          quizzes: l.quizzes || ["pokemon"],
          redeemed: !!l.redeemed,
          status: l.revoked ? "revocato" : l.expires <= now ? "scaduto" : l.redeemed ? "attivo" : "disponibile"
        })),
        rooms: this.newest("room").filter((r2) => admin || r2.host_id === s.id).map((r2) => this.publicRoom(r2))
      };
    }
    if (action === "create") {
      const selectedQuiz = p.quiz ?? "pokemon";
      if (!["pokemon", "culture"].includes(selectedQuiz)) fail("Quiz non valido", 400);
      if (p.name_filter !== void 0 && typeof p.name_filter !== "boolean") fail("Filtro nomi non valido", 400);
      const license = admin ? null : this.license(s);
      if (!admin && !(license?.quizzes || ["pokemon"]).includes(selectedQuiz)) fail("Quiz non incluso nella licenza");
      if (!admin) {
        const l = license;
        if (s.role !== "host" || !l || l.revoked || l.expires <= now)
          fail("Licenza assente, scaduta o revocata");
        if (l.used_rooms >= l.max_rooms) fail("Quota esaurita");
        l.used_rooms++;
        this.put("license", l.id, l);
      }
      const existing = new Set(this.all("room").map((r3) => r3.code));
      let code;
      for (let i = 0; i < 50; i++) {
        code = String(
          1e5 + crypto.getRandomValues(new Uint32Array(1))[0] % 9e5
        );
        if (!existing.has(code)) break;
        code = null;
      }
      if (!code) fail("PIN esauriti");
      const order = quiz_default.cards.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
        [order[i], order[j]] = [order[j], order[i]];
      }
      const r2 = {
        id: crypto.randomUUID(),
        code,
        created: now,
        host_id: s.id,
        license_id: admin ? null : s.license,
        quiz: selectedQuiz,
        phase: "lobby",
        round: 0,
        manche: selectedQuiz === "culture" ? 1 : "cards",
        revision: 0,
        starts_at: null,
        deadline: null,
        remaining_ms: 3e4,
        settled: 0,
        players: {},
        answers: {},
        name_filter: p.name_filter !== false,
        ...selectedQuiz === "culture" ? { culture_order: 2, population_year: populationYear, population_pairs: drawPopulationPairs(), chronologyOrder: drawChronology(), vaultOrder: drawVault(), meadowOrder: drawMeadow(), puzzleOrder: drawPuzzle(), identikitOrder: drawIdentikit(), sushiOrder: drawSushi(), flashbackOrder: drawFlashback(), puntiOrder: drawPunti(), musicOrder: drawMusic(), cartolinaOrder: drawCartolina() } : {},
        ...selectedQuiz === "pokemon" ? { order, priceOrder: selectPriceCards(quiz_default.priceCards) } : {}
      };
      this.put("room", r2.id, r2);
      this.keepNewest("room");
      return { id: r2.id, code };
    }
    if (action === "join") {
      const r2 = this.all("room").find((r3) => r3.code === p.code);
      if (!r2) fail("Stanza inesistente", 404);
      if (r2.players[s.id]) return { id: r2.id };
      if (r2.phase === "finished") fail("Partita terminata");
      if (Object.keys(r2.players).length >= 100) fail("Stanza piena");
      const nickname = String(p.nickname || "").trim().replace(/\s+/g, " ");
      if (!/^[\p{L}\p{N} _.-]{1,24}$/u.test(nickname))
        fail("Nickname non valido");
      if (r2.name_filter !== false && inappropriateName(nickname))
        fail("Questo nickname non \xE8 consentito. Scegline un altro.");
      if (Object.values(r2.players).some(
        (x) => x.nickname.toLowerCase() === nickname.toLowerCase()
      ))
        fail("Nickname gi\xE0 utilizzato");
      const selfie = p.avatar === "selfie" && typeof p.selfie === "string" && p.selfie.length <= SELFIE_MAX && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(p.selfie);
      const avatar = selfie ? "selfie" : AVATARS.includes(p.avatar) ? p.avatar : AVATARS[Object.keys(r2.players).length % AVATARS.length];
      r2.players[s.id] = { user_id: s.id, nickname, score: 0, avatar };
      if (selfie) {
        this.put("selfie", r2.id + ":" + s.id, { room: r2.id, user_id: s.id, data: p.selfie, expires: now + 432e5 });
        r2.selfies = true;
      }
      this.recordPoll(r2, s.id, now);
      r2.revision++;
      this.put("room", r2.id, r2);
      this.changed.add(r2.id);
      return { id: r2.id };
    }
    if (action === "feedback_list") {
      requireAdmin();
      return { feedback: this.newest("feedback").slice(0, 200) };
    }
    const r = this.get("room", p.room_id ?? p.room);
    if (!this.readable(s, r)) fail("Stanza non accessibile");
    if (action === "feedback") return this.feedbackAction(s, r, p, now);
    if (action === "avatars") {
      return { avatars: Object.fromEntries(this.all("selfie").filter((x) => x.room === r.id && r.players[x.user_id]).map((x) => [x.user_id, x.data])) };
    }
    if (action === "state") {
      const becameActive = isVault(r) && !(r.polling?.[s.id] > now - POLL_PRESENCE_MS);
      if (this.recordPoll(r, s.id, now)) {
        this.put("room", r.id, r);
        if (becameActive) this.changed.add(r.id);
      }
      return this.snapshot(s, r);
    }
    if (action === "card") {
      if (!this.control(s, r) || quizOf(r) !== "pokemon" || !r.round || ["clues", "price"].includes(r.manche))
        fail("Solo il conduttore pu\xF2 vedere la carta");
      return { asset: quiz_default.cards[r.order[r.round - 1]].opaque };
    }
    if (action === "bonus") return this.bonusAction(s, r, p, now);
    if (action === "answer") {
      if (!r.players[s.id]) fail("Solo giocatori");
      if (p.round !== r.round || (isVault(r) || isTimeline(r) || isPuzzle(r) || isIdentikit(r) || isShades(r) || isSushi(r) || isFlashback(r) || isPunti(r) || isMusic(r) || isCartolina(r) || p.manche === 3) && p.manche !== r.manche) fail("Domanda non pi\xF9 attuale");
      const answer = r.answers[s.id] || {
        attempts: 0,
        done: false,
        points: 0,
        requests: {}
      };
      if (typeof p.request_id !== "string" || !/^[0-9a-f-]{36}$/i.test(p.request_id))
        fail("Identificativo richiesta necessario");
      if (isVault(r)) {
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(p.request_id))
          fail("Identificativo richiesta non valido");
        if (!validGuess(p.answer)) fail("Inserisci un intero da 1 a 99.999.999", 400);
        const receipt = answer.requests[p.request_id];
        if (receipt) {
          if (receipt.choice !== p.answer) fail("La richiesta contiene una stima diversa");
          return receipt;
        }
        if (answer.done) fail("Risposta gi\xE0 bloccata");
        if (r.phase !== "question" || now < r.starts_at || now >= r.deadline) fail("Risposte chiuse o timer in pausa");
        const result2 = { done: true, choice: p.answer };
        r.answers[s.id] = { ...result2, requests: { [p.request_id]: result2 } };
        this.recordPoll(r, s.id, now);
        if (!this.settle(r, false, now)) {
          r.revision++;
          this.put("room", r.id, r);
        }
        this.changed.add(r.id);
        return result2;
      }
      if (answer.requests[p.request_id]) return answer.requests[p.request_id];
      if (r.phase !== "question" || now < r.starts_at || now >= r.deadline)
        fail("Risposte chiuse o timer in pausa");
      if (isMusic(r)) {
        const song = this.question(r), { step, open } = musicStep(roundDuration(r) - (r.deadline - now), song);
        if (!open) fail("Aspetta il prossimo strumento");
        if (answer.done) fail("Hai gi\xE0 indovinato questa canzone");
        if (answer.guesses?.[step] !== void 0) fail("Hai gi\xE0 risposto per questo strumento");
        if (typeof p.answer !== "string" || !p.answer.trim() || p.answer.length > 200) fail("Scegli una canzone dall'elenco", 400);
        const ok = musicTitleOk(p.answer, song.title), result2 = { ok, step };
        r.answers[s.id] = { ...answer, guesses: { ...answer.guesses, [step]: ok }, ...ok ? { done: true, step, points: musicPoints(step) } : {}, requests: { ...answer.requests, [p.request_id]: result2 } };
        this.recordPoll(r, s.id, now);
        r.revision++;
        this.settle(r);
        this.put("room", r.id, r);
        this.changed.add(r.id);
        return result2;
      }
      if (isCartolina(r)) {
        const f = this.question(r), g = p.answer || {};
        // Annulla: la risposta torna modificabile, ma resta valida se il tempo scade prima di un nuovo invio
        if (p.undo === true) r.answers[s.id] = { ...answer, done: false, requests: { ...answer.requests, [p.request_id]: { done: false } } };
        else {
          if (!Number.isInteger(g.year) || g.year < CARTOLINA_YEARS[0] || g.year > CARTOLINA_YEARS[1]) fail("Anno non valido");
          const pin = g.lat != null || g.lon != null;
          if (pin && !(Number.isFinite(g.lat) && Number.isFinite(g.lon) && Math.abs(g.lat) <= 90 && Math.abs(g.lon) <= 180)) fail("Pin non valido");
          const choice = { year: g.year, lat: pin ? g.lat : null, lon: pin ? g.lon : null };
          r.answers[s.id] = { ...answer, done: true, choice, points: cartolinaScore(choice, f).pts, requests: { ...answer.requests, [p.request_id]: { done: true } } };
        }
        this.recordPoll(r, s.id, now);
        r.revision++;
        this.settle(r);
        this.put("room", r.id, r);
        this.changed.add(r.id);
        return { done: r.answers[s.id].done };
      }
      if (isPunti(r)) {
        const q = this.question(r);
        // Annulla: la risposta torna modificabile, ma resta valida se il tempo scade prima di un nuovo invio
        if (p.undo === true) r.answers[s.id] = { ...answer, done: false, requests: { ...answer.requests, [p.request_id]: { done: false } } };
        else {
          if (typeof p.answer !== "number" || !(p.answer >= q.min * 0.999 && p.answer <= q.max * 1.001)) fail("Misura non valida");
          const points = puntiScore(p.answer, PUNTI_SHAPES[PUNTI_PAIRS[q.p][1]].m);
          r.answers[s.id] = { ...answer, done: true, choice: p.answer, points, requests: { ...answer.requests, [p.request_id]: { done: true } } };
        }
        this.recordPoll(r, s.id, now);
        r.revision++;
        this.settle(r);
        this.put("room", r.id, r);
        this.changed.add(r.id);
        return { done: r.answers[s.id].done };
      }
      if (answer.done) fail("Hai gi\xE0 completato questa domanda");
      if (r.manche === "price") {
        if (!["higher", "lower"].includes(p.answer)) fail("Scegli HIGHER o LOWER");
        const result2 = { done: true, choice: p.answer };
        r.answers[s.id] = {
          ...result2,
          requests: { [p.request_id]: result2 }
        };
        r.revision++;
        this.settle(r);
        this.put("room", r.id, r);
        this.changed.add(r.id);
        return result2;
      }
      if (isChronology(r)) {
        const items = this.question(r).items;
        if (!Array.isArray(p.answer) || p.answer.length !== items.length || new Set(p.answer).size !== items.length || !items.every(({ id }) => p.answer.includes(id))) fail("Ordina tutti e quattro gli elementi");
        const points = correctChronology(items).reduce((sum, id, index) => sum + (p.answer[index] === id ? chronologyPoints(r) : 0), 0);
        const result2 = { done: true, choice: p.answer };
        r.answers[s.id] = { ...result2, points, requests: { [p.request_id]: result2 } };
        this.recordPoll(r, s.id, now);
        r.revision++;
        this.settle(r);
        this.put("room", r.id, r);
        this.changed.add(r.id);
        return result2;
      }
      if (isMeadow(r)) {
        const items = this.question(r).items;
        if (!Array.isArray(p.answer) || p.answer.length > items.length || new Set(p.answer).size !== p.answer.length || !p.answer.every((id) => items.some((item) => item.id === id))) fail("Selezione non valida");
        const result2 = { done: true, choice: p.answer };
        const fastest = meadowPerfect(items, p.answer) && !Object.values(r.answers).some((a2) => a2.fastest);
        r.answers[s.id] = {
          ...result2,
          points: meadowPoints(items, p.answer) + (fastest ? MEADOW_FASTEST_BONUS : 0),
          ...fastest ? { fastest: true } : {},
          requests: { [p.request_id]: result2 }
        };
        this.recordPoll(r, s.id, now);
        r.revision++;
        this.settle(r);
        this.put("room", r.id, r);
        this.changed.add(r.id);
        return result2;
      }
      if (isFlashback(r)) {
        if (!validYear(p.answer)) fail(`Scegli un anno dal ${FLASHBACK_MIN_YEAR} a oggi`);
        const points = flashbackScore(p.answer, flashbackYear(this.question(r)));
        const result2 = { done: true };
        r.answers[s.id] = { ...answer, done: true, choice: p.answer, points, requests: { [p.request_id]: result2 } };
        this.recordPoll(r, s.id, now);
        r.revision++;
        this.settle(r);
        this.put("room", r.id, r);
        this.changed.add(r.id);
        return result2;
      }
      if (isSushi(r)) {
        const receipt = answer.requests[p.request_id];
        if (receipt) return receipt;
        if (r.phase !== "question" || now < r.starts_at || now >= r.deadline) fail("Il nastro \xE8 fermo");
        if (answer.done) fail("Hai gi\xE0 servito tutti i tavoli");
        if (answer.last && now - answer.last < 150) fail("Piano, chef!", 429);
        if (!Number.isInteger(p.answer?.plate)) fail("Piatto non valido", 400);
        const served = sushiServe(this.question(r), p.answer.plate, p.answer.table, answer, now);
        if (served.error) fail(served.error, 400);
        Object.assign(answer, served.a, { last: now });
        const result2 = { ...served.out, total: answer.points, done: !!answer.done };
        const keys2 = Object.keys(answer.requests);
        if (keys2.length >= 20) delete answer.requests[keys2[0]];
        answer.requests[p.request_id] = result2;
        r.answers[s.id] = answer;
        if (r.sushi_feed?.round !== r.round) r.sushi_feed = { round: r.round, items: [], count: 0 };
        r.sushi_feed.count++;
        r.sushi_feed.items = [...r.sushi_feed.items, { n: r.sushi_feed.count, nickname: r.players[s.id].nickname, t: served.out.result === "wasabi" ? -1 : p.answer.table, result: served.out.result, points: served.out.points || 0 }].slice(-12);
        this.recordPoll(r, s.id, now);
        r.revision++;
        this.settle(r);
        this.put("room", r.id, r);
        this.changed.add(r.id);
        return result2;
      }
      if (isShades(r)) {
        if (!validHsv(p.answer)) fail("Colore non valido");
        const choice = { h: p.answer.h, s: p.answer.s, v: p.answer.v };
        const { accuracy, points } = shadesScore(choice, this.question(r).color);
        const result2 = { done: true };
        r.answers[s.id] = { ...answer, done: true, choice, accuracy, points, requests: { [p.request_id]: result2 } };
        this.recordPoll(r, s.id, now);
        r.revision++;
        this.settle(r);
        this.put("room", r.id, r);
        this.changed.add(r.id);
        return result2;
      }
      if (isIdentikit(r)) {
        if (typeof p.answer !== "string" || p.answer.trim().length < 1 || p.answer.length > 80) fail("Scrivi un nome (massimo 80 caratteri)");
        if (answer.last && now - answer.last < 250) fail("Attendi prima di riprovare", 429);
        const clues = identikitClues(r, Math.max(0, r.deadline - now), false);
        Object.assign(answer, identikitAnswer(p.answer, this.question(r), clues, Object.values(r.answers).some((a2) => a2.first), answer), { last: now });
        if (answer.result === "correct") {
          answer.at = now;
          r.identikit_log ??= [];
          r.identikit_log[r.round - 1] = { ...r.identikit_log[r.round - 1], [s.id]: { clues, lives: IDENTIKIT_LIVES - answer.attempts } };
        }
        const result2 = { result: answer.result, points: answer.points, attempts: answer.attempts, quasi: answer.quasi, done: answer.done, ...answer.first ? { first: true } : {} };
        const keys2 = Object.keys(answer.requests);
        if (keys2.length >= 20) delete answer.requests[keys2[0]];
        answer.requests[p.request_id] = result2;
        r.answers[s.id] = answer;
        this.recordPoll(r, s.id, now);
        r.revision++;
        this.settle(r);
        this.put("room", r.id, r);
        this.changed.add(r.id);
        return result2;
      }
      if (isPuzzle(r)) {
        if (typeof p.answer !== "string" || p.answer.trim().length < 1 || p.answer.length > 80) fail("Scrivi una risposta (massimo 80 caratteri)");
        if (answer.last && now - answer.last < 250) fail("Attendi prima di riprovare", 429);
        answer.last = now;
        const item = this.question(r);
        const out = puzzleAnswer(p.answer, item, r.deadline - now, Object.values(r.answers).some((a2) => a2.first), answer);
        answer.result = out.result;
        answer.points = out.points;
        answer.attempts = out.attempts;
        answer.done = out.done;
        if (out.first) answer.first = true;
        const result2 = { result: answer.result, points: answer.points, attempts: answer.attempts, done: answer.done, ...answer.first ? { first: true } : {} };
        const keys2 = Object.keys(answer.requests);
        if (keys2.length >= 20) delete answer.requests[keys2[0]];
        answer.requests[p.request_id] = result2;
        r.answers[s.id] = answer;
        this.recordPoll(r, s.id, now);
        r.revision++;
        this.settle(r);
        this.put("room", r.id, r);
        this.changed.add(r.id);
        return result2;
      }
      if (quizOf(r) === "culture") {
        if (!cultureStage(r)) fail("Manche non disponibile");
        const [first, second] = this.question(r);
        const correct = second.population > first.population ? second : first;
        if (![first.id, second.id].includes(p.answer)) fail("Scegli una nazione");
        const result2 = { done: true, result: p.answer === correct.id ? "correct" : "wrong", choice: p.answer, points: p.answer === correct.id ? Math.ceil(Math.min(15e3, r.deadline - now) / 1e3) * 10 : 0 };
        r.answers[s.id] = { ...result2, requests: { [p.request_id]: result2 } };
        r.revision++;
        this.settle(r);
        this.put("room", r.id, r);
        this.changed.add(r.id);
        return result2;
      }
      if (typeof p.answer !== "string" || p.answer.length < 1 || p.answer.length > 80)
        fail("Inserisci un nome (massimo 80 caratteri)");
      if (answer.last && now - answer.last < 250)
        fail("Attendi prima di riprovare", 429);
      answer.last = now;
      const resolved = resolveName(p.answer);
      let result;
      if (!resolved) result = { result: "invalid" };
      else {
        if (resolved === normalize(this.question(r).canonical || this.question(r).name)) {
          answer.done = true;
          answer.points = Math.ceil(Math.min(3e4, r.deadline - now) / 1e3) * 10;
          answer.result = "correct";
        } else {
          answer.attempts++;
          answer.done = answer.attempts >= 3;
          answer.result = "wrong";
        }
        result = {
          result: answer.result,
          points: answer.points,
          attempts: answer.attempts,
          done: answer.done
        };
      }
      const keys = Object.keys(answer.requests);
      if (keys.length >= 20) delete answer.requests[keys[0]];
      answer.requests[p.request_id] = result;
      r.answers[s.id] = answer;
      r.revision++;
      this.settle(r);
      this.put("room", r.id, r);
      this.changed.add(r.id);
      return result;
    }
    if (action === "command") {
      if (!this.control(s, r))
        fail("Privilegi Host assenti, scaduti o revocati");
      const c = p.command;
      if (c === "advance") {
        const target = p.manche === 2 && Number.isInteger(p.round) ? p.round : 0;
        if (!target || quizOf(r) !== "culture") fail("Comando non disponibile");
        if (isChronology(r) && r.round === target && r.phase === "reveal" && r.chronology_view === "solution") {
          r.chronology_view = "ranking";
          r.remaining_ms = CHRONOLOGY_RANKING;
          r.deadline = now + CHRONOLOGY_RANKING;
          r.revision++;
          this.put("room", r.id, r);
          this.changed.add(r.id);
          return { ok: true };
        }
        const done = r.phase === "finished" || r.manche > 2 || r.manche === 2 && (r.round > target || r.round === target && r.chronology_view === "ranking");
        if (done) return { ok: true, unchanged: true };
        fail("Comando non disponibile");
      }
      // durante il bonus i pulsanti dell'Host non fanno niente (niente messaggio d'errore che resta dopo)
      if (r.bonus && c === "skip_round") {
        for (const [id, cost] of bonusRefunds(r.bonus)) if (r.players[id]) addPoints(r, id, cost);
        Object.assign(r.bonus, { result: r.bonus.result ?? {}, fastest: r.bonus.fastest ?? {}, end: now });
        this.settleBonus(r, now);
        this.changed.add(r.id);
        return { ok: true };
      }
      if (r.bonus && c !== "end") return { ok: true, unchanged: true };
      if (p.revision !== r.revision) fail("Stato cambiato: riprova");
      if (isVault(r) && c === "next" && r.phase !== "intro" && (r.phase !== "reveal" || r.deadline - now > VAULT_REVEAL - VAULT_NEXT))
        fail("Attendi la fine della rivelazione");
      if (["start", "next"].includes(c) && quizOf(r) === "culture" && !cultureStage(r)) fail("Manche non disponibile");
      if (["question", "paused", "reveal"].includes(r.phase) && (quizOf(r) === "pokemon" && (c === "skip_to_clues" && r.round >= 1 && r.round < 7 || c === "skip_to_price" && r.manche === "clues"))) {
        this.settle(r, true);
        if (c === "skip_to_clues") this.beginClues(r);
        else this.beginPrice(r);
      } else if (c === "skip_round" && ["question", "paused", "reveal"].includes(r.phase)) {
        this.settle(r, true);
        delete r.paused_from;
        this.advanceRound(r, now);
      } else if (c === "start" && r.phase === "lobby" || c === "next" && r.phase === "reveal" && !isTimeline(r) || c === "next" && r.phase === "intro") {
        if (!Object.keys(r.players).length) fail("Attendi un giocatore");
        this.advanceRound(r, now);
      } else if (c === "pause" && (r.phase === "question" && (isVault(r) || isTimeline(r) || now >= r.starts_at) || quizOf(r) === "culture" && r.phase === "reveal" && now < r.deadline)) {
        r.remaining_ms = Math.max(0, r.deadline - now);
        if (quizOf(r) === "culture") r.paused_from = r.phase;
        r.phase = "paused";
      } else if (c === "resume" && r.phase === "paused") {
        r.phase = r.paused_from || "question";
        r.deadline = now + r.remaining_ms;
        if (r.phase === "question" && (isVault(r) || isTimeline(r) && r.remaining_ms > roundDuration(r))) {
          r.starts_at = r.deadline - roundDuration(r);
        }
        delete r.paused_from;
      } else if (c === "end" && r.phase !== "finished") {
        delete r.bonus;
        if (isVault(r) && !r.vaultResult) {
          r.answers = {};
          r.settled = r.round;
        } else this.settle(r, true);
        r.phase = "finished";
        r.finished_at = now;
        if (isVault(r)) delete r.paused_from;
      } else if (c === "skip_show" && r.phase === "finished") {
        r.ended_at ??= r.finished_at;
        r.finished_at = now - 6e5; // i telefoni saltano alla fine dello show della classifica
      } else fail("Comando non disponibile");
      r.revision++;
      this.put("room", r.id, r);
      this.changed.add(r.id);
      return { ok: true };
    }
    fail("Operazione non disponibile", 400);
  }
  // Telefono: compra una carta (pick: 50/100/150/200, 0 = passo) o risponde (choice: 0-3)
  // Questionario di fine quiz: una risposta per giocatore e stanza (se la rimanda, sovrascrive)
  feedbackAction(s, r, p, now) {
    const player = r.players[s.id];
    if (!player) fail("Solo giocatori");
    if (r.phase !== "finished") fail("Partita non ancora finita");
    const played = new Set(this.manchePlayed(r).map((m) => m.id)), manche = {};
    if (!p.manche || typeof p.manche !== "object" || Array.isArray(p.manche)) fail("Dati non validi", 400);
    for (const [id, v] of Object.entries(p.manche)) {
      if (!played.has(id) || !v || typeof v !== "object") fail("Manche non valida", 400);
      if (!["tanto", "poco", "giusto"].includes(v.duration)) fail("Durata non valida", 400);
      if (![true, false, null, void 0].includes(v.like)) fail("Voto non valido", 400);
      manche[id] = { duration: v.duration, like: v.like ?? null };
    }
    const text = (t) => {
      if (t !== void 0 && typeof t !== "string") fail("Testo non valido", 400);
      return (t || "").trim().slice(0, 1e3);
    };
    const id = r.id + ":" + s.id;
    const isNew = !this.get("feedback", id);
    this.put("feedback", id, { id, room_id: r.id, room_code: r.code, quiz: quizOf(r), finished_at: r.ended_at ?? r.finished_at ?? null, nickname: player.nickname, user_id: s.id, created_at: now, manche, improve: text(p.improve), propose: text(p.propose) });
    // la pulizia legge tutti i feedback: la facciamo ogni 50 risposte nuove, non a ogni invio
    if (isNew && (this.feedbackWrites = (this.feedbackWrites || 0) + 1) % 50 === 0) this.keepNewest("feedback", 2e3);
    return { ok: true };
  }
  bonusAction(s, r, p, now) {
    const b = r.bonus, player = r.players[s.id];
    if (!b || !player) fail("Il round bonus non è attivo");
    const others = this.chronologyParticipants(r);
    if ("pick" in p) {
      const cost = p.pick;
      if (cost !== 0 && !BONUS_COSTS.includes(cost)) fail("Carta non valida");
      if (now < b.at + b.intro_ms || b.costs) fail("Il negozio è chiuso");
      if (s.id in b.picks) fail("Hai già scelto");
      if (cost > player.score) fail("Non hai abbastanza punti");
      b.picks[s.id] = cost;
      if (cost) addPoints(r, s.id, -cost);
      // tutti hanno scelto: il negozio chiude subito
      if (others.every((id) => id in b.picks)) b.shop_end = Math.min(b.shop_end, now + 1200);
    } else {
      const choice = p.choice, cost = b.picks[s.id];
      if (!Number.isInteger(choice) || choice < 0 || choice > 3) fail("Risposta non valida");
      if (!cost) fail("Non hai comprato una carta");
      if (!b.costs || now < bonusAskStart(b) || now >= b.ask_end || b.result) fail("Tempo scaduto");
      if (b.answers[s.id]) fail("Hai già risposto");
      b.answers[s.id] = { choice, at: now };
      const brave = Object.keys(b.picks).filter((id) => b.picks[id]);
      if (brave.every((id) => b.answers[id] || !others.includes(id))) b.ask_end = Math.min(b.ask_end, now + 1200);
    }
    r.revision++;
    this.put("room", r.id, r);
    this.changed.add(r.id);
    return { ok: true };
  }
  async alarm() {
    return this.ctx.blockConcurrencyWhile(async () => {
      this.dropSelfies(Date.now());
      for (const r of this.all("room")) {
        const changed = this.settle(r);
        if (changed) await this.broadcast(r.id);
      }
      await this.schedule();
    });
  }
  webSocketMessage(ws) {
    ws.close(1008, "Usa le API per le operazioni");
  }
  async webSocketClose(ws) {
    const { room } = ws.deserializeAttachment();
    ws.close(1e3);
    await this.handleDisconnect(room);
  }
  async webSocketError(ws) {
    const { room } = ws.deserializeAttachment();
    ws.close(1011, "Riconnetti");
    await this.handleDisconnect(room);
  }
  async handleDisconnect(room) {
    await this.ctx.blockConcurrencyWhile(async () => {
      const r = this.get("room", room);
      const changed = r && (isTimeline(r) || isPuzzle(r) || isIdentikit(r) || isShades(r) || isSushi(r) || isFlashback(r) || isPunti(r) || isMusic(r) || isCartolina(r)) && this.settle(r);
      await this.broadcast(room);
      if (changed) await this.schedule();
    });
  }
};
export {
  Goku,
  bonusDb,
  bonusPayout,
  bonusRefunds,
  drawBonus,
  BONUS_FALLBACK,
  addPoints,
  albumMatch,
  identikitAnswer,
  identikitNear,
  identikitPoints,
  identikitBadges,
  drawIdentikit,
  IDENTIKIT_VIPS,
  inappropriateName,
  shadesScore,
  SUSHI_TABLES,
  drawSushi,
  sushiServe,
  sushiBest,
  flashbackScore,
  puntiScore,
  drawPunti,
  PUNTI_SHAPES,
  MUSIC_SONGS,
  drawMusic,
  musicDuration,
  musicPoints,
  musicStep,
  musicTitleOk,
  PUNTI_PAIRS,
  CARTOLINA_PHOTOS,
  cartolinaScore,
  drawCartolina,
  PUZZLE_IMAGES,
  puzzleAnswer,
  museoTitle,
  museoArtist,
  flashbackNews,
  drawFlashback,
  index_default as default
};
//# sourceMappingURL=index.js.map
