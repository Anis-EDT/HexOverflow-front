// src/components/inventory/PotionSection.tsx
import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Heart, Zap, Target, FlaskConical, Plus, Minus, X } from 'lucide-react';
import { api } from '../../lib/api';
import { Character, InventoryItem } from '../../types';
import { getPotionColor, getPotionTypeLabel } from '../../constants/items';

interface PotionSectionProps {
  inventory: InventoryItem[];
  character: Character;
  onCharacterUpdate: (character: Character) => void;
  onInventoryUpdate: () => void;
}

interface ToastProps {
  message: string;
  type: 'error' | 'warning';
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  const bgColor = type === 'error' ? 'bg-red-500/20 border-red-500/30' : 'bg-yellow-500/20 border-yellow-500/30';
  const textColor = type === 'error' ? 'text-red-400' : 'text-yellow-400';
  
  return (
    <div className={`fixed top-4 right-4 ${bgColor} border rounded-lg p-3 z-50 flex items-center space-x-2`}>
      <span className={`text-sm ${textColor}`}>{message}</span>
      <button onClick={onClose} className={`${textColor} hover:opacity-70`}>
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

interface PotionTypeCardProps {
  type: 'hp' | 'mp' | 'ap';
  icon: React.ReactNode;
  label: string;
  potions: InventoryItem[];
  onUse: (potionId: string) => void;
  onUpdateQuantity: (potionId: string, newQuantity: number) => void;
  isUsing: boolean;
  isUpdating: boolean;
  colorClass: string;
  onShowToast: (message: string, type: 'error' | 'warning') => void;
}

const PotionTypeCard: React.FC<PotionTypeCardProps> = ({
  type,
  icon,
  label,
  potions,
  onUse,
  onUpdateQuantity,
  isUsing,
  isUpdating,
  colorClass,
  onShowToast
}) => {
  // Get potions by percentage
  const getPotionByPercentage = (percentage: 25 | 50 | 100) => {
    return potions.find(p => p.potion_percentage === percentage);
  };

  const potion25 = getPotionByPercentage(25);
  const potion50 = getPotionByPercentage(50);
  const potion100 = getPotionByPercentage(100);

  const totalPotions = potions.reduce((sum, p) => sum + p.quantity, 0);

  const PotionButton: React.FC<{ 
    percentage: number; 
    potion: InventoryItem | undefined;
  }> = ({ percentage, potion }) => {
    const quantity = potion?.quantity || 0;
    const hasPotion = quantity > 0;

    const handleMainClick = () => {
      if (hasPotion && potion) {
        onUse(potion.id);
      } else {
        onShowToast('No potions available to use', 'warning');
      }
    };

    const handleDecrease = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (potion && quantity > 0) {
        onUpdateQuantity(potion.id, quantity - 1);
      }
    };

    const handleIncrease = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (potion) {
        onUpdateQuantity(potion.id, quantity + 1);
      }
    };

    return (
      <div className="relative group">
        <button
          onClick={handleMainClick}
          className={`relative p-2 rounded transition-all text-center w-full ${
            hasPotion
              ? 'bg-black/20 hover:bg-black/30 cursor-pointer'
              : 'bg-black/10 opacity-60 cursor-pointer hover:opacity-80'
          }`}
        >
          <div className="text-sm font-medium">{percentage}%</div>
          <div className="text-xs">({quantity})</div>
        </button>

        {/* Hover Quantity Controls - Always show */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          {/* Decrease Button - show if quantity > 0 */}
          {quantity > 0 && (
            <button
              onClick={handleDecrease}
              className="absolute top-1 left-1 w-4 h-4 bg-black/80 hover:bg-black/90 rounded-full flex items-center justify-center transition-colors pointer-events-auto z-10"
              title="Decrease quantity"
            >
              <Minus className="w-2 h-2 text-white" />
            </button>
          )}

          {/* Increase Button - always show (even when quantity is 0) */}
          <button
            onClick={handleIncrease}
            className="absolute top-1 right-1 w-4 h-4 bg-black/80 hover:bg-black/90 rounded-full flex items-center justify-center transition-colors pointer-events-auto z-10"
            title="Increase quantity"
          >
            <Plus className="w-2 h-2 text-white" />
          </button>
        </div>

        {/* Update indicator - REMOVED THE UGLY PURPLE DOT */}
      </div>
    );
  };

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
        <PotionButton percentage={25} potion={potion25} />
        <PotionButton percentage={50} potion={potion50} />
        <PotionButton percentage={100} potion={potion100} />
      </div>
    </div>
  );
};

const PotionSection: React.FC<PotionSectionProps> = ({
  inventory,
  character,
  onCharacterUpdate,
  onInventoryUpdate
}) => {
  const queryClient = useQueryClient();
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'warning' } | null>(null);

  // Mutations
  const usePotionMutation = useMutation({
    mutationFn: (potionId: string) => api.usePotion(character.id, potionId),
    onSuccess: (response) => {
      onCharacterUpdate(response.character);
      onInventoryUpdate();
    },
    onError: () => {
      showToast('Failed to use potion', 'error');
    }
  });

  const updateQuantityMutation = useMutation({
    mutationFn: ({ potionId, quantity }: { potionId: string; quantity: number }) => 
      api.updateInventoryItem(potionId, { quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory', character.id] });
    },
    onError: () => {
      showToast('Failed to update quantity', 'error');
    }
  });

  const handleUsePotion = (potionId: string) => {
    usePotionMutation.mutate(potionId);
  };

  const handleUpdateQuantity = (potionId: string, newQuantity: number) => {
    if (newQuantity < 0) return; // Allow 0 now
    updateQuantityMutation.mutate({ potionId, quantity: newQuantity });
  };

  const showToast = (message: string, type: 'error' | 'warning') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000); // Auto-hide after 3 seconds
  };

  const closeToast = () => {
    setToast(null);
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
    <>
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
        <div className="flex items-center space-x-2 mb-6">
          <FlaskConical className="h-5 w-5 text-slate-400" />
          <h3 className="text-lg font-semibold text-white">Quick Use Potions</h3>
          <span className="text-sm text-slate-400">({totalPotions} available)</span>
        </div>

        {potions.length === 0 ? (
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
              onUpdateQuantity={handleUpdateQuantity}
              isUsing={usePotionMutation.isPending}
              isUpdating={updateQuantityMutation.isPending}
              colorClass={colorClasses.hp}
              onShowToast={showToast}
            />

            <PotionTypeCard
              type="mp"
              icon={<Zap className="h-4 w-4" />}
              label="Mana Potions"
              potions={mpPotions}
              onUse={handleUsePotion}
              onUpdateQuantity={handleUpdateQuantity}
              isUsing={usePotionMutation.isPending}
              isUpdating={updateQuantityMutation.isPending}
              colorClass={colorClasses.mp}
              onShowToast={showToast}
            />

            <PotionTypeCard
              type="ap"
              icon={<Target className="h-4 w-4" />}
              label="Action Point Potions"
              potions={apPotions}
              onUse={handleUsePotion}
              onUpdateQuantity={handleUpdateQuantity}
              isUsing={usePotionMutation.isPending}
              isUpdating={updateQuantityMutation.isPending}
              colorClass={colorClasses.ap}
              onShowToast={showToast}
            />
          </div>
        )}
      </div>

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={closeToast}
        />
      )}
    </>
  );
};

export default PotionSection;