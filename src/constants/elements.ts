// src/constants/elements.ts

export interface ElementDefinition {
  id: string;
  name: string;
  description?: string;
}

export const ELEMENTS: ElementDefinition[] = [
  { id: 'aether', name: 'Aether' },
  { id: 'nether', name: 'Nether' },
  { id: 'fire', name: 'Fire' },
  { id: 'wind', name: 'Wind' },
  { id: 'earth', name: 'Earth' },
  { id: 'water', name: 'Water' },
  { id: 'life', name: 'Life' },
  { id: 'death', name: 'Death' },
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
  { id: 'sheen', name: 'Sheen' },
  { id: 'hisia', name: 'Hisia' },
  { id: 'void', name: 'Void' },
  { id: 'time', name: 'Time' },
  { id: 'space', name: 'Space' },
  { id: 'astral', name: 'Astral' },
  { id: 'chaos', name: 'Chaos' }
];
