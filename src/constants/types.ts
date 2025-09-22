// src/constants/types.ts

export interface TypeDefinition {
  id: string;
  name: string;
  description?: string;
}

export const TYPES: TypeDefinition[] = [
  { id: 'offense', name: 'Offense' },
  { id: 'defense', name: 'Defense' },
  { id: 'control', name: 'Control' },
  { id: 'heal', name: 'Heal' },
  { id: 'utility', name: 'Utility' },
  { id: 'buff', name: 'Buff' },
  { id: 'debuff', name: 'Debuff' },
  { id: 'special', name: 'Special' }
];
