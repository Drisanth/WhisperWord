export const WORD_DICTIONARY: Record<string, Record<string, [string, string][]>> = {
    general: {
        easy: [['car', 'bus'], ['sun', 'moon'], ['tree', 'bush'], ['book', 'magazine'], ['shoe', 'boot'], ['door', 'window'], ['water', 'juice'], ['fire', 'flame'], ['star', 'planet'], ['road', 'path'], ['cloud', 'rain'], ['snow', 'ice'], ['phone', 'tablet'], ['desk', 'table'], ['chair', 'sofa']],
        medium: [['computer', 'laptop'], ['ocean', 'sea'], ['guitar', 'piano'], ['mountain', 'hill'], ['wizard', 'witch'], ['clock', 'watch'], ['bridge', 'tunnel'], ['castle', 'fortress'], ['forest', 'jungle'], ['island', 'peninsula'], ['rocket', 'spaceship'], ['engine', 'motor'], ['glasses', 'goggles'], ['ladder', 'stairs']],
        hard: [['quantum', 'atomic'], ['metaphor', 'simile'], ['paradox', 'enigma'], ['nostalgia', 'memory'], ['ephemeral', 'fleeting'], ['labyrinth', 'maze'], ['algorithm', 'formula'], ['philosophy', 'ideology'], ['symphony', 'orchestra'], ['renaissance', 'antiquity'], ['silhouette', 'shadow'], ['tapestry', 'mosaic']]
    },
    animals: {
        easy: [['cat', 'dog'], ['cow', 'pig'], ['horse', 'donkey'], ['bear', 'wolf'], ['lion', 'tiger'], ['duck', 'goose'], ['frog', 'toad'], ['snake', 'lizard'], ['mouse', 'rat'], ['sheep', 'goat'], ['deer', 'elk']],
        medium: [['elephant', 'rhino'], ['dolphin', 'whale'], ['penguin', 'seal'], ['kangaroo', 'wallaby'], ['giraffe', 'camel'], ['octopus', 'squid'], ['monkey', 'ape'], ['zebra', 'gazelle'], ['panda', 'koala'], ['hippo', 'manatee']],
        hard: [['platypus', 'beaver'], ['chameleon', 'iguana'], ['armadillo', 'pangolin'], ['porcupine', 'hedgehog'], ['axolotl', 'salamander'], ['sloth', 'lemur'], ['narwhal', 'beluga'], ['wolverine', 'badger'], ['echidna', 'platypus']]
    },
    food: {
         easy: [['apple', 'pear'], ['banana', 'orange'], ['pizza', 'burger'], ['bread', 'toast'], ['cheese', 'butter'], ['milk', 'cream'], ['water', 'soda'], ['egg', 'omelette'], ['cake', 'pie'], ['potato', 'carrot'], ['soup', 'stew']],
         medium: [['sandwich', 'wrap'], ['hamburger', 'hotdog'], ['chocolate', 'caramel'], ['strawberry', 'raspberry'], ['pancake', 'waffle'], ['spaghetti', 'noodles'], ['sushi', 'sashimi'], ['taco', 'burrito'], ['biscuit', 'cookie'], ['sausage', 'bacon']],
         hard: [['caviar', 'escargot'], ['tiramisu', 'cheesecake'], ['croissant', 'baguette'], ['macaron', 'éclair'], ['prosciutto', 'salami'], ['kombucha', 'kefir'], ['sourdough', 'rye'], ['bouillabaisse', 'bisque'], ['ratatouille', 'cassoulet']]
    },
    locations: {
         easy: [['house', 'apartment'], ['school', 'college'], ['park', 'garden'], ['store', 'shop'], ['hospital', 'clinic'], ['farm', 'ranch'], ['city', 'town'], ['bank', 'vault'], ['beach', 'pool'], ['hotel', 'motel']],
         medium: [['restaurant', 'cafe'], ['airport', 'station'], ['museum', 'gallery'], ['stadium', 'arena'], ['factory', 'warehouse'], ['university', 'campus'], ['cemetery', 'graveyard'], ['desert', 'tundra'], ['jungle', 'swamp'], ['prison', 'jail']],
         hard: [['sanctuary', 'shrine'], ['observatory', 'planetarium'], ['mausoleum', 'tomb'], ['colosseum', 'amphitheater'], ['archipelago', 'peninsula'], ['monastery', 'convent'], ['metropolis', 'megalopolis'], ['chateau', 'villa'], ['labyrinth', 'catacombs']]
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