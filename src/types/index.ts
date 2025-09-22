// src/types/index.ts
// TypeScript interfaces for D&D Homebrew Character Sheet

// User & Authentication
export interface User {
  id: string;
  email: string;
  username: string;
  role: 'player' | 'dm' | 'admin';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  password: string;
  role?: 'player' | 'dm' | 'admin';
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
  expiresIn?: number;
}

// Character System
export interface Character {
  id: string;
  user_id: string;
  campaign_id?: string;
  name: string;
  race?: string;
  class?: string;
  level: number;
  gold: number;
  age?: number;
  weight?: string;
  height?: string;
  is_public: boolean;
  dm_notes?: string;

  // Resources (current/max pairs)
  hp_current: number;
  hp_max: number;
  ap_current: number;
  ap_max: number;
  mp_current: number;
  mp_max: number;
  hex_current: number;
  hex_max: number;
  bonus_actions: number;

  // Ability Scores (1-100 scale)
  str: number;
  dex: number;
  con: number;
  int: number;
  wis: number;
  cha: number;

  // Combat Stats
  armor_class: number;
  initiative_mod: number;
  speed: number;
  save_dc: number;

  // Skills & Saves with proficiencies
  skills: Record<string, SkillSave>;
  saves: Record<string, SkillSave>;

  // Character Background
  personality_traits?: string;
  ideals?: string;
  bonds?: string;
  flaws?: string;
  background?: string;
  languages: string[];
  other_proficiencies: string[];

  created_at: string;
  updated_at: string;
}

export interface SkillSave {
  value: number;
  proficient: boolean;
}

export interface ResourceUpdate {
  hp?: { current?: number; max?: number };
  ap?: { current?: number; max?: number };
  mp?: { current?: number; max?: number };
  hex?: { current?: number; max?: number };
}

// Spell System
export interface Spell {
  id: string;
  character_id: string;
  name: string;
  description?: string;
  spell_level: number;

  // Resource Costs
  ap_cost: number;
  mp_cost: number;
  hex_cost: number;

  // Spell Properties
  school_of_magic?: string;
  casting_time?: string;
  range?: string;
  duration?: string;
  damage_dice?: string;
  damage_type?: string;
  spell_type?: string;
  target_type?: string;

  // Enhanced Features
  is_concentration: boolean;
  is_ritual: boolean;
  is_passive: boolean;

  // Daily Limitations
  uses_per_day?: number | null;
  daily_uses_remaining?: number | null;

  created_at: string;
  updated_at: string;
}

export interface SpellCastRequest {
  spellId: string;
}

// Inventory System
export interface InventoryItem {
  id: string;
  character_id: string;
  name: string;
  description?: string;
  quantity: number;
  unit_price: number;
  total_value: number;
  item_type?: string;
  weight?: number;

  // Equipment System
  is_equipped: boolean;
  equipment_slot?: string;
  equipment_type?: string;
  magic_bonus?: number;
  magical_effects?: string;
  damage_dice?: string;
  armor_class_bonus?: number;
  stat_bonuses?: Record<string, number>;

  // Potion System
  is_potion: boolean;
  potion_type?: 'hp' | 'mp' | 'ap';
  potion_percentage?: 25 | 50 | 100;

  created_at: string;
  updated_at: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  message: string;
  data?: T;
  error?: string;
  code?: string;
  details?: any;
}

export interface CharacterResponse {
  character: Character;
}

export interface CharactersResponse {
  characters: Character[];
}

export interface SpellsResponse {
  spells: Spell[];
}

export interface InventoryResponse {
  inventory: InventoryItem[];
}

// Form Types
export interface CharacterFormData {
  name: string;
  race?: string;
  class?: string;
  level?: number;
  gold?: number;
  age?: number;
  weight?: string;
  height?: string;
  is_public?: boolean;

  // Resources
  hp_max?: number;
  ap_max?: number;
  mp_max?: number;
  hex_max?: number;

  // Ability Scores
  str?: number;
  dex?: number;
  con?: number;
  int?: number;
  wis?: number;
  cha?: number;

  // Combat Stats
  armor_class?: number;
  initiative_mod?: number;
  speed?: number;
  save_dc?: number;

  // Background
  personality_traits?: string;
  ideals?: string;
  bonds?: string;
  flaws?: string;
  background?: string;
  languages?: string[];
  other_proficiencies?: string[];
}

export interface SpellFormData {
  name: string;
  description?: string;
  spell_level?: number;
  ap_cost?: number;
  mp_cost?: number;
  hex_cost?: number;
  school_of_magic?: string;
  casting_time?: string;
  range?: string;
  duration?: string;
  damage_dice?: string;
  damage_type?: string;
  spell_type?: string;
  target_type?: string;
  is_concentration?: boolean;
  is_ritual?: boolean;
  is_passive?: boolean;
  uses_per_day?: number;
}

// Error Handling
export interface ApiErrorType {
  message: string;
  code: string;
  details?: any;
  status?: number;
}

// UI State Types
export interface LoadingState {
  isLoading: boolean;
  operation?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
  duration?: number;
}

// Add these to your existing src/types/index.ts file

// Initiative System (missing entirely)
export interface InitiativeEntry {
  id: string;
  campaign_id: string;
  character_id: string;
  character_name: string;
  initiative_roll: number;
  turn_order: number;
  is_current_turn: boolean;
  created_at: string;
  updated_at: string;
}

// Additional API Response Types (these are missing)
export interface LoginResponse {
  message: string;
  user: User;
  token: string;
  expiresIn: number;
}

export interface SpellResponse {
  message: string;
  spell: Spell;
}

export interface SpellCastResponse {
  message: string;
  character: Character;
  spell: Spell;
  performance?: {
    castTime: string;
    resourcesUpdated: string[];
  };
}

export interface InventoryItemResponse {
  message: string;
  item: InventoryItem;
}

export interface LongRestResponse {
  message: string;
  character: Character;
  spellsReset?: {
    count: number;
    spells: string[];
  };
}

// Form Data Types (missing some)
export interface ItemFormData {
  name: string;
  description?: string;
  quantity?: number;
  unit_price?: number;
  item_type?: string;
  weight?: number;
  is_potion?: boolean;
  potion_type?: 'hp' | 'mp' | 'ap';
  potion_percentage?: 25 | 50 | 100;
  // Equipment properties
  equipment_slot?: string;
  equipment_type?: string;
  magic_bonus?: number;
  magical_effects?: string;
  damage_dice?: string;
  armor_class_bonus?: number;
  stat_bonuses?: Record<string, number>;
}

// Register Data Type Name Fix (you have RegisterData, I used RegisterCredentials)
export interface RegisterCredentials {
  email: string;
  username: string;
  password: string;
  role?: 'player' | 'dm' | 'admin';
}

export interface SpellCastRequest {
  spellId: string;
}

export interface SpellsResponse {
  spells: Spell[];
}

// Add these interfaces to your existing src/types/index.ts file

// Inventory Form Data (missing from your current types)
export interface ItemFormData {
  name: string;
  description?: string;
  quantity?: number;
  unit_price?: number;
  item_type?: string;
  weight?: number;
  
  // Potion System
  is_potion?: boolean;
  potion_type?: 'hp' | 'mp' | 'ap';
  potion_percentage?: 25 | 50 | 100;
  
  // Equipment properties
  is_equipped?: boolean;
  equipment_slot?: string;
  equipment_type?: string;
  magic_bonus?: number;
  magical_effects?: string;
  damage_dice?: string;
  armor_class_bonus?: number;
  stat_bonuses?: Record<string, number>;
}

// Potion Use Request
export interface PotionUseRequest {
  potionId: string;
}

// Potion Use Response
export interface PotionUseResponse {
  message: string;
  character: Character;
  item: InventoryItem;
}

// Inventory Item Response (for create/update)
export interface InventoryItemResponse {
  message: string;
  item: InventoryItem;
}

// Item Category for filtering
export type ItemCategory = 'potions' | 'equipment' | 'consumables' | 'others';

// Equipment Slot Types
export type EquipmentSlot = 
  | 'hand_main' 
  | 'hand_off' 
  | 'armor_chest' 
  | 'armor_head' 
  | 'armor_legs' 
  | 'armor_feet' 
  | 'accessory';