// src/components/character/CharacterHeader.tsx
// Character Header Component with live resource tracking, smart controls, and Long Rest

import React, { useState, useCallback, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Heart, Zap, Sparkles, Hexagon, Plus, Minus, 
  Edit2, Save, X, Loader2, User, Crown, AlertTriangle, Bed
} from 'lucide-react';
import { api } from '../../lib/api';
import type { Character, ResourceUpdate } from '../../types';
import { useCharacterStore } from '../../stores/CharacterStore';

interface CharacterHeaderProps {
  character: Character;
  className?: string;
  showControls?: boolean;
  onLongRestSuccess?: () => void; // Callback for when long rest succeeds
}

export const CharacterHeader: React.FC<CharacterHeaderProps> = ({ 
  character, 
  className = '',
  showControls = true,
  onLongRestSuccess
}) => {
  const { updateCharacter } = useCharacterStore();
  const queryClient = useQueryClient();
  
  // Local state for edit mode and optimistic updates
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(character.name);
  const [optimisticResources, setOptimisticResources] = useState({
    hp_current: character.hp_current,
    ap_current: character.ap_current,
    mp_current: character.mp_current,
    hex_current: character.hex_current,
  });

  // Update optimistic resources when character changes
  useEffect(() => {
    setOptimisticResources({
      hp_current: character.hp_current,
      ap_current: character.ap_current,
      mp_current: character.mp_current,
      hex_current: character.hex_current,
    });
  }, [character]);

  // Long rest mutation
  const longRestMutation = useMutation({
    mutationFn: () => api.longRest(character.id),
    onSuccess: (response) => {
      // Update character in store and cache
      updateCharacter(character.id, response.character);
      queryClient.setQueryData(['character', character.id], response);
      queryClient.invalidateQueries({ queryKey: ['spells', character.id] });
      queryClient.invalidateQueries({ queryKey: ['characters'] });
      
      // Update optimistic resources
      setOptimisticResources({
        hp_current: response.character.hp_current,
        ap_current: response.character.ap_current,
        mp_current: response.character.mp_current,
        hex_current: response.character.hex_current,
      });
      
      // Call success callback (for toast notifications in parent)
      onLongRestSuccess?.();
    },
    onError: (error: any) => {
      console.error('Failed to complete long rest:', error);
    }
  });

  // Debounced resource update mutation
  const resourceUpdateMutation = useMutation({
    mutationFn: (resources: ResourceUpdate) => 
      api.updateCharacterResources(character.id, resources),
    onSuccess: (response) => {
      // Update local stores and React Query cache
      updateCharacter(character.id, response.character);
      queryClient.setQueryData(['characters'], (oldData: Character[] | undefined) => {
        if (!oldData) return oldData;
        return oldData.map(char => 
          char.id === character.id ? response.character : char
        );
      });
    },
    onError: () => {
      // Revert optimistic updates on error
      setOptimisticResources({
        hp_current: character.hp_current,
        ap_current: character.ap_current,
        mp_current: character.mp_current,
        hex_current: character.hex_current,
      });
    }
  });

  // Character name update mutation
  const nameUpdateMutation = useMutation({
    mutationFn: (name: string) => 
      api.updateCharacter(character.id, { name }),
    onSuccess: (response) => {
      updateCharacter(character.id, response.character);
      queryClient.invalidateQueries({ queryKey: ['characters'] });
      setIsEditing(false);
    }
  });

  // Handle long rest
  const handleLongRest = () => {
    if (window.confirm('Take a long rest?\n\n• Restore all HP, AP, MP to maximum\n• Reset daily spell uses\n• HEX remains unchanged (homebrew rule)')) {
      longRestMutation.mutate();
    }
  };

  // Resource adjustment with optimistic updates
  const adjustResource = useCallback((
    resource: 'hp' | 'ap' | 'mp' | 'hex',
    change: number
  ) => {
    const currentKey = `${resource}_current` as keyof typeof optimisticResources;
    const maxKey = `${resource}_max` as keyof Character;
    const currentValue = optimisticResources[currentKey];
    const maxValue = character[maxKey] as number;
    
    let newValue = currentValue + change;
    
    // Apply constraints
    if (newValue < 0) newValue = 0;
    if (resource !== 'hex' && newValue > maxValue) newValue = maxValue;
    
    // HEX overflow logic: reset to 0 when reaching or exceeding max
    if (resource === 'hex' && newValue >= maxValue) {
      newValue = 0;
    }
    
    // Optimistic update
    setOptimisticResources(prev => ({
      ...prev,
      [currentKey]: newValue
    }));
    
    // Debounced API call
    const resourceUpdate: ResourceUpdate = {
      [resource]: { current: newValue }
    };
    resourceUpdateMutation.mutate(resourceUpdate);
  }, [optimisticResources, character, resourceUpdateMutation]);

  // Handle name save
  const handleNameSave = () => {
    if (editedName.trim() && editedName !== character.name) {
      nameUpdateMutation.mutate(editedName.trim());
    } else {
      setIsEditing(false);
      setEditedName(character.name);
    }
  };

  // Handle name cancel
  const handleNameCancel = () => {
    setIsEditing(false);
    setEditedName(character.name);
  };

  // Resource bar component
  const ResourceBar = ({ 
    resource,
    label,
    current,
    max,
    color,
    bgColor,
    icon: Icon,
    canAdjust = true
  }: {
    resource: 'hp' | 'ap' | 'mp' | 'hex';
    label: string;
    current: number;
    max: number;
    color: string;
    bgColor: string;
    icon: any;
    canAdjust?: boolean;
  }) => {
    const percentage = Math.round((current / max) * 100);
    const isLow = percentage < 25 && resource !== 'hex';
    const isCritical = percentage < 10;
    
    return (
      <div className="bg-slate-700/30 rounded-lg p-3 space-y-2">
        {/* Resource Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Icon className={`h-4 w-4 ${color} ${isCritical ? 'animate-pulse' : ''}`} />
            <span className="text-sm font-medium text-slate-300">{label}</span>
            {isLow && (
              <AlertTriangle className="h-3 w-3 text-yellow-400" />
            )}
          </div>
          <div className={`text-sm font-bold ${color} ${isCritical ? 'animate-pulse' : ''}`}>
            {current}/{max}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-600 rounded-full h-2.5">
          <div 
            className={`${bgColor} h-2.5 rounded-full transition-all duration-300 ${
              isCritical ? 'animate-pulse' : ''
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Controls */}
        {canAdjust && showControls && (
          <div className="flex items-center justify-between pt-1">
            <div className="flex space-x-1">
              <button
                onClick={() => adjustResource(resource, -1)}
                disabled={current <= 0 || resourceUpdateMutation.isPending}
                className="p-1 rounded bg-slate-600/50 hover:bg-slate-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title={`Decrease ${label}`}
              >
                <Minus className="h-3 w-3 text-slate-300" />
              </button>
            </div>
            
            <div className="flex space-x-1">
              <button
                onClick={() => adjustResource(resource, 1)}
                disabled={(resource !== 'hex' && current >= max) || resourceUpdateMutation.isPending}
                className="p-1 rounded bg-slate-600/50 hover:bg-slate-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title={`Increase ${label}`}
              >
                <Plus className="h-3 w-3 text-slate-300" />
              </button>
            </div>
          </div>
        )}

        {/* Special HEX overflow indicator */}
        {resource === 'hex' && current >= max - 1 && (
          <div className="text-xs text-purple-300 text-center font-medium">
            {current >= max ? 'HEX Overflow!' : 'Near Overflow'}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`bg-slate-800/50 border border-slate-700 rounded-lg shadow-sm p-6 ${className}`}>
      {/* Character Info Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          {/* Character Name */}
          {isEditing ? (
            <div className="flex items-center space-x-2 mb-2">
              <input
                type="text"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                className="text-2xl font-bold bg-slate-700/50 border border-slate-600 rounded px-2 py-1 text-white focus:border-purple-500 focus:outline-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleNameSave();
                  if (e.key === 'Escape') handleNameCancel();
                }}
                autoFocus
              />
              <button
                onClick={handleNameSave}
                disabled={nameUpdateMutation.isPending}
                className="p-1.5 text-green-400 hover:bg-slate-700/50 rounded transition-colors"
                title="Save name"
              >
                {nameUpdateMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
              </button>
              <button
                onClick={handleNameCancel}
                className="p-1.5 text-red-400 hover:bg-slate-700/50 rounded transition-colors"
                title="Cancel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2 mb-2">
              <h2 className="text-2xl font-bold text-white">{character.name}</h2>
              {showControls && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded transition-colors"
                  title="Edit name"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
          
          {/* Character Details */}
          <div className="flex items-center space-x-4 text-slate-400">
            <span className="flex items-center space-x-1">
              <User className="h-4 w-4" />
              <span>Level {character.level}</span>
            </span>
            {character.race && (
              <span>{character.race}</span>
            )}
            {character.class && (
              <span>{character.class}</span>
            )}
            {character.is_public && (
              <span className="flex items-center space-x-1 text-purple-400">
                <Crown className="h-3 w-3" />
                <span className="text-xs">Public</span>
              </span>
            )}
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center space-x-3">
          {/* Loading indicator */}
          {(resourceUpdateMutation.isPending || longRestMutation.isPending) && (
            <div className="flex items-center space-x-2 text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">
                {longRestMutation.isPending ? 'Resting...' : 'Updating...'}
              </span>
            </div>
          )}

          {/* Long Rest Button */}
          {showControls && (
            <button
              onClick={handleLongRest}
              disabled={longRestMutation.isPending}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-medium rounded-md transition-colors flex items-center space-x-2"
              title="Long Rest: Restore HP/AP/MP, reset daily spells (HEX unchanged)"
            >
              {longRestMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Resting...</span>
                </>
              ) : (
                <>
                  <Bed className="h-4 w-4" />
                  <span>Long Rest</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Resource Bars Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ResourceBar
          resource="hp"
          label="HP"
          current={optimisticResources.hp_current}
          max={character.hp_max}
          color="text-red-400"
          bgColor="bg-red-500"
          icon={Heart}
          canAdjust={showControls}
        />
        <ResourceBar
          resource="ap"
          label="AP"
          current={optimisticResources.ap_current}
          max={character.ap_max}
          color="text-green-400"
          bgColor="bg-green-500"
          icon={Zap}
          canAdjust={showControls}
        />
        <ResourceBar
          resource="mp"
          label="MP"
          current={optimisticResources.mp_current}
          max={character.mp_max}
          color="text-blue-400"
          bgColor="bg-blue-500"
          icon={Sparkles}
          canAdjust={showControls}
        />
        <ResourceBar
          resource="hex"
          label="HEX"
          current={optimisticResources.hex_current}
          max={character.hex_max}
          color="text-purple-400"
          bgColor="bg-purple-500"
          icon={Hexagon}
          canAdjust={showControls}
        />
      </div>
    </div>
  );
};