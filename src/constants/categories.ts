// src/constants/categories.ts

export interface CategoryDefinition {
  id: string;
  name: string;
  description?: string;
}

export const CATEGORIES: CategoryDefinition[] = [
  { id: 'spell', name: 'Spell' },
  { id: 'skill', name: 'Skill' },
  { id: 'passive', name: 'Passive' },
  { id: 'will_power', name: 'Will Power' },
  { id: 'instinct', name: 'Instinct (Passive/Activable)' },
  { id: 'perk', name: 'Perk' }
];
