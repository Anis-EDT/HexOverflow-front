// src/components/inventory/PotionSection.tsx
import React from 'react';
import { useMutation } from '@tanstack/react-query';
import { Heart, Zap, Target, FlaskConical } from 'lucide-react';
import { api } from '../../lib/api';
import { Character, InventoryItem } from '../../types';
import { getPotionColor, getPotionTypeLabel } from '../../constants/items';

interface PotionSectionProps {
  inventory: InventoryItem[];
  character: Character;
  onCharacterUpdate: (character: Character) => void;
  onInventoryUpdate: () => void;
}

interface PotionTypeCardProps {
  type: 'hp' | 'mp' | 'ap';
  icon: React.ReactNode;
  label: string;
  potions: InventoryItem[];
  onUse: (potionId: string) => void;
  isUsing: boolean;
  colorClass: string;
}

const PotionTypeCard: React.FC<PotionTypeCardProps> = ({
  type,
  icon,
  label,
  potions,
  onUse,
  isUsing,
  colorClass
}) => {
  // Get potions by percentage
  const getPotionByPercentage = (percentage: 25 | 50 | 100) => {
    return potions.find(p => p.potion_percentage === percentage && p.quantity > 0);
  };

  const potion25 = getPotionByPercentage(25);
  const potion50 = getPotionByPercentage(50);
  const potion100 = getPotionByPercentage(100);

  const totalPotions = potions.reduce((sum, p) => sum + p.quantity, 0);

  if (totalPotions === 0) {
    return (
      <div className={`${colorClass} border rounded-lg p-4 opacity-50`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            {icon}
            <span className="font-medium">{label}</span>
          </div>
          <span className="text-xs opacity-60">(0)</span>
        </div>
        
        <div className="grid grid-cols-3 gap-2">
          {[25, 50, 100].map(percentage => (
            <button
              key={percentage}
              disabled
              className="p-2 rounded bg-black/20 opacity-30 cursor-not-allowed text-center"
            >
              <div className="text-sm font-medium">{percentage}%</div>
              <div className="text-xs">(0)</div>
            </button>
          ))}
        </div>
        
        <div className="text-xs opacity-60 text-center mt-2">
          No potions available
        </div>
      </div>
    );
  }

  return (
    <div className={`${colorClass} border rounded-lg p-4`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          {icon}
          <span className="font-medium">{label}</span>
        </div>
        <span className="text-xs opacity-80">({totalPotions})</span>
      </div>
      
      <div className="grid grid-cols-3 gap-2">
        {/* 25% Potion */}
        <button
          onClick={() => potion25 && onUse(potion25.id)}
          disabled={!potion25 || isUsing}
          className={`p-2 rounded transition-all text-center ${
            potion25 && !isUsing
              ? 'bg-black/20 hover:bg-black/30 cursor-pointer'
              : 'bg-black/10 opacity-40 cursor-not-allowed'
          }`}
        >
          <div className="text-sm font-medium">25%</div>
          <div className="text-xs">({potion25?.quantity || 0})</div>
        </button>

        {/* 50% Potion */}
        <button
          onClick={() => potion50 && onUse(potion50.id)}
          disabled={!potion50 || isUsing}
          className={`p-2 rounded transition-all text-center ${
            potion50 && !isUsing
              ? 'bg-black/20 hover:bg-black/30 cursor-pointer'
              : 'bg-black/10 opacity-40 cursor-not-allowed'
          }`}
        >
          <div className="text-sm font-medium">50%</div>
          <div className="text-xs">({potion50?.quantity || 0})</div>
        </button>

        {/* 100% Potion */}
        <button
          onClick={() => potion100 && onUse(potion100.id)}
          disabled={!potion100 || isUsing}
          className={`p-2 rounded transition-all text-center ${
            potion100 && !isUsing
              ? 'bg-black/20 hover:bg-black/30 cursor-pointer'
              : 'bg-black/10 opacity-40 cursor-not-allowed'
          }`}
        >
          <div className="text-sm font-medium">100%</div>
          <div className="text-xs">({potion100?.quantity || 0})</div>
        </button>
      </div>
      
      {isUsing && (
        <div className="text-xs opacity-80 text-center mt-2">
          Using...
        </div>
      )}
    </div>
  );
};

const PotionSection: React.FC<PotionSectionProps> = ({
  inventory,
  character,
  onCharacterUpdate,
  onInventoryUpdate
}) => {
  // Mutation for using potions
  const usePotionMutation = useMutation({
    mutationFn: (potionId: string) => api.usePotion(character.id, potionId),
    onSuccess: (response) => {
      onCharacterUpdate(response.character);
      onInventoryUpdate();
    },
  });

  const handleUsePotion = (potionId: string) => {
    usePotionMutation.mutate(potionId);
  };

  // Group potions by type
  const potions = inventory.filter(item => item.is_potion);
  const hpPotions = potions.filter(p => p.potion_type === 'hp');
  const mpPotions = potions.filter(p => p.potion_type === 'mp');
  const apPotions = potions.filter(p => p.potion_type === 'ap');

  const totalPotions = potions.reduce((sum, p) => sum + p.quantity, 0);

  const colorClasses = {
    hp: 'bg-red-500/20 border-red-500/30 text-red-400',
    mp: 'bg-blue-500/20 border-blue-500/30 text-blue-400',
    ap: 'bg-green-500/20 border-green-500/30 text-green-400',
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
      <div className="flex items-center space-x-2 mb-6">
        <FlaskConical className="h-5 w-5 text-slate-400" />
        <h3 className="text-lg font-semibold text-white">Quick Use Potions</h3>
        <span className="text-sm text-slate-400">({totalPotions} available)</span>
      </div>

      {totalPotions === 0 ? (
        <div className="text-center py-12">
          <FlaskConical className="h-12 w-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">No potions available</p>
          <p className="text-sm text-slate-500 mt-1">Add potions to your inventory for quick access</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <PotionTypeCard
            type="hp"
            icon={<Heart className="h-4 w-4" />}
            label="Health Potions"
            potions={hpPotions}
            onUse={handleUsePotion}
            isUsing={usePotionMutation.isPending}
            colorClass={colorClasses.hp}
          />

          <PotionTypeCard
            type="mp"
            icon={<Zap className="h-4 w-4" />}
            label="Mana Potions"
            potions={mpPotions}
            onUse={handleUsePotion}
            isUsing={usePotionMutation.isPending}
            colorClass={colorClasses.mp}
          />

          <PotionTypeCard
            type="ap"
            icon={<Target className="h-4 w-4" />}
            label="Action Point Potions"
            potions={apPotions}
            onUse={handleUsePotion}
            isUsing={usePotionMutation.isPending}
            colorClass={colorClasses.ap}
          />
        </div>
      )}

      {usePotionMutation.isError && (
        <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
          <p className="text-red-400 text-sm">
            Failed to use potion. Please try again.
          </p>
        </div>
      )}
    </div>
  );
};

export default PotionSection;