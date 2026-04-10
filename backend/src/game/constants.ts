export const WORD_CATEGORIES: Record<string, string[]> = {
    mixed: ['apple', 'computer', 'ocean', 'spaceship', 'pyramid', 'guitar', 'mountain', 'wizard', 'vampire', 'clock'],
    animals: ['elephant', 'tiger', 'dolphin', 'penguin', 'kangaroo', 'giraffe', 'octopus'],
    easy: ['cat', 'dog', 'sun', 'moon', 'car', 'tree', 'book', 'shoe'],
    hard: ['quantum', 'metaphor', 'paradox', 'nostalgia', 'ephemeral', 'labyrinth']
};

export function getRandomWord(category: string): string {
    const list = WORD_CATEGORIES[category] || WORD_CATEGORIES['mixed'];
    if (!list || list.length === 0) return 'fallback';
    return list[Math.floor(Math.random() * list.length)] as string;
}
