// src/components/character/SpellsTab.tsx
import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Scroll, 
  Plus, 
  Search,
  Filter,
  Bed,
  Loader2,
  Sparkles
} from 'lucide-react';
import { api } from '../../lib/api';
import { useCharacterStore } from '../../stores/characterStore';
import type { Character, Spell } from '../../types';
import { TYPES } from '../../constants';
import { SpellCard } from './SpellCard';
import SpellModal from './SpellModal';
import { ToastNotification } from './ToastNotification';
import { FavoritesBar } from './FavoritesBar';

interface SpellsTabProps {
  character: Character;
}

export const SpellsTab: React.FC<SpellsTabProps> = ({ character }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedSpell, setSelectedSpell] = useState<Spell | null>(null);
  const [showSpellModal, setShowSpellModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'available' | 'daily' | 'favorites'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState<number | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string | 'all'>('all');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showToast, setShowToast] = useState<string | null>(null);
  
  const queryClient = useQueryClient();
  const { updateCharacterResources } = useCharacterStore();

  // Load favorites from localStorage
  useEffect(() => {
    const savedFavorites = localStorage.getItem(`favorites_${character.id}`);
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, [character.id]);

  // Save favorites to localStorage
  const updateFavorites = (newFavorites: string[]) => {
    setFavorites(newFavorites);
    localStorage.setItem(`favorites_${character.id}`, JSON.stringify(newFavorites));
  };

  // Fetch character spells
  const { 
    data: spellsData, 
    isLoading: spellsLoading 
  } = useQuery({
    queryKey: ['spells', character.id],
    queryFn: () => api.getCharacterSpells(character.id),
    staleTime: 5 * 60 * 1000,
    retry: 1
  });

  const spells = spellsData?.spells || [];

  // Cast spell mutation
  const castSpellMutation = useMutation({
    mutationFn: ({ spellId }: { spellId: string }) => 
      api.castSpell(character.id, { spellId }),
    onSuccess: (data) => {
      const oldHex = character.hex_current;
      const newHex = data.character.hex_current;
      
      // Check for HEX overflow
      if (oldHex > newHex && newHex === 0) {
        showToastMessage('⚡ HEX Overflow! Corruption reset to 0', 'hex');
      }
      
      updateCharacterResources(data.character);
      queryClient.invalidateQueries({ queryKey: ['spells', character.id] });
      queryClient.invalidateQueries({ queryKey: ['character', character.id] });
      
      if (showSpellModal) {
        setShowSpellModal(false);
        setSelectedSpell(null);
      }
    },
    onError: (error: any) => {
      console.error('Failed to cast spell:', error);
      showToastMessage('Failed to cast spell. Check your resources.', 'error');
    }
  });

  const showToastMessage = (message: string, type: 'success' | 'error' | 'hex') => {
    setShowToast(`${type}:${message}`);
    setTimeout(() => setShowToast(null), 4000);
  };

  const handleCastSpell = (spell: Spell) => {
    // Validation checks
    if (spell.ap_cost > character.ap_current) {
      showToastMessage(`Insufficient AP! Need ${spell.ap_cost}, have ${character.ap_current}`, 'error');
      return;
    }
    if (spell.mp_cost > character.mp_current) {
      showToastMessage(`Insufficient MP! Need ${spell.mp_cost}, have ${character.mp_current}`, 'error');
      return;
    }
    if (spell.uses_per_day && spell.daily_uses_remaining === 0) {
      showToastMessage('No daily uses remaining for this spell!', 'error');
      return;
    }

    castSpellMutation.mutate({ spellId: spell.id });
  };

  const toggleFavorite = (spellId: string) => {
    const newFavorites = favorites.includes(spellId)
      ? favorites.filter(id => id !== spellId)
      : [...favorites, spellId];
    updateFavorites(newFavorites);
  };

  const openSpellModal = (spell: Spell) => {
    setSelectedSpell(spell);
    setShowSpellModal(true);
  };

  const canCastSpell = (spell: Spell) => {
    return spell.ap_cost <= character.ap_current &&
           spell.mp_cost <= character.mp_current &&
           (!spell.uses_per_day || spell.daily_uses_remaining > 0);
  };

  // Filtered and searched spells
  const filteredSpells = useMemo(() => {
    let filtered = spells;

    // Text search
    if (searchTerm) {
      filtered = filtered.filter(spell => 
        spell.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        spell.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Level filter
    if (levelFilter !== 'all') {
      filtered = filtered.filter(spell => spell.spell_level === levelFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(spell => spell.spell_type === categoryFilter);
    }

    // Main filter
    if (filter === 'available') {
      filtered = filtered.filter(canCastSpell);
    } else if (filter === 'daily') {
      filtered = filtered.filter(spell => spell.uses_per_day !== null);
    } else if (filter === 'favorites') {
      filtered = filtered.filter(spell => favorites.includes(spell.id));
    }

    return filtered;
  }, [spells, searchTerm, levelFilter, categoryFilter, filter, favorites, character]);

  // Favorite spells for quick access
  const favoriteSpells = spells.filter(spell => favorites.includes(spell.id)).slice(0, 4);

  // Group spells by level
  const groupedSpells = filteredSpells.reduce((acc, spell) => {
    const level = spell.spell_level;
    if (!acc[level]) acc[level] = [];
    acc[level].push(spell);
    return acc;
  }, {} as Record<number, Spell[]>);

  if (spellsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-purple-400 mx-auto mb-4" />
          <p className="text-slate-300">Loading spells...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notifications */}
      {showToast && (
        <ToastNotification 
          message={showToast} 
          onClose={() => setShowToast(null)} 
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-white font-semibold text-xl flex items-center space-x-2">
            <Scroll className="h-6 w-6 text-purple-400" />
            <span>Spells & Abilities</span>
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            {spells.length} spells total • {filteredSpells.length} shown • Smart casting enabled
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-md transition-colors flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>New Spell</span>
          </button>
        </div>
      </div>

      {/* Favorites Bar */}
      {favoriteSpells.length > 0 && (
        <FavoritesBar 
          favoriteSpells={favoriteSpells}
          character={character}
          onCast={handleCastSpell}
          onSpellClick={openSpellModal}
          canCastSpell={canCastSpell}
          isCasting={castSpellMutation.isPending}
        />
      )}

      {/* Search and Filters */}
      <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-4 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search spells by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          {/* Main Filter Tabs */}
          <div className="flex rounded-md bg-slate-700/30 p-1">
            {[
              { key: 'all', label: 'All' },
              { key: 'available', label: 'Available' },
              { key: 'daily', label: 'Daily' },
              { key: 'favorites', label: 'Favorites' }
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key as any)}
                className={`px-3 py-1.5 text-sm font-medium rounded transition-colors ${
                  filter === key
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-slate-600/50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Level Filter */}
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="px-3 py-1.5 bg-slate-700/50 border border-slate-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Levels</option>
            <option value={0}>Cantrips</option>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(level => (
              <option key={level} value={level}>Level {level}</option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-700/50 border border-slate-600 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Types</option>
            {TYPES.map(type => (
              <option key={type.id} value={type.id}>{type.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Empty State */}
      {filteredSpells.length === 0 && spells.length === 0 && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-8 text-center">
          <Sparkles className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-lg mb-2">No Spells Yet</h3>
          <p className="text-slate-400 mb-4">
            Create your first spell to start building your magical arsenal.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-md transition-colors"
          >
            Create First Spell
          </button>
        </div>
      )}

      {/* No Results State */}
      {filteredSpells.length === 0 && spells.length > 0 && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-8 text-center">
          <Filter className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-lg mb-2">No Spells Found</h3>
          <p className="text-slate-400 mb-4">
            Try adjusting your search or filters to find spells.
          </p>
        </div>
      )}

      {/* Spell Groups by Level */}
      {Object.keys(groupedSpells)
        .map(Number)
        .sort((a, b) => a - b)
        .map(level => (
          <div key={level} className="space-y-3">
            <div className="flex items-center space-x-2">
              <h3 className="text-white font-medium">
                {level === 0 ? 'Cantrips' : `Level ${level} Spells`}
              </h3>
              <div className="flex-1 h-px bg-slate-700"></div>
              <span className="text-slate-400 text-sm">
                {groupedSpells[level].length} spell{groupedSpells[level].length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {groupedSpells[level].map(spell => (
                <SpellCard
                  key={spell.id}
                  spell={spell}
                  character={character}
                  canCast={canCastSpell(spell)}
                  isCasting={castSpellMutation.isPending}
                  isFavorite={favorites.includes(spell.id)}
                  onCast={() => handleCastSpell(spell)}
                  onSpellClick={() => openSpellModal(spell)}
                  onToggleFavorite={() => toggleFavorite(spell.id)}
                />
              ))}
            </div>
          </div>
        ))}

      {/* Modals */}
      {(showCreateModal || showSpellModal) && (
        <SpellModal
          spell={showSpellModal ? selectedSpell : null}
          character={character}
          canCast={selectedSpell ? canCastSpell(selectedSpell) : false}
          onCast={selectedSpell ? () => handleCastSpell(selectedSpell) : undefined}
          isCasting={castSpellMutation.isPending}
          onClose={() => {
            setShowCreateModal(false);
            setShowSpellModal(false);
            setSelectedSpell(null);
          }}
          onSuccess={() => {
            setShowCreateModal(false);
            setShowSpellModal(false);
            setSelectedSpell(null);
            queryClient.invalidateQueries({ queryKey: ['spells', character.id] });
          }}
        />
      )}
    </div>
  );
};