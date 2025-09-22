// src/constants/items.ts
// Item type constants for inventory system

export const ITEM_TYPES = [
  'weapon',
  'armor', 
  'consumable',
  'misc'
] as const;

export const EQUIPMENT_SLOTS = [
  'hand_main',
  'hand_off', 
  'armor_chest',
  'armor_head',
  'armor_legs',
  'armor_feet',
  'accessory'
] as const;

export const EQUIPMENT_TYPES = [
  'one_handed',
  'two_handed',
  'armor',
  'accessory'
] as const;

export const POTION_TYPES = [
  'hp',
  'mp', 
  'ap'
] as const;

export const POTION_PERCENTAGES = [
  25,
  50,
  100
] as const;

export const ITEM_CATEGORIES = {
  potions: 'Potions',
  equipment: 'Equipment', 
  consumables: 'Consumables',
  others: 'Others'
} as const;

// Helper functions
export const getItemCategory = (item: any): keyof typeof ITEM_CATEGORIES => {
  if (item.is_potion) return 'potions';
  if (item.equipment_slot || item.is_equipped) return 'equipment';
  if (item.item_type === 'consumable') return 'consumables';
  return 'others';
};

export const getPotionTypeLabel = (type: string): string => {
  switch (type) {
    case 'hp': return 'Health';
    case 'mp': return 'Mana';
    case 'ap': return 'Action Points';
    default: return type.toUpperCase();
  }
};

export const getPotionColor = (type: string): string => {
  switch (type) {
    case 'hp': return 'red';
    case 'mp': return 'blue';
    case 'ap': return 'green';
    default: return 'gray';
  }
};