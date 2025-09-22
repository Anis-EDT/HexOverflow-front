// src/components/inventory/ItemCard.tsx
import React from 'react';
import { 
  Sword, 
  Shield, 
  Gem, 
  Package, 
  Star,
  Coins,
  Zap
} from 'lucide-react';
import { InventoryItem } from '../../types';
import { getItemCategory } from '../../constants/items';

interface ItemCardProps {
  item: InventoryItem;
  onClick: () => void;
}

const ItemCard: React.FC<ItemCardProps> = ({ item, onClick }) => {
  // Get item icon based on type
  const getItemIcon = () => {
    const category = getItemCategory(item);
    
    if (category === 'equipment') {
      if (item.item_type === 'weapon') return <Sword className="h-5 w-5" />;
      if (item.item_type === 'armor') return <Shield className="h-5 w-5" />;
      return <Gem className="h-5 w-5" />;
    }
    
    return <Package className="h-5 w-5" />;
  };

  // Get item type display
  const getItemTypeDisplay = () => {
    if (item.equipment_type) {
      return item.equipment_type.replace('_', ' ');
    }
    return item.item_type || 'Item';
  };

  // Calculate total value
  const totalValue = item.quantity * item.unit_price;

  return (
    <button
      onClick={onClick}
      className="w-full bg-slate-700/50 hover:bg-slate-700/70 border border-slate-600 rounded-lg p-4 text-left transition-all duration-200 hover:border-slate-500"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="text-slate-400">
            {getItemIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-white truncate">{item.name}</h4>
            <p className="text-xs text-slate-400 capitalize">
              {getItemTypeDisplay()}
            </p>
          </div>
        </div>
        
        {/* Quantity badge */}
        {item.quantity > 1 && (
          <span className="flex-shrink-0 bg-slate-600 text-white text-xs px-2 py-1 rounded-full">
            x{item.quantity}
          </span>
        )}
      </div>

      {/* Description */}
      {item.description && (
        <p className="text-sm text-slate-300 mb-3 line-clamp-2">
          {item.description}
        </p>
      )}

      {/* Equipment Status */}
      {item.is_equipped && (
        <div className="flex items-center space-x-1 mb-2">
          <Star className="h-3 w-3 text-yellow-400 fill-current" />
          <span className="text-xs text-yellow-400 font-medium">Equipped</span>
          {item.equipment_slot && (
            <span className="text-xs text-slate-400">
              ({item.equipment_slot.replace('_', ' ')})
            </span>
          )}
        </div>
      )}

      {/* Magic Properties */}
      {item.magic_bonus && item.magic_bonus > 0 && (
        <div className="flex items-center space-x-1 mb-2">
          <Zap className="h-3 w-3 text-purple-400" />
          <span className="text-xs text-purple-400 font-medium">
            +{item.magic_bonus} Magic Item
          </span>
        </div>
      )}

      {/* Stats Row */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center space-x-3">
          {/* Value */}
          {totalValue > 0 && (
            <div className="flex items-center space-x-1 text-yellow-400">
              <Coins className="h-3 w-3" />
              <span>{totalValue}g</span>
            </div>
          )}
          
          {/* Weight */}
          {item.weight && item.weight > 0 && (
            <div className="flex items-center space-x-1 text-slate-400">
              <span>{item.weight}kg</span>
            </div>
          )}
        </div>

        {/* Magic Effects Indicator */}
        {item.magical_effects && (
          <div className="text-purple-400">
            <Zap className="h-3 w-3" />
          </div>
        )}
      </div>

      {/* Damage/AC Bonus */}
      {(item.damage_dice || item.armor_class_bonus) && (
        <div className="mt-2 pt-2 border-t border-slate-600">
          <div className="flex items-center space-x-3 text-xs">
            {item.damage_dice && (
              <span className="text-red-400 font-medium">
                Damage: {item.damage_dice}
              </span>
            )}
            {item.armor_class_bonus && item.armor_class_bonus > 0 && (
              <span className="text-blue-400 font-medium">
                AC: +{item.armor_class_bonus}
              </span>
            )}
          </div>
        </div>
      )}
    </button>
  );
};

export default ItemCard;