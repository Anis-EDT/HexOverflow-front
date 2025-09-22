// src/components/character/SpellCard.tsx
import React from 'react';
import { 
  Star, 
  Zap, 
  Loader2,
  Clock,
  Target,
  AlertTriangle
} from 'lucide-react';
import type { Character, Spell } from '../../types';

interface SpellCardProps {
  spell: Spell;
  character: Character;
  canCast: boolean;
  isCasting: boolean;
  isFavorite: boolean;
  onCast: () => void;
  onSpellClick: () => void;
  onToggleFavorite: () => void;
}

export const SpellCard: React.FC<SpellCardProps> = ({ 
  spell, 
  character, 
  canCast, 
  isCasting, 
  isFavorite,
  onCast, 
  onSpellClick,
  onToggleFavorite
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
    <div className={`bg-slate-800/50 border rounded-lg shadow-sm transition-all duration-200 hover:shadow-md ${
      canCast ? 'border-slate-600 hover:border-purple-500/50' : 'border-slate-700/50'
    } ${!canCast ? 'opacity-60' : ''}`}>
      {/* Clickable header area */}
      <div 
        onClick={onSpellClick}
        className="p-4 cursor-pointer hover:bg-slate-700/20 transition-colors rounded-t-lg"
      >
        {/* Header with favorite */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h4 className="text-white font-medium leading-tight truncate pr-2">
              {spell.name}
            </h4>
            
            {/* Tags */}
            <div className="flex items-center space-x-1 mt-1">
              {spell.is_passive && (
                <div className="px-1.5 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded">
                  Passive
                </div>
              )}
              {spell.is_concentration && (
                <div className="px-1.5 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded">
                  Concentration
                </div>
              )}
              {spell.is_ritual && (
                <div className="px-1.5 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded">
                  Ritual
                </div>
              )}
            </div>
          </div>

          {/* Favorite button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            className={`p-1 rounded transition-colors ${
              isFavorite 
                ? 'text-yellow-400 hover:text-yellow-300' 
                : 'text-slate-400 hover:text-yellow-400'
            }`}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Star className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Resource Costs */}
        <div className="flex items-center space-x-3 text-sm mb-3">
          <span className={getResourceCostColor(spell.ap_cost, 'ap')}>
            {spell.ap_cost} AP
          </span>
          <span className={getResourceCostColor(spell.mp_cost, 'mp')}>
            {spell.mp_cost} MP
          </span>
          <span className={getResourceCostColor(spell.hex_cost, 'hex')}>
            +{spell.hex_cost} HEX
          </span>
          
          {spell.uses_per_day && (
            <span className={`text-sm ${
              spell.daily_uses_remaining === 0 ? 'text-red-400' : 'text-slate-300'
            }`}>
              {spell.daily_uses_remaining}/{spell.uses_per_day} uses
            </span>
          )}
        </div>

        {/* Quick Info */}
        <div className="flex items-center space-x-4 text-xs text-slate-400">
          {spell.casting_time && (
            <span className="flex items-center space-x-1">
              <Clock className="h-3 w-3" />
              <span>{spell.casting_time}</span>
            </span>
          )}
          {spell.range && (
            <span className="flex items-center space-x-1">
              <Target className="h-3 w-3" />
              <span>{spell.range}</span>
            </span>
          )}
          {spell.damage_dice && (
            <span className="text-orange-400">
              {spell.damage_dice}
            </span>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Click for details
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onCast();
            }}
            disabled={!canCast || isCasting || spell.is_passive}
            className={`px-3 py-1.5 text-sm font-medium rounded transition-colors flex items-center space-x-1.5 ${
              spell.is_passive
                ? 'bg-slate-600/50 text-slate-400 cursor-not-allowed'
                : canCast
                ? 'bg-purple-600 hover:bg-purple-700 text-white'
                : 'bg-slate-600/50 text-slate-400 cursor-not-allowed'
            }`}
            title={
              spell.is_passive ? 'Passive spell - always active' :
              !canCast ? 'Insufficient resources or no uses remaining' : 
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
      </div>
    </div>
  );
};