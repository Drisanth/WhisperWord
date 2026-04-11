export const WORD_DICTIONARY: Record<string, Record<string, string[]>> = {
    general: {
        easy: [
            'car', 'sun', 'tree', 'book', 'shoe', 'door', 'water', 'fire', 'moon', 'star', 'road', 'cloud', 'rain', 'snow', 'wind', 'glass', 'phone', 'bird', 'fish', 'desk', 'chair', 'key', 'cup',
            'pen', 'paper', 'bag', 'hat', 'coat', 'watch', 'ring', 'bed', 'lamp', 'wall', 'floor', 'roof', 'box', 'toy', 'ball', 'brush', 'plate', 'fork', 'spoon', 'knife', 'mirror', 'clock', 'fan'
        ],
        medium: [
            'computer', 'ocean', 'guitar', 'mountain', 'wizard', 'vampire', 'clock', 'bridge', 'castle', 'forest', 'island', 'planet', 'rocket', 'engine', 'glasses', 'diamond', 'ladder', 'magnet',
            'camera', 'battery', 'speaker', 'pillow', 'blanket', 'backpack', 'notebook', 'printer', 'keyboard', 'monitor', 'helmet', 'scissors', 'flashlight', 'compass', 'telescope', 'microscope',
            'airplane', 'submarine', 'satellite', 'generator', 'elevator', 'escalator'
        ],
        hard: [
            'quantum', 'metaphor', 'paradox', 'nostalgia', 'ephemeral', 'labyrinth', 'algorithm', 'hypothesis', 'philosophy', 'symphony', 'renaissance', 'architecture', 'silhouette', 'tapestry',
            'aesthetic', 'entropy', 'anomaly', 'equilibrium', 'consciousness', 'dimension', 'iteration', 'abstraction', 'paradigm', 'spectrum', 'velocity', 'trajectory', 'infinity', 'gravity',
            'relativity', 'synchronization', 'perception', 'illusion'
        ]
    },

    animals: {
        easy: [
            'cat', 'dog', 'cow', 'pig', 'horse', 'bear', 'lion', 'tiger', 'duck', 'frog', 'snake', 'mouse', 'rabbit', 'sheep', 'goat', 'deer', 'wolf', 'fox',
            'hen', 'chicken', 'donkey', 'buffalo', 'goose', 'turkey', 'ant', 'bee', 'fly', 'rat', 'bat', 'owl', 'crow', 'sparrow', 'parrot'
        ],
        medium: [
            'elephant', 'dolphin', 'penguin', 'kangaroo', 'giraffe', 'octopus', 'monkey', 'zebra', 'panda', 'camel', 'rhino', 'hippo', 'ostrich', 'gorilla', 'cheetah',
            'leopard', 'hyena', 'flamingo', 'peacock', 'lemur', 'meerkat', 'seal', 'walrus', 'otter', 'falcon', 'eagle', 'hawk', 'shark', 'whale', 'jellyfish',
            'crab', 'lobster', 'squid'
        ],
        hard: [
            'platypus', 'chameleon', 'armadillo', 'porcupine', 'axolotl', 'pangolin', 'sloth', 'iguana', 'manatee', 'narwhal', 'wolverine', 'capybara', 'echidna',
            'cassowary', 'fossa', 'tarsier', 'okapi', 'saola', 'quokka', 'markhor', 'ibex', 'tapir', 'coelacanth', 'manta', 'barracuda'
        ]
    },

    food: {
        easy: [
            'apple', 'banana', 'pizza', 'bread', 'cheese', 'milk', 'water', 'egg', 'cake', 'sugar', 'salt', 'meat', 'cookie', 'potato', 'soup', 'salad',
            'rice', 'beans', 'corn', 'butter', 'jam', 'honey', 'carrot', 'onion', 'tomato', 'grape', 'orange', 'mango', 'pear', 'peach', 'plum'
        ],
        medium: [
            'sandwich', 'hamburger', 'chocolate', 'strawberry', 'pancake', 'waffle', 'spaghetti', 'sushi', 'taco', 'burrito', 'biscuit', 'sausage', 'noodles',
            'lasagna', 'dumpling', 'ramen', 'curry', 'steak', 'omelette', 'friedrice', 'wrap', 'quesadilla', 'hotdog', 'milkshake', 'smoothie', 'brownie',
            'cupcake', 'donut'
        ],
        hard: [
            'caviar', 'escargot', 'tiramisu', 'croissant', 'macaron', 'prosciutto', 'kombucha', 'sourdough', 'bouillabaisse', 'charcuterie', 'ratatouille',
            'gnocchi', 'risotto', 'paella', 'bibimbap', 'kimchi', 'tempura', 'takoyaki', 'gazpacho', 'bruschetta', 'fondue', 'souffle', 'ceviche'
        ]
    },

    locations: {
        easy: [
            'house', 'school', 'park', 'store', 'hospital', 'farm', 'city', 'town', 'bank', 'library', 'beach', 'pool', 'hotel',
            'market', 'shop', 'garage', 'playground', 'road', 'street', 'bridge', 'station', 'mall', 'office'
        ],
        medium: [
            'restaurant', 'airport', 'museum', 'stadium', 'factory', 'university', 'cemetery', 'desert', 'jungle', 'pyramid', 'prison', 'subway',
            'harbor', 'port', 'theater', 'cinema', 'gallery', 'temple', 'church', 'mosque', 'court', 'embassy', 'warehouse', 'laboratory'
        ],
        hard: [
            'sanctuary', 'observatory', 'mausoleum', 'colosseum', 'archipelago', 'monastery', 'metropolis', 'tundra', 'chateau', 'labyrinth',
            'catacombs', 'citadel', 'fortress', 'amphitheater', 'basilica', 'megacity', 'peninsula', 'isthmus', 'glacier', 'volcano'
        ]
    }
};

export function getRandomWord(category: string, difficulty: string, usedWords: string[]): string {
    const catDict = WORD_DICTIONARY[category] || WORD_DICTIONARY['general'];
    let words = catDict[difficulty] || catDict['medium'] || [];

    // Filter out words that have already been played this game session
    let availableWords = words.filter(w => !usedWords.includes(w));

    // If all words are exhausted, gracefully reset the pool
    if (availableWords.length === 0) {
        availableWords = words;
    }

    if (availableWords.length === 0) return 'fallback';
    return availableWords[Math.floor(Math.random() * availableWords.length)];
}