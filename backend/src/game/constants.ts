export const WORD_DICTIONARY: Record<string, Record<string, [string, string][]>> = {
  general: {
    easy: [
      ['car','bicycle'], ['sun','moon'], ['tree','flower'], ['book','newspaper'],
      ['shoe','slipper'], ['door','window'], ['water','juice'], ['fire','smoke'],
      ['star','cloud'], ['road','bridge'], ['rain','snow'], ['phone','remote'],
      ['table','chair'], ['bed','sofa'], ['pen','pencil'], ['bag','box'],
      ['fan','ac'], ['light','lamp'], ['cup','glass'], ['plate','bowl']
    ],
    medium: [
      ['computer','typewriter'], ['ocean','lake'], ['guitar','drum'],
      ['mountain','valley'], ['wizard','knight'], ['clock','calendar'],
      ['bridge','road'], ['castle','palace'], ['forest','park'],
      ['island','desert'], ['rocket','airplane'], ['engine','wheel'],
      ['glasses','binoculars'], ['ladder','elevator'], ['camera','microscope'],
      ['battery','generator'], ['map','compass'], ['helmet','armor'],
      ['painting','photograph'], ['signal','noise']
    ],
    hard: [
      ['illusion','hallucination'], ['metaphor','allegory'], ['paradox','contradiction'],
      ['memory','cognition'], ['labyrinth','conundrum'], ['algorithm','heuristic'],
      ['philosophy','epistemology'], ['symphony','harmony'],
      ['renaissance','reformation'], ['silhouette','contour'],
      ['tapestry','collage'], ['entropy','chaos'], ['dimension','continuum'],
      ['axiom','theorem'], ['anomaly','irregularity'], ['abstract','concrete'],
      ['infinity','eternity'], ['perception','intuition'], ['logic','reasoning']
    ]
  },

  animals: {
    easy: [
      ['cat','rabbit'], ['cow','horse'], ['dog','wolf'],
      ['lion','tiger'], ['duck','chicken'], ['frog','fish'],
      ['snake','worm'], ['mouse','squirrel'], ['sheep','goat'],
      ['deer','horse'], ['pig','boar'], ['hen','rooster']
    ],
    medium: [
      ['elephant','hippo'], ['dolphin','shark'], ['penguin','duck'],
      ['kangaroo','deer'], ['giraffe','horse'], ['octopus','jellyfish'],
      ['monkey','lemur'], ['zebra','horse'], ['panda','bear'],
      ['rhino','hippo'], ['falcon','eagle'], ['owl','hawk'],
      ['crocodile','alligator'], ['seal','walrus']
    ],
    hard: [
      ['platypus','otter'], ['chameleon','gecko'], ['armadillo','turtle'],
      ['porcupine','hedgehog'], ['axolotl','salamander'], ['sloth','koala'],
      ['narwhal','beluga'], ['wolverine','badger'], ['echidna','porcupine'],
      ['lemur','tarsier'], ['ibis','crane'], ['antelope','gazelle'],
      ['meerkat','mongoose'], ['tapir','boar']
    ]
  },

  food: {
    easy: [
      ['apple','banana'], ['orange','mango'], ['pizza','sandwich'],
      ['bread','rice'], ['cheese','butter'], ['milk','juice'],
      ['egg','chicken'], ['cake','ice cream'], ['potato','tomato'],
      ['soup','noodles'], ['tea','coffee'], ['salt','sugar']
    ],
    medium: [
      ['burger','hotdog'], ['chocolate','cake'], ['strawberry','cherry'],
      ['pancake','waffle'], ['spaghetti','macaroni'], ['sushi','roll'],
      ['taco','wrap'], ['cookie','biscuit'], ['sausage','bacon'],
      ['lasagna','pasta'], ['dumpling','momo'], ['fried rice','biryani'],
      ['noodles','ramen'], ['curry','gravy']
    ],
    hard: [
      ['caviar','sushi'], ['tiramisu','cheesecake'], ['croissant','baguette'],
      ['macaron','éclair'], ['prosciutto','salami'], ['kombucha','kefir'],
      ['sourdough','rye'], ['bouillabaisse','bisque'], ['ratatouille','cassoulet'],
      ['tempura','katsu'], ['risotto','paella'], ['kimchi','sauerkraut'],
      ['gazpacho','soup'], ['aioli','mayonnaise']
    ]
  },

  locations: {
    easy: [
      ['house','hotel'], ['school','playground'], ['park','beach'],
      ['shop','market'], ['hospital','pharmacy'], ['farm','barn'],
      ['city','village'], ['bank','office'], ['pool','beach'],
      ['station','stop'], ['road','street']
    ],
    medium: [
      ['restaurant','cafe'], ['airport','bus station'], ['museum','library'],
      ['stadium','park'], ['factory','warehouse'], ['university','school'],
      ['cemetery','church'], ['desert','beach'], ['jungle','forest'],
      ['prison','police station'], ['mall','market'],
      ['harbor','port'], ['bridge','tunnel']
    ],
    hard: [
      ['sanctuary','temple'], ['observatory','planetarium'],
      ['mausoleum','tomb'], ['colosseum','amphitheater'],
      ['archipelago','peninsula'], ['monastery','convent'],
      ['metropolis','megalopolis'], ['chateau','villa'],
      ['catacombs','underground'], ['citadel','fortress'],
      ['embassy','consulate'], ['bazaar','marketplace']
    ]
  },

  abstract: {
    easy: [
      ['happy','sad'], ['fast','slow'], ['hot','cold'],
      ['big','small'], ['light','dark'], ['early','late']
    ],
    medium: [
      ['freedom','control'], ['love','lust'], ['truth','lie'],
      ['hope','fear'], ['success','failure'], ['power','influence'],
      ['peace','war'], ['trust','doubt']
    ],
    hard: [
      ['existence','consciousness'], ['morality','ethics'],
      ['destiny','coincidence'], ['chaos','order'],
      ['duality','polarity'], ['ego','identity'],
      ['altruism','selfishness'], ['nihilism','absurdism']
    ]
  }
};

export function getRandomWordPair(category: string, difficulty: string, usedWords: string[]): [string, string] {
    const catDict = WORD_DICTIONARY[category] || WORD_DICTIONARY['general'];
    let pairs = catDict[difficulty] || catDict['medium'] || catDict['easy'] || [];
    if (pairs.length === 0) pairs = WORD_DICTIONARY['general']['medium'];
    
    // Filter out pairs where either word has already been played
    let availablePairs = pairs.filter(p => !usedWords.includes(p[0]) && !usedWords.includes(p[1]));
    
    if (availablePairs.length === 0) {
        availablePairs = pairs;
    }
    
    if (availablePairs.length === 0) return ['fallback', 'fallback_hint'];
    const selected = availablePairs[Math.floor(Math.random() * availablePairs.length)];
    // 50% chance to swap the imposter/crew word dynamically!
    return Math.random() > 0.5 ? [selected[0], selected[1]] : [selected[1], selected[0]];
}