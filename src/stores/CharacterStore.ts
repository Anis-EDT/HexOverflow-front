// src/stores/characterStore.ts
// Character state management with resource tracking and spell/potion actions

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Character, ResourceUpdate, Spell, InventoryItem } from '../types';

interface CharacterState {
  // State
  currentCharacter: Character | null;
  characters: Character[];
  isLoading: boolean;
  error: string | null;

  // Character Management Actions
  setCurrentCharacter: (character: Character | null) => void;
  setCharacters: (characters: Character[]) => void;
  addCharacter: (character: Character) => void;
  updateCharacter: (characterId: string, updates: Partial<Character>) => void;
  removeCharacter: (characterId: string) => void;

  // Resource Management Actions
  updateResources: (characterId: string, resources: ResourceUpdate) => void;
  optimisticResourceUpdate: (resources: ResourceUpdate) => void;

  // Combat Actions (for future spell/potion integration)
  castSpell: (spellId: string) => Promise<void>;
  usePotion: (potionId: string) => Promise<void>;
  longRest: () => Promise<void>;

  // Loading States
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Utility Actions
  clearCharacterData: () => void;
  getCharacterById: (id: string) => Character | undefined;
}

export const useCharacterStore = create<CharacterState>()(
  devtools(
    (set, get) => ({
      // Initial State
      currentCharacter: null,
      characters: [],
      isLoading: false,
      error: null,

      // Character Management Actions
      setCurrentCharacter: (character) => {
        set({ currentCharacter: character, error: null });
      },

      setCharacters: (characters) => {
        set({ characters, error: null });
      },

      addCharacter: (character) => {
        set((state) => ({
          characters: [...state.characters, character],
          error: null,
        }));
      },

      updateCharacter: (characterId, updates) => {
        set((state) => ({
          characters: state.characters.map((char) =>
            char.id === characterId ? { ...char, ...updates } : char
          ),
          currentCharacter:
            state.currentCharacter?.id === characterId
              ? { ...state.currentCharacter, ...updates }
              : state.currentCharacter,
          error: null,
        }));
      },

      removeCharacter: (characterId) => {
        set((state) => ({
          characters: state.characters.filter((char) => char.id !== characterId),
          currentCharacter:
            state.currentCharacter?.id === characterId ? null : state.currentCharacter,
          error: null,
        }));
      },

      // Resource Management Actions
      updateResources: (characterId, resources) => {
        const { updateCharacter } = get();
        
        // Apply HEX overflow logic
        const processedResources = { ...resources };
        if (resources.hex?.current !== undefined) {
          const character = get().characters.find(c => c.id === characterId);
          if (character && resources.hex.current >= character.hex_max) {
            processedResources.hex = { ...resources.hex, current: 0 };
          }
        }

        // Update character with new resources
        const resourceUpdates: Partial<Character> = {};
        if (processedResources.hp) {
          if (processedResources.hp.current !== undefined) resourceUpdates.hp_current = processedResources.hp.current;
          if (processedResources.hp.max !== undefined) resourceUpdates.hp_max = processedResources.hp.max;
        }
        if (processedResources.ap) {
          if (processedResources.ap.current !== undefined) resourceUpdates.ap_current = processedResources.ap.current;
          if (processedResources.ap.max !== undefined) resourceUpdates.ap_max = processedResources.ap.max;
        }
        if (processedResources.mp) {
          if (processedResources.mp.current !== undefined) resourceUpdates.mp_current = processedResources.mp.current;
          if (processedResources.mp.max !== undefined) resourceUpdates.mp_max = processedResources.mp.max;
        }
        if (processedResources.hex) {
          if (processedResources.hex.current !== undefined) resourceUpdates.hex_current = processedResources.hex.current;
          if (processedResources.hex.max !== undefined) resourceUpdates.hex_max = processedResources.hex.max;
        }

        updateCharacter(characterId, resourceUpdates);
      },

      optimisticResourceUpdate: (resources) => {
        const { currentCharacter, updateResources } = get();
        if (!currentCharacter) return;
        
        // Apply optimistic update immediately for UI responsiveness
        updateResources(currentCharacter.id, resources);
      },

      // Combat Actions (placeholder implementations)
      castSpell: async (spellId: string) => {
        const { currentCharacter, setLoading, setError } = get();
        if (!currentCharacter) {
          setError('No character selected');
          return;
        }

        try {
          setLoading(true);
          setError(null);
          
          // TODO: Implement API call to cast spell
          // This will be implemented when we build the spells tab
          console.log(`Casting spell ${spellId} for character ${currentCharacter.id}`);
          
          // Placeholder - this would normally come from the API response
          // showing automatic resource deduction after spell casting
          
        } catch (error) {
          setError(error instanceof Error ? error.message : 'Failed to cast spell');
          throw error;
        } finally {
          setLoading(false);
        }
      },
        updateCharacterResources: (updatedCharacter: Character) => set((state) => ({
        currentCharacter: state.currentCharacter?.id === updatedCharacter.id 
        ? updatedCharacter 
        : state.currentCharacter
        })),


      usePotion: async (potionId: string) => {
        const { currentCharacter, setLoading, setError } = get();
        if (!currentCharacter) {
          setError('No character selected');
          return;
        }

        try {
          setLoading(true);
          setError(null);
          
          // TODO: Implement API call to use potion
          // This will be implemented when we build the inventory tab
          console.log(`Using potion ${potionId} for character ${currentCharacter.id}`);
          
        } catch (error) {
          setError(error instanceof Error ? error.message : 'Failed to use potion');
          throw error;
        } finally {
          setLoading(false);
        }
      },

      longRest: async () => {
        const { currentCharacter, setLoading, setError } = get();
        if (!currentCharacter) {
          setError('No character selected');
          return;
        }

        try {
          setLoading(true);
          setError(null);
          
          // TODO: Implement API call for long rest
          // This will restore AP/MP and reset daily spells
          console.log(`Long rest for character ${currentCharacter.id}`);
          
        } catch (error) {
          setError(error instanceof Error ? error.message : 'Failed to complete long rest');
          throw error;
        } finally {
          setLoading(false);
        }
      },

      // Loading States
      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      setError: (error) => {
        set({ error });
      },

      // Utility Actions
      clearCharacterData: () => {
        set({
          currentCharacter: null,
          characters: [],
          isLoading: false,
          error: null,
        });
      },

      getCharacterById: (id) => {
        return get().characters.find((character) => character.id === id);
      },
    }),
    {
      name: 'character-store',
    }
  )
);