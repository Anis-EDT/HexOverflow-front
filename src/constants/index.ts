// Spell Categories
export const CATEGORIES = [
  'spell',
  'skill', 
  'passive',
  'will_power',
  'instinct',
  'perk'
] as const;

// Damage/Element Types  
export const ELEMENTS = [
  'aether',
  'nether', 
  'fire',
  'wind',
  'earth',
  'water',
  'life',
  'death',
  'light',
  'dark',
  'sheen',
  'hisia',
  'void',
  'time',
  'space',
  'astral',
  'chaos',
  'force',
  'necrotic',
  'radiant',
  'thunder',
  'lightning',
  'acid',
  'cold',
  'poison',
  'psychic',
  'piercing',
  'slashing',
  'bludgeoning'
] as const;

// Schools of Magic
export const SCHOOLS = [
  'abjuration',
  'conjuration', 
  'divination',
  'enchantment',
  'evocation',
  'illusion',
  'necromancy',
  'transmutation',
  'elemental',
  'arcane',
  'divine',
  'primal',
  'occult'
] as const;

// Spell Types
export const TYPES = [
  'offense',
  'defense',
  'control',
  'heal',
  'utility',
  'buff',
  'debuff',
  'special'
] as const;

// Type definitions for TypeScript
export type Category = typeof CATEGORIES[number];
export type Element = typeof ELEMENTS[number];
export type School = typeof SCHOOLS[number];
export type SpellType = typeof TYPES[number];