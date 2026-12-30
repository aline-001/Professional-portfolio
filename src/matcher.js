// A small web version of the idea behind the SmartAid Kit's phrase matching:
// exact matches on whole words first, then fuzzy matches for misheard words.
export const THRESHOLD = 0.7; // weakest score that counts as understood
export const MARGIN = 0.1; // how far the winner must be ahead of the next one

const PHRASES = {
  Bleeding: ['cut', 'bleeding', 'blood', 'wound'],
  Burn: ['burn', 'burnt', 'burned', 'scalded', 'hot water'],
  Choking: ['choking', 'choked', 'cannot swallow'],
  Fainting: ['fainted', 'fainting', 'unconscious', 'passed out'],
  Fracture: ['fracture', 'fractured', 'broken bone', 'broken arm', 'broken leg'],
  Bite: ['snake bite', 'dog bite', 'bitten'],
};

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

function score(heard, phrase) {
  if (heard === phrase) return 1;
  // Short words have too many near neighbours, so they must match exactly.
  if (phrase.length < 5 || heard.length < 4) return 0;
  return 1 - distance(heard, phrase) / Math.max(heard.length, phrase.length);
}

export function match(sentence) {
  const words = sentence.toLowerCase().match(/\p{L}+/gu) || [];
  const ranked = Object.entries(PHRASES).map(([name, phrases]) => {
    let best = { name, score: 0, heard: '', phrase: '' };
    for (const phrase of phrases) {
      const size = phrase.split(' ').length;
      for (let i = 0; i + size <= words.length; i++) {
        const heard = words.slice(i, i + size).join(' ');
        const value = score(heard, phrase);
        if (value > best.score) best = { name, score: value, heard, phrase };
      }
    }
    return best;
  }).sort((a, b) => b.score - a.score);

  const [first, second] = ranked;
  let result = 'understood';
  if (first.score < THRESHOLD) result = 'none';
  else if (first.score - second.score < MARGIN) result = 'unsure';
  return { result, first, second };
}
