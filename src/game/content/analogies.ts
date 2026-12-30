import type { Level } from '../types'

export interface Relation {
  /** Finishes the sentence "The second word is ...". */
  link: string
  /** First word, second word, and a tempting word that is connected but has the wrong link. */
  pairs: [first: string, second: string, lure: string][]
}

/**
 * Wrong options are the lure plus second words from other pairs in the same relation.
 * When you add a pair, check that its first word does not also fit another pair's second word.
 */
export const RELATIONS: Record<Level, Relation[]> = {
  easy: [
    {
      link: 'what the first grows up to be',
      pairs: [
        ['puppy', 'dog', 'bone'], ['kitten', 'cat', 'whiskers'], ['calf', 'cow', 'grass'], ['foal', 'horse', 'saddle'],
        ['lamb', 'sheep', 'wool'], ['duckling', 'duck', 'pond'], ['piglet', 'pig', 'mud'], ['tadpole', 'frog', 'puddle'],
        ['caterpillar', 'butterfly', 'leaf'],
        ['acorn', 'oak', 'squirrel'], ['fawn', 'deer', 'forest'],
        ['gosling', 'goose', 'pond'], ['boy', 'man', 'toy'], ['girl', 'woman', 'bike'], ['joey', 'kangaroo', 'pouch'],
        ['owlet', 'owl', 'night'],
      ],
    },
    {
      link: 'the opposite of the first',
      pairs: [
        ['hot', 'cold', 'warm'], ['up', 'down', 'above'], ['big', 'small', 'huge'], ['fast', 'slow', 'quick'],
        ['day', 'night', 'sun'], ['open', 'closed', 'door'], ['full', 'empty', 'whole'], ['happy', 'sad', 'glad'],
        ['early', 'late', 'soon'], ['loud', 'quiet', 'noisy'],
        ['heavy', 'light', 'weight'], ['young', 'old', 'child'], ['clean', 'dirty', 'soap'], ['push', 'pull', 'door'],
        ['left', 'right', 'hand'], ['win', 'lose', 'prize'], ['thick', 'thin', 'wide'], ['strong', 'weak', 'muscle'],
        ['wet', 'dry', 'rain'], ['buy', 'sell', 'shop'], ['float', 'sink', 'boat'], ['start', 'finish', 'race'],
      ],
    },
    {
      link: 'the home of the first',
      pairs: [
        ['bird', 'nest', 'wing'], ['spider', 'web', 'leg'], ['rabbit', 'burrow', 'carrot'],
        ['horse', 'stable', 'saddle'], ['bear', 'den', 'fur'], ['pig', 'sty', 'tail'], ['king', 'palace', 'crown'],
        ['dog', 'kennel', 'bone'], ['snail', 'shell', 'slime'], ['monk', 'monastery', 'robe'],
        ['camper', 'tent', 'campfire'],
      ],
    },
    {
      link: 'what you do with the first',
      pairs: [
        ['pen', 'write', 'ink'], ['broom', 'sweep', 'floor'], ['oven', 'bake', 'kitchen'], ['shovel', 'dig', 'soil'],
        ['needle', 'sew', 'haystack'], ['knife', 'cut', 'fork'], ['ladder', 'climb', 'step'], ['kite', 'fly', 'string'],
        ['spoon', 'stir', 'bowl'], ['bed', 'sleep', 'pillow'], ['phone', 'call', 'screen'], ['soap', 'wash', 'bubble'],
        ['cup', 'drink', 'tea'], ['ball', 'throw', 'game'],
      ],
    },
    {
      link: 'the whole thing that the first is part of',
      pairs: [
        ['petal', 'flower', 'garden'], ['page', 'book', 'ink'], ['branch', 'tree', 'bird'], ['roof', 'house', 'rain'],
        ['finger', 'hand', 'ring'], ['sleeve', 'shirt', 'arm'], ['toe', 'foot', 'nail'], ['yolk', 'egg', 'hen'],
        ['sail', 'boat', 'wind'],
        ['pedal', 'bicycle', 'road'], ['tusk', 'elephant', 'jungle'], ['minute', 'hour', 'second'],
        ['eyelash', 'eye', 'tear'], ['player', 'team', 'goal'], ['slice', 'loaf', 'butter'], ['fin', 'fish', 'water'],
        ['string', 'guitar', 'song'],
      ],
    },
  ],
  medium: [
    {
      link: 'the place where the first works',
      pairs: [
        ['teacher', 'school', 'lesson'], ['chef', 'kitchen', 'recipe'], ['judge', 'courtroom', 'law'],
        ['pilot', 'cockpit', 'flight'], ['actor', 'stage', 'script'], ['scientist', 'laboratory', 'theory'],
        ['sailor', 'ship', 'wave'], ['cashier', 'shop', 'coin'], ['farmer', 'field', 'crop'],
        ['librarian', 'library', 'shelf'], ['mechanic', 'garage', 'spanner'], ['miner', 'mine', 'helmet'],
        ['priest', 'church', 'prayer'], ['zookeeper', 'zoo', 'lion'],
        ['lifeguard', 'beach', 'whistle'], ['curator', 'museum', 'statue'], ['blacksmith', 'forge', 'hammer'],
      ],
    },
    {
      link: 'the tool that the first works with',
      pairs: [
        ['painter', 'brush', 'gallery'], ['carpenter', 'chisel', 'wood'], ['photographer', 'camera', 'portrait'],
        ['surgeon', 'scalpel', 'patient'], ['gardener', 'rake', 'flower'], ['astronomer', 'telescope', 'star'],
        ['conductor', 'baton', 'orchestra'], ['archer', 'bow', 'target'],
        ['plumber', 'wrench', 'leak'], ['fisherman', 'rod', 'river'],
        ['rower', 'oar', 'lake'],
        ['fencer', 'sword', 'mask'],
      ],
    },
    {
      link: 'what the first measures',
      pairs: [
        ['clock', 'time', 'alarm'], ['thermometer', 'temperature', 'winter'], ['scales', 'weight', 'bathroom'],
        ['ruler', 'length', 'pencil'], ['speedometer', 'speed', 'car'], ['compass', 'direction', 'map'],
        ['barometer', 'pressure', 'cloud'], ['voltmeter', 'voltage', 'battery'],
        ['seismograph', 'earthquakes', 'volcano'],
        ['rain gauge', 'rainfall', 'umbrella'],
        ['Geiger counter', 'radiation', 'alarm'], ['ammeter', 'current', 'wire'],
      ],
    },
    {
      link: 'a group that the first belongs to',
      pairs: [
        ['wolf', 'pack', 'howl'], ['bee', 'swarm', 'honey'], ['bird', 'flock', 'feather'], ['fish', 'school', 'fin'],
        ['lion', 'pride', 'mane'], ['cow', 'herd', 'milk'], ['ship', 'fleet', 'anchor'], ['singer', 'choir', 'song'],
        ['soldier', 'army', 'rifle'], ['star', 'galaxy', 'telescope'],
        ['island', 'archipelago', 'palm tree'], ['mountain', 'range', 'snow'], ['grape', 'bunch', 'juice'],
        ['tree', 'forest', 'leaf'], ['juror', 'jury', 'judge'],
      ],
    },
    {
      link: 'what the first is made from',
      pairs: [
        ['cheese', 'milk', 'cracker'], ['paper', 'wood', 'pen'], ['glass', 'sand', 'window'],
        ['guacamole', 'avocados', 'dip'], ['popcorn', 'maize', 'cinema'], ['tofu', 'soybeans', 'bowl'],
        ['candle', 'wax', 'flame'], ['jumper', 'wool', 'winter'], ['hummus', 'chickpeas', 'spoon'],
        ['bread', 'flour', 'toaster'], ['tyre', 'rubber', 'road'], ['coin', 'metal', 'purse'],
        ['French fries', 'potatoes', 'salt'], ['ketchup', 'tomatoes', 'bottle'],
        ['sauerkraut', 'cabbage', 'jar'], ['marzipan', 'almonds', 'cake'], ['leather', 'animal hide', 'belt'],
        ['pottery', 'clay', 'shelf'],
      ],
    },
  ],
  hard: [
    {
      link: 'what the first studies',
      pairs: [
        ['botany', 'plants', 'garden'], ['astronomy', 'stars', 'telescope'], ['geology', 'rocks', 'hammer'],
        ['linguistics', 'language', 'dictionary'], ['entomology', 'insects', 'net'], ['meteorology', 'weather', 'umbrella'],
        ['ornithology', 'birds', 'feather'], ['cardiology', 'heart', 'surgeon'], ['dermatology', 'skin', 'soap'],
        ['neurology', 'nerves', 'helmet'],
        ['toxicology', 'poisons', 'bottle'], ['graphology', 'handwriting', 'ink'], ['numismatics', 'coins', 'purse'],
        ['criminology', 'crime', 'prison'], ['ophthalmology', 'eyes', 'glasses'],
        ['herpetology', 'reptiles', 'desert'], ['ichthyology', 'fish', 'aquarium'],
        ['genealogy', 'ancestors', 'wedding'],
      ],
    },
    {
      link: 'a much stronger version of the first',
      pairs: [
        ['warm', 'boiling', 'mild'], ['damp', 'soaked', 'dry'], ['tired', 'exhausted', 'rested'], ['big', 'enormous', 'tiny'],
        ['hungry', 'starving', 'full'], ['scared', 'terrified', 'brave'], ['like', 'adore', 'dislike'],
        ['breeze', 'gale', 'calm'], ['chilly', 'freezing', 'cosy'], ['angry', 'furious', 'peaceful'],
        ['funny', 'hilarious', 'serious'],
        ['small', 'microscopic', 'large'], ['bad', 'terrible', 'good'], ['happy', 'ecstatic', 'sad'],
        ['sad', 'heartbroken', 'cheerful'], ['pretty', 'gorgeous', 'plain'], ['interesting', 'fascinating', 'dull'],
        ['surprised', 'astonished', 'calm'], ['loud', 'deafening', 'quiet'], ['dislike', 'loathe', 'enjoy'],
        ['dirty', 'filthy', 'clean'],
      ],
    },
    {
      link: 'what is missing in the first',
      pairs: [
        ['baldness', 'hair', 'comb'], ['bankruptcy', 'money', 'office'], ['silence', 'sound', 'library'], ['darkness', 'light', 'night'],
        ['drought', 'rain', 'desert'], ['insomnia', 'sleep', 'pillow'], ['famine', 'food', 'farm'],
        ['ignorance', 'knowledge', 'exam'], ['anarchy', 'order', 'crowd'],
        ['loneliness', 'company', 'window'],
        ['boredom', 'interest', 'clock'], ['cowardice', 'courage', 'battle'], ['clumsiness', 'grace', 'vase'],
        ['amnesia', 'memory', 'hospital'], ['impatience', 'patience', 'queue'], ['laziness', 'effort', 'sofa'],

      ],
    },
    {
      link: 'what the first causes',
      pairs: [
        ['virus', 'illness', 'doctor'], ['spark', 'fire', 'smoke alarm'], ['joke', 'laughter', 'comedian'],
        ['practice', 'skill', 'coach'], ['downpour', 'flood', 'cloud'], ['gift', 'gratitude', 'ribbon'],
        ['danger', 'fear', 'safety'],
        ['sunshine', 'tan', 'cloud'],
        ['cut', 'bleeding', 'bandage'], ['mystery', 'curiosity', 'detective'],

      ],
    },
    {
      link: 'what the first is a symbol of',
      pairs: [
        ['crown', 'royalty', 'jewel'], ['scales', 'justice', 'kitchen'],
        ['four-leaf clover', 'luck', 'field'], ['owl', 'wisdom', 'feather'], ['handshake', 'agreement', 'finger'],
        ['fox', 'cunning', 'den'], ['snail', 'slowness', 'shell'], ['white flag', 'surrender', 'pole'],
        ['heart', 'love', 'blood'], ['laurel wreath', 'victory', 'garden'], ['hourglass', 'the passing of time', 'sand'],
        ['light bulb', 'ideas', 'lamp'], ['broken chain', 'freedom', 'metal'],
        ['mortarboard', 'graduation', 'cement'], ['piggy bank', 'savings', 'farm'], ['dog', 'loyalty', 'kennel'],
        ['bee', 'hard work', 'honey'],
      ],
    },
  ],
}
