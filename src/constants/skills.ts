// src/constants/skills.ts
// Standard D&D 5e skills list for consistent character sheets

export interface SkillDefinition {
  id: string;
  name: string;
  ability: 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';
  description?: string;
}

export const STANDARD_SKILLS: SkillDefinition[] = [
  // Strength-based
  { id: 'athletics', name: 'Athletics', ability: 'str' },
  
  // Dexterity-based
  { id: 'acrobatics', name: 'Acrobatics', ability: 'dex' },
  { id: 'sleight_of_hand', name: 'Sleight of Hand', ability: 'dex' },
  { id: 'stealth', name: 'Stealth', ability: 'dex' },
  
  // Intelligence-based
  { id: 'arcana', name: 'Arcana', ability: 'int' },
  { id: 'history', name: 'History', ability: 'int' },
  { id: 'investigation', name: 'Investigation', ability: 'int' },
  { id: 'nature', name: 'Nature', ability: 'int' },
  { id: 'religion', name: 'Religion', ability: 'int' },
  
  // Wisdom-based
  { id: 'animal_handling', name: 'Animal Handling', ability: 'wis' },
  { id: 'insight', name: 'Insight', ability: 'wis' },
  { id: 'medicine', name: 'Medicine', ability: 'wis' },
  { id: 'perception', name: 'Perception', ability: 'wis' },
  { id: 'survival', name: 'Survival', ability: 'wis' },
  
  // Charisma-based
  { id: 'deception', name: 'Deception', ability: 'cha' },
  { id: 'intimidation', name: 'Intimidation', ability: 'cha' },
  { id: 'performance', name: 'Performance', ability: 'cha' },
  { id: 'persuasion', name: 'Persuasion', ability: 'cha' }
];

export interface SaveDefinition {
  id: 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';
  name: string;
  ability: 'str' | 'dex' | 'con' | 'int' | 'wis' | 'cha';
}

export const SAVING_THROWS: SaveDefinition[] = [
  { id: 'str', name: 'Strength', ability: 'str' },
  { id: 'dex', name: 'Dexterity', ability: 'dex' },
  { id: 'con', name: 'Constitution', ability: 'con' },
  { id: 'int', name: 'Intelligence', ability: 'int' },
  { id: 'wis', name: 'Wisdom', ability: 'wis' },
  { id: 'cha', name: 'Charisma', ability: 'cha' }
];

// Helper functions
export const getSkillValue = (character: any, skillId: string): number => {
  return character.skills?.[skillId]?.value || 0;
};

export const getSkillProficiency = (character: any, skillId: string): boolean => {
  return character.skills?.[skillId]?.proficient || false;
};

export const getSaveValue = (character: any, saveId: string): number => {
  return character.saves?.[saveId]?.value || 0;
};

export const getSaveProficiency = (character: any, saveId: string): boolean => {
  return character.saves?.[saveId]?.proficient || false;
};