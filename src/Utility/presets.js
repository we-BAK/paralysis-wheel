// Color palettes and presets for Fortune Engine
export const COLOR_PALETTES = [
  {
    id: 'vibrant',
    name: 'Vibrant Neon',
    colors: ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#06b6d4', '#6366f1', '#a855f7', '#ec4899'],
  },
  {
    id: 'sunset',
    name: 'Sunset Glow',
    colors: ['#ff4d4d', '#ff7a00', '#ffaa00', '#ff007f', '#9b51e0', '#3b82f6', '#00c49f', '#ff6b6b'],
  },
  {
    id: 'pastel',
    name: 'Pastel Pop',
    colors: ['#f87171', '#fb923c', '#facc15', '#4ade80', '#22d3ee', '#818cf8', '#c084fc', '#f472b6'],
  },
  {
    id: 'emerald',
    name: 'Forest & Mint',
    colors: ['#059669', '#10b981', '#34d399', '#0d9488', '#14b8a6', '#065f46', '#047857', '#6ee7b7'],
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Dark',
    colors: ['#f43f5e', '#8b5cf6', '#06b6d4', '#10b981', '#eab308', '#ec4899', '#3b82f6', '#14b8a6'],
  },
];

export const PRESETS = [
  {
    name: 'What to Eat',
    category: 'Food',
    description: 'Decide what craving to satisfy tonight',
    items: [
      { label: '🍕 Pizza' },
      { label: '🌮 Tacos' },
      { label: '🍣 Sushi' },
      { label: '🍔 Burgers' },
      { label: '🍜 Ramen' },
      { label: '🍝 Pasta' },
      { label: '🥗 Fresh Salad' },
      { label: '🍛 Thai Curry' },
    ],
  },
  {
    name: 'Quick Decision',
    category: 'Decision',
    description: 'Yes, No, or alternative answers',
    items: [
      { label: '✨ Yes!' },
      { label: '❌ No' },
      { label: '🤔 Maybe Later' },
      { label: '🎲 Roll Again' },
    ],
  },
  {
    name: 'Gaming Night',
    category: 'Games',
    description: 'Choose your squad’s next match',
    items: [
      { label: '🎯 Valorant' },
      { label: '⛏️ Minecraft' },
      { label: '🛡️ Apex Legends' },
      { label: '🔫 Fortnite' },
      { label: '🚗 Rocket League' },
      { label: '⚔️ Overwatch 2' },
    ],
  },
  {
    name: 'Lucky Numbers 1-8',
    category: 'Numbers',
    description: 'Pick a random number between 1 and 8',
    items: [
      { label: 'Number 1' },
      { label: 'Number 2' },
      { label: 'Number 3' },
      { label: 'Number 4' },
      { label: 'Number 5' },
      { label: 'Number 6' },
      { label: 'Number 7' },
      { label: 'Number 8' },
    ],
  },
  {
    name: 'Weekend Activity',
    category: 'Lifestyle',
    description: 'Fun ideas to get off the couch',
    items: [
      { label: '🍿 Movie Marathon' },
      { label: '🥾 Nature Hike' },
      { label: '☕ Cafe Hopping' },
      { label: '📚 Read a Book' },
      { label: '🎮 Video Games' },
      { label: '🍳 Cook New Recipe' },
      { label: '🛍️ Thrift Shopping' },
      { label: '🧘 Rest & Nap' },
    ],
  },
  {
    name: 'Truth or Dare',
    category: 'Party',
    description: 'Instant party starter',
    items: [
      { label: '💬 Truth' },
      { label: '🔥 Dare' },
      { label: '💬 Truth' },
      { label: '🔥 Dare' },
      { label: '⭐ Double Dare' },
      { label: '🛡️ Free Pass' },
    ],
  },
];
