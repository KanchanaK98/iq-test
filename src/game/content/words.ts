/**
 * Word groups for "odd one out". Three words come from one group and the odd one from another.
 * Easy mixes distant themes. Medium and Hard stay inside one theme.
 * When you add words: avoid any word with a second meaning that fits another group in its theme.
 */
export type Theme = Record<string, string[]>

export const THEMES: Theme[] = [
  {
    birds: ['eagle', 'robin', 'owl', 'crow', 'sparrow', 'parrot', 'pigeon', 'finch', 'pelican', 'heron'],
    insects: ['beetle', 'moth', 'wasp', 'bee', 'butterfly', 'dragonfly', 'ladybird', 'earwig', 'grasshopper'],
    fish: ['trout', 'salmon', 'tuna', 'cod', 'herring', 'haddock', 'mackerel', 'sardine', 'halibut', 'carp'],
    mammals: ['horse', 'rabbit', 'tiger', 'goat', 'fox', 'deer', 'otter', 'badger', 'camel', 'squirrel'],
  },
  {
    'string instruments': ['violin', 'cello', 'guitar', 'harp', 'banjo', 'ukulele', 'lute', 'mandolin'],
    'wind instruments': ['flute', 'trumpet', 'clarinet', 'oboe', 'trombone', 'saxophone', 'tuba', 'bassoon', 'piccolo'],
    'percussion instruments': ['drum', 'gong', 'cymbal', 'tambourine', 'xylophone', 'maracas', 'castanets', 'bongos'],
  },
  {
    // None grow on trees that share their name: "cherry" would also fit with the trees below.
    fruits: ['banana', 'grape', 'strawberry', 'raspberry', 'blueberry', 'melon', 'pineapple', 'blackcurrant'],
    vegetables: ['carrot', 'cabbage', 'onion', 'spinach', 'broccoli', 'leek', 'celery', 'turnip', 'cauliflower', 'radish'],
    drinks: ['tea', 'coffee', 'milk', 'juice', 'lemonade', 'cocoa', 'smoothie', 'cola'],
  },
  {
    furniture: ['chair', 'sofa', 'wardrobe', 'table', 'bookcase', 'stool', 'desk', 'armchair', 'cupboard'],
    'kitchen tools': [
      'whisk', 'ladle', 'spatula', 'grater', 'sieve', 'peeler',
      'rolling pin', 'colander', 'tongs', 'corkscrew',
    ],
    clothes: ['shirt', 'jacket', 'scarf', 'jumper', 'coat', 'skirt', 'dress', 'trousers', 'cardigan', 'blouse'],
  },
  {
    'road vehicles': ['bus', 'truck', 'taxi', 'van', 'motorbike', 'car', 'ambulance', 'minibus', 'scooter'],
    boats: ['canoe', 'ferry', 'yacht', 'raft', 'kayak', 'dinghy', 'gondola', 'speedboat', 'tugboat', 'catamaran'],
    aircraft: ['glider', 'helicopter', 'jet', 'airliner', 'biplane', 'airship', 'hot-air balloon', 'microlight'],
  },
  {
    trees: ['oak', 'birch', 'maple', 'willow', 'elm', 'beech', 'sycamore', 'poplar', 'cedar', 'yew'],
    flowers: ['tulip', 'daisy', 'orchid', 'lily', 'poppy', 'daffodil', 'rose', 'carnation', 'marigold', 'sunflower'],
    herbs: ['basil', 'thyme', 'mint', 'parsley', 'oregano', 'dill', 'tarragon', 'sage', 'coriander'],
  },
  {
    sports: ['tennis', 'hockey', 'rugby', 'netball', 'badminton', 'football'],
    dances: ['waltz', 'rumba', 'ballet', 'polka', 'foxtrot', 'flamenco'],
    'table games': ['chess', 'draughts', 'ludo', 'backgammon', 'dominoes'],
  },
  {
    jobs: ['plumber', 'dentist', 'baker', 'nurse', 'farmer', 'electrician'],
    'family members': ['aunt', 'uncle', 'cousin', 'nephew', 'niece', 'grandfather'],
    feelings: ['anger', 'joy', 'fear', 'envy', 'surprise', 'sadness'],
  },
  {
    buildings: ['cottage', 'castle', 'bungalow', 'skyscraper', 'palace', 'barn'],
    'things in a pencil case': ['pencil', 'eraser', 'highlighter', 'crayon', 'glue stick'],
    weather: ['fog', 'hail', 'thunder', 'drizzle', 'snow', 'sleet'],
  },
]

export const HARD_THEMES: Theme[] = [
  {
    planets: ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Neptune', 'Uranus'],
    moons: ['Titan', 'Europa', 'Ganymede', 'Callisto', 'Phobos', 'Io', 'Triton', 'Rhea', 'Deimos'],
  },
  {
    'pure metals': ['iron', 'copper', 'tin', 'zinc', 'nickel', 'silver', 'aluminium', 'titanium', 'platinum'],
    'metal mixtures (alloys)': ['bronze', 'brass', 'steel', 'pewter', 'electrum', 'solder', 'nichrome'],
    gases: ['oxygen', 'helium', 'neon', 'argon', 'hydrogen', 'nitrogen', 'krypton', 'chlorine', 'xenon'],
  },
  {
    bones: ['femur', 'tibia', 'skull', 'rib', 'pelvis', 'fibula', 'sternum', 'clavicle'],
    // No heart here: it is also a muscle.
    organs: ['liver', 'gallbladder', 'kidney', 'lung', 'stomach', 'spleen', 'pancreas', 'bladder', 'brain'],
    muscles: ['biceps', 'triceps', 'hamstring', 'quadriceps', 'deltoid', 'trapezius', 'gluteus'],
  },
  {
    'capital cities': ['Paris', 'Rome', 'Cairo', 'Tokyo', 'Lima', 'Oslo', 'Madrid', 'Athens', 'Nairobi', 'Vienna'],
    countries: ['Kenya', 'Peru', 'Japan', 'Norway', 'Egypt', 'Canada', 'Brazil', 'India', 'Greece', 'Chile'],
    rivers: ['Nile', 'Amazon', 'Danube', 'Thames', 'Ganges', 'Rhine', 'Seine', 'Volga', 'Mekong', 'Zambezi'],
  },
  {
    'solid (3D) shapes': ['sphere', 'cube', 'cone', 'cylinder', 'pyramid', 'cuboid', 'prism', 'tetrahedron', 'hemisphere'],
    'flat (2D) shapes': [
      'triangle', 'square', 'pentagon', 'hexagon', 'octagon',
      'rhombus', 'trapezium', 'parallelogram',
    ],
  },
  {
    'kinds of word': ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'conjunction'],
    'punctuation marks': ['comma', 'colon', 'apostrophe', 'hyphen', 'semicolon', 'bracket'],
    'kinds of writing': ['novel', 'poem', 'diary', 'essay', 'biography', 'fable'],
  },
  {
    languages: ['Spanish', 'Arabic', 'Hindi', 'Welsh', 'Swahili', 'Finnish'],
    continents: ['Asia', 'Africa', 'Europe', 'Antarctica', 'Oceania'],
    mountains: ['Everest', 'Kilimanjaro', 'Fuji', 'Etna', 'Ben Nevis', 'Olympus'],
  },
]
