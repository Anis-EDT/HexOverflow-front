// src/stores/initiativeStore.ts
// Initiative tracker state management for real-time combat

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { InitiativeEntry } from '../types';

interface InitiativeState {
  // State
  entries: InitiativeEntry[];
  currentTurnId: string | null;
  isActive: boolean;
  roundNumber: number;
  isLoading: boolean;
  error: string | null;

  // Initiative Management Actions
  setEntries: (entries: InitiativeEntry[]) => void;
  addEntry: (entry: InitiativeEntry) => void;
  updateEntry: (entryId: string, updates: Partial<InitiativeEntry>) => void;
  removeEntry: (entryId: string) => void;
  clearInitiative: () => void;

  // Turn Management Actions
  setCurrentTurn: (entryId: string | null) => void;
  nextTurn: () => void;
  previousTurn: () => void;
  setTurnByCharacterId: (characterId: string) => void;

  // Round Management
  nextRound: () => void;
  setRound: (round: number) => void;

  // Initiative Controls
  startInitiative: () => void;
  endInitiative: () => void;
  sortByInitiative: () => void;
  rollInitiative: (characterId: string, modifier: number) => number;

  // Loading States
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Utility Actions
  getCurrentTurnEntry: () => InitiativeEntry | null;
  getNextTurnEntry: () => InitiativeEntry | null;
  isCharacterTurn: (characterId: string) => boolean;
  getTurnOrder: () => InitiativeEntry[];
}

export const useInitiativeStore = create<InitiativeState>()(
  devtools(
    (set, get) => ({
      // Initial State
      entries: [],
      currentTurnId: null,
      isActive: false,
      roundNumber: 1,
      isLoading: false,
      error: null,

      // Initiative Management Actions
      setEntries: (entries) => {
        set({ 
          entries: entries.sort((a, b) => b.initiative_roll - a.initiative_roll),
          error: null 
        });
      },

      addEntry: (entry) => {
        set((state) => {
          const newEntries = [...state.entries, entry]
            .sort((a, b) => b.initiative_roll - a.initiative_roll);
          
          return {
            entries: newEntries,
            error: null,
          };
        });
      },

      updateEntry: (entryId, updates) => {
        set((state) => ({
          entries: state.entries
            .map((entry) =>
              entry.id === entryId ? { ...entry, ...updates } : entry
            )
            .sort((a, b) => b.initiative_roll - a.initiative_roll),
          error: null,
        }));
      },

      removeEntry: (entryId) => {
        set((state) => {
          const newEntries = state.entries.filter((entry) => entry.id !== entryId);
          const newCurrentTurnId = state.currentTurnId === entryId ? null : state.currentTurnId;
          
          return {
            entries: newEntries,
            currentTurnId: newCurrentTurnId,
            error: null,
          };
        });
      },

      clearInitiative: () => {
        set({
          entries: [],
          currentTurnId: null,
          isActive: false,
          roundNumber: 1,
          error: null,
        });
      },

      // Turn Management Actions
      setCurrentTurn: (entryId) => {
        set({ currentTurnId: entryId });
      },

      nextTurn: () => {
        const { entries, currentTurnId } = get();
        
        if (entries.length === 0) return;

        const currentIndex = entries.findIndex((entry) => entry.id === currentTurnId);
        
        if (currentIndex === -1) {
          // No current turn set, start with first entry
          set({ currentTurnId: entries[0].id });
        } else if (currentIndex === entries.length - 1) {
          // End of round, go to first entry and increment round
          set((state) => ({
            currentTurnId: entries[0].id,
            roundNumber: state.roundNumber + 1,
          }));
        } else {
          // Move to next entry
          set({ currentTurnId: entries[currentIndex + 1].id });
        }
      },

      previousTurn: () => {
        const { entries, currentTurnId } = get();
        
        if (entries.length === 0) return;

        const currentIndex = entries.findIndex((entry) => entry.id === currentTurnId);
        
        if (currentIndex === -1 || currentIndex === 0) {
          // Go to last entry and potentially decrement round
          set((state) => ({
            currentTurnId: entries[entries.length - 1].id,
            roundNumber: Math.max(1, state.roundNumber - 1),
          }));
        } else {
          // Move to previous entry
          set({ currentTurnId: entries[currentIndex - 1].id });
        }
      },

      setTurnByCharacterId: (characterId) => {
        const { entries } = get();
        const entry = entries.find((e) => e.character_id === characterId);
        if (entry) {
          set({ currentTurnId: entry.id });
        }
      },

      // Round Management
      nextRound: () => {
        set((state) => ({
          roundNumber: state.roundNumber + 1,
          currentTurnId: state.entries.length > 0 ? state.entries[0].id : null,
        }));
      },

      setRound: (round) => {
        set({ roundNumber: Math.max(1, round) });
      },

      // Initiative Controls
      startInitiative: () => {
        const { entries } = get();
        set({
          isActive: true,
          roundNumber: 1,
          currentTurnId: entries.length > 0 ? entries[0].id : null,
          error: null,
        });
      },

      endInitiative: () => {
        set({
          isActive: false,
          currentTurnId: null,
          roundNumber: 1,
        });
      },

      sortByInitiative: () => {
        set((state) => ({
          entries: [...state.entries].sort((a, b) => b.initiative_roll - a.initiative_roll),
        }));
      },

      rollInitiative: (characterId, modifier) => {
        const roll = Math.floor(Math.random() * 20) + 1 + modifier;
        
        // Update the entry with the new roll
        const { updateEntry } = get();
        const entry = get().entries.find((e) => e.character_id === characterId);
        if (entry) {
          updateEntry(entry.id, { initiative_roll: roll });
        }
        
        return roll;
      },

      // Loading States
      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      setError: (error) => {
        set({ error });
      },

      // Utility Actions
      getCurrentTurnEntry: () => {
        const { entries, currentTurnId } = get();
        return entries.find((entry) => entry.id === currentTurnId) || null;
      },

      getNextTurnEntry: () => {
        const { entries, currentTurnId } = get();
        
        if (entries.length === 0) return null;

        const currentIndex = entries.findIndex((entry) => entry.id === currentTurnId);
        
        if (currentIndex === -1) {
          return entries[0];
        } else if (currentIndex === entries.length - 1) {
          return entries[0]; // Wrap around to first
        } else {
          return entries[currentIndex + 1];
        }
      },

      isCharacterTurn: (characterId) => {
        const currentEntry = get().getCurrentTurnEntry();
        return currentEntry?.character_id === characterId;
      },

      getTurnOrder: () => {
        return get().entries;
      },
    }),
    {
      name: 'initiative-store',
    }
  )
);