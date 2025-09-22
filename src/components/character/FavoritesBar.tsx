// src/components/character/FavoritesBar.tsx
import React from 'react';
import { Star, Zap, Loader2, AlertTriangle } from 'lucide-react';
import type { Character, Spell } from '../../types';

interface FavoritesBarProps {
  favoriteSpells: Spell[];
  character: Character;
  onCast: (spell: Spell) => void;
  onSpellClick: (spell: Spell) => void;
  canCastSpell: (spell: Spell) => boolean;
  isCasting: boolean;
}

export const FavoritesBar: React.FC<FavoritesBarProps> = ({
  favoriteSpells,
  character,
  onCast,
  onSpellClick,
  canCastSpell,
  isCasting
}) => {
  const getResourceCostColor = (cost: number, resourceType: 'ap' | 'mp' | 'hex') => {
    if (cost === 0) return 'text-slate-400';
    
    const available = resourceType === 'ap' ? character.ap_current :
                     resourceType === 'mp' ? character.mp_current : 
                     character.hex_max - character.hex_current;
    
    return cost > available ? 'text-red-400' : 
           resourceType === 'ap' ? 'text-green-400' :
           resourceType === 'mp' ? 'text-blue-400' : 'text-purple-400';
  };

  return (
    <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-4">
      <div className="flex items-center space-x-2 mb-3">
        <Star className="h-4 w-4 text-yellow-400 fill-current" />
        <h3 className="text-white font-medium text-sm">Quick Favorites</h3>
        <div className="flex-1 h-px bg-slate-700"></div>
        <span className="text-slate-400 text-xs">{favoriteSpells.length}/4</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {favoriteSpells.map(spell => {
          const canCast = canCastSpell(spell);
          
          return (
            <div
              key={spell.id}
              className={`bg-slate-700/30 border rounded-lg p-3 transition-all duration-200 ${
                canCast ? 'border-slate-600 hover:border-purple-500/50' : 'border-slate-700/50 opacity-60'
              }`}
            >
              {/* Clickable spell info */}
              <div 
                onClick={() => onSpellClick(spell)}
                className="cursor-pointer hover:bg-slate-600/20 -m-1 p-1 rounded transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-white font-medium text-sm leading-tight truncate">
                    {spell.name}
                  </h4>
                  {spell.uses_per_day && (
                    <span className={`text-xs ml-2 ${
                      spell.daily_uses_remaining === 0 ? 'text-red-400' : 'text-slate-300'
                    }`}>
                      {spell.daily_uses_remaining}/{spell.uses_per_day}
                    </span>
                  )}
                </div>

                {/* Resource costs */}
                <div className="flex items-center space-x-2 text-xs mb-2">
                  <span className={getResourceCostColor(spell.ap_cost, 'ap')}>
                    {spell.ap_cost} AP
                  </span>
                  <span className={getResourceCostColor(spell.mp_cost, 'mp')}>
                    {spell.mp_cost} MP
                  </span>
                  <span className={getResourceCostColor(spell.hex_cost, 'hex')}>
                    +{spell.hex_cost} HEX
                  </span>
                </div>
              </div>

              {/* Cast button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCast(spell);
                }}
                disabled={!canCast || isCasting || spell.is_passive}
                className={`w-full px-2 py-1.5 text-xs font-medium rounded transition-colors flex items-center justify-center space-x-1 ${
                  spell.is_passive
                    ? 'bg-slate-600/50 text-slate-400 cursor-not-allowed'
                    : canCast
                    ? 'bg-purple-600 hover:bg-purple-700 text-white'
                    : 'bg-slate-600/50 text-slate-400 cursor-not-allowed'
                }`}
                title={
                  spell.is_passive ? 'Passive spell' :
                  !canCast ? 'Insufficient resources' : 
                  'Cast spell'
                }
              >
                {isCasting ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Casting...</span>
                  </>
                ) : spell.is_passive ? (
                  <>
                    <Star className="h-3 w-3" />
                    <span>Passive</span>
                  </>
                ) : !canCast ? (
                  <>
                    <AlertTriangle className="h-3 w-3" />
                    <span>Can't Cast</span>
                  </>
                ) : (
                  <>
                    <Zap className="h-3 w-3" />
                    <span>Cast</span>
                  </>
                )}
              </button>
            </div>
          );
        })}

        {/* Add favorite placeholder */}
        {favoriteSpells.length < 4 && (
          <div className="bg-slate-700/20 border-2 border-dashed border-slate-600 rounded-lg p-3 flex items-center justify-center">
            <div className="text-center">
              <Star className="h-4 w-4 text-slate-400 mx-auto mb-1" />
              <p className="text-slate-400 text-xs">Star spells to add to favorites</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};