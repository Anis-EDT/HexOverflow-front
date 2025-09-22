// src/constants/schools.ts

export interface SchoolDefinition {
  id: string;
  name: string;
  description?: string;
}

export const SCHOOLS: SchoolDefinition[] = [
  { id: 'abjuration', name: 'Abjuration' },
  { id: 'conjuration', name: 'Conjuration' },
  { id: 'divination', name: 'Divination' },
  { id: 'enchantment', name: 'Enchantment' },
  { id: 'evocation', name: 'Evocation' },
  { id: 'illusion', name: 'Illusion' },
  { id: 'necromancy', name: 'Necromancy' },
  { id: 'transmutation', name: 'Transmutation' },
  { id: 'elemental', name: 'Elemental' },
  { id: 'arcane', name: 'Arcane' },
  { id: 'thaumaturgy', name: 'Thaumaturgy' },
  { id: 'axiom', name: 'Axiom' },
  { id: 'animation', name: 'Animation' },
  { id: 'armacraft', name: 'Armacraft' },
  { id: 'wildmagic', name: 'Wildmagic/Maegics' },
  { id: 'hemomancy', name: 'Hemomancy' }
];
