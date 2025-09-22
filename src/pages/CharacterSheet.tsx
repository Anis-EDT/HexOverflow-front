// src/pages/CharacterSheet.tsx
// Fix the handleCharacterUpdate function

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  ArrowLeft, Loader2, AlertTriangle, 
  User, Scroll, Sword, Package 
} from 'lucide-react';
import { CharacterHeader } from '../components/character/CharacterHeader';
import { CharacterOverviewTab } from '../components/character/CharacterOverviewTab';
import { SpellsTab } from '../components/character/SpellTab';
import InventoryTab from '../components/inventory/InventoryTab';
import { api } from '../lib/api';
import { Character } from '../types';

export const CharacterSheet: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'overview' | 'spells' | 'inventory' | 'combat'>('overview');

  // Fetch character data
  const { 
    data: characterData, 
    isLoading, 
    error 
  } = useQuery({
    queryKey: ['character', id],
    queryFn: () => api.getCharacter(id!),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1
  });

  const character = characterData?.character;

  // FIXED: Handle character updates with immediate cache update
  const handleCharacterUpdate = (updatedCharacter: Character) => {
    // Immediately update the query cache with the new character data
    queryClient.setQueryData(['character', id], {
      character: updatedCharacter
    });
    
    // No need to invalidate immediately - the cache is already updated
    // The UI will reflect the changes instantly because React Query rerenders
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-purple-400 mx-auto mb-4" />
          <p className="text-slate-300">Loading character sheet...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !character) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="p-3 bg-red-500/20 rounded-full w-fit mx-auto mb-4">
            <AlertTriangle className="h-6 w-6 text-red-400" />
          </div>
          <h2 className="text-white font-semibold text-lg mb-2">Character Not Found</h2>
          <p className="text-slate-400 mb-4">
            The character you're looking for doesn't exist or you don't have access to it.
          </p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-md transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800">
      {/* Navigation */}
      <nav className="bg-slate-800/50 backdrop-blur border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Characters</span>
            </button>
            
            <div className="text-white font-medium">
              Character Sheet
            </div>
          </div>
        </div>
      </nav>

      {/* Character Sheet Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Character Header - Will now update instantly */}
        <CharacterHeader 
          character={character} 
          className="mb-8"
          showControls={true}
        />

        <div className="bg-slate-800/50 border border-slate-700 rounded-lg shadow-sm">
          {/* Tab Navigation */}
          <div className="border-b border-slate-700">
            <nav className="flex space-x-8 px-6">
              <button 
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'overview'
                    ? 'border-purple-500 text-purple-400'
                    : 'border-transparent text-slate-400 hover:text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span>Overview</span>
                </div>
              </button>
              <button 
                onClick={() => setActiveTab('spells')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'spells'
                    ? 'border-purple-500 text-purple-400'
                    : 'border-transparent text-slate-400 hover:text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Scroll className="h-4 w-4" />
                  <span>Spells</span>
                </div>
              </button>
              <button 
                onClick={() => setActiveTab('inventory')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'inventory'
                    ? 'border-purple-500 text-purple-400'
                    : 'border-transparent text-slate-400 hover:text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Package className="h-4 w-4" />
                  <span>Inventory</span>
                </div>
              </button>
              <button 
                onClick={() => setActiveTab('combat')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'combat'
                    ? 'border-purple-500 text-purple-400'
                    : 'border-transparent text-slate-400 hover:text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Sword className="h-4 w-4" />
                  <span>Combat</span>
                </div>
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'overview' && (
              <CharacterOverviewTab character={character} />
            )}
            
            {activeTab === 'spells' && (
              <SpellsTab character={character} />
            )}
            
            {activeTab === 'inventory' && (
              <InventoryTab 
                character={character} 
                onCharacterUpdate={handleCharacterUpdate}
              />
            )}
            
            {activeTab === 'combat' && (
              <div className="text-center py-12">
                <Sword className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                <h3 className="text-white font-semibold text-lg mb-2">Combat Actions</h3>
                <p className="text-slate-400 mb-4">
                  Combat tab will be implemented in future tickets.
                </p>
                <div className="text-sm text-slate-500">
                  Coming soon: Combat actions, initiative tracking, and more.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};