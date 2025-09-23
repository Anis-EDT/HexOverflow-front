// src/lib/api.ts
// API Client optimized for React Query

import type { 
  User, 
  Character, 
  Spell, 
  InventoryItem,
  LoginCredentials, 
  RegisterData, 
  AuthResponse,
  CharacterResponse,
  CharactersResponse,
  SpellsResponse,
  InventoryResponse,
  ResourceUpdate,
  SpellCastRequest,
  CharacterFormData,
  SpellFormData,
  ItemFormData,
  PotionUseResponse
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  // Token Management (React Query will handle this)
  private getToken(): string | null {
    return localStorage.getItem('dnd_auth_token');
  }

  // HTTP Request Helper
  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    // Alternative: Utiliser la Headers Web API
    const headers = new Headers({
      'Content-Type': 'application/json',
    });

    // Ajouter les headers existants
    if (options.headers) {
      if (options.headers instanceof Headers) {
        options.headers.forEach((value, key) => headers.set(key, value));
      } else if (Array.isArray(options.headers)) {
        options.headers.forEach(([key, value]) => headers.set(key, value));
      } else {
        Object.entries(options.headers).forEach(([key, value]) => {
          headers.set(key, value);
        });
      }
    }

    // Ajouter le token d'authentification
    const token = this.getToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(
        data.message || 'An error occurred',
        data.code || 'UNKNOWN_ERROR',
        data.details,
        response.status
      );
    }

    return data;
  }

  // Authentication API
  async register(data: RegisterData): Promise<AuthResponse> {
    return this.request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = 
    console.log('login test', )
    return this.request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async getCurrentUser(): Promise<{ user: User }> {
    return this.request<{ user: User }>('/api/auth/me');
  }

  // Characters API
async getCharacters(): Promise<Character[]> {
  const token = localStorage.getItem('dnd_auth_token');
  const response = await fetch(`${import.meta.env.VITE_API_URL}/api/characters`, { // ✅ FIXED - Added baseURL
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  if (!response.ok) throw new Error('Failed to fetch characters');
  const data = await response.json();
  return data.characters;
}

  async getCharacter(id: string): Promise<CharacterResponse> {
    return this.request<CharacterResponse>(`/api/characters/${id}`);
  }

  async createCharacter(characterData: CharacterFormData): Promise<Character> {  // Changed return type
    const token = localStorage.getItem('dnd_auth_token');
    const response = await fetch('/api/characters', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(characterData)
    });
    if (!response.ok) throw new Error('Failed to create character');
    const data = await response.json();
    return data.character;  // This returns Character - matches the return type
  }

  async updateCharacter(id: string, data: Partial<CharacterFormData>): Promise<CharacterResponse> {
    return this.request<CharacterResponse>(`/api/characters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCharacter(characterId: string): Promise<void> {  // Keep as void
    const token = localStorage.getItem('dnd_auth_token');
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/characters/${characterId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    if (!response.ok) throw new Error('Failed to delete character');
    // Remove the return response.json() since we want void
  }

  async updateCharacterResources(id: string, resources: ResourceUpdate): Promise<CharacterResponse> {
    const token = localStorage.getItem('dnd_auth_token');
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/characters/${id}/resources`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(resources)
    });
    
    if (!response.ok) throw new Error('Failed to update character resources');
    const data = await response.json();
    return data;
  }

  async longRest(characterId: string): Promise<CharacterResponse> {
    return this.request<CharacterResponse>(`/api/characters/${characterId}/long-rest`, {
      method: 'POST',
      body: JSON.stringify({}),
    });
  }

  // Spells API
  async getCharacterSpells(characterId: string): Promise<SpellsResponse> {
    return this.request<SpellsResponse>(`/api/spells/character/${characterId}`);
  }

  async createSpell(characterId: string, data: SpellFormData): Promise<{ spell: Spell }> {
    return this.request<{ spell: Spell }>(`/api/spells/character/${characterId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateSpell(id: string, data: Partial<SpellFormData>): Promise<{ spell: Spell }> {
    return this.request<{ spell: Spell }>(`/api/spells/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteSpell(id: string): Promise<void> {
    return this.request<void>(`/api/spells/${id}`, {
      method: 'DELETE',
    });
  }

  async castSpell(characterId: string, request: SpellCastRequest): Promise<{
    character: Character;
    spell: Spell;
  }> {
    return this.request<{
      character: Character;
      spell: Spell;
    }>(`/api/spells/character/${characterId}/cast`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Inventory API
  async getCharacterInventory(characterId: string): Promise<InventoryItem[]> {
    const token = localStorage.getItem('dnd_auth_token');
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/inventory/character/${characterId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) throw new Error('Failed to fetch inventory');
    const data = await response.json();
    return data.inventory;
  }

  async createInventoryItem(characterId: string, itemData: ItemFormData): Promise<InventoryItem> {
    const token = localStorage.getItem('dnd_auth_token');
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/inventory/character/${characterId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(itemData)
    });
    
    if (!response.ok) throw new Error('Failed to create item');
    const data = await response.json();
    return data.item;
  }


  async updateInventoryItem(id: string, itemData: Partial<ItemFormData>): Promise<InventoryItem> {
    const token = localStorage.getItem('dnd_auth_token');
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/inventory/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(itemData)
    });
    
    if (!response.ok) throw new Error('Failed to update item');
    const data = await response.json();
    return data.item;
  }

  async deleteInventoryItem(id: string): Promise<void> {
    const token = localStorage.getItem('dnd_auth_token');
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/inventory/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) throw new Error('Failed to delete item');
  }

  async usePotion(characterId: string, potionId: string): Promise<PotionUseResponse> {
    const token = localStorage.getItem('dnd_auth_token');
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/inventory/character/${characterId}/use-potion`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ potionId })
    });
    
    if (!response.ok) throw new Error('Failed to use potion');
    const data = await response.json();
    return data;
  }

  

  // Health Check
  async healthCheck(): Promise<{ status: string; timestamp: string; service: string }> {
    return this.request<{ status: string; timestamp: string; service: string }>('/api/health');
  }
}

// Custom Error Class
export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: any,
    public status?: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Export singleton instance
export const api = new ApiClient(API_BASE_URL);