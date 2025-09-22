// src/components/inventory/ItemModal.tsx
import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { 
  X, 
  Save, 
  Trash2, 
  Package,
  FlaskConical
} from 'lucide-react';
import { api } from '../../lib/api';
import { Character, InventoryItem, ItemFormData } from '../../types';
import { 
  ITEM_TYPES, 
  EQUIPMENT_SLOTS, 
  EQUIPMENT_TYPES, 
  POTION_TYPES, 
  POTION_PERCENTAGES 
} from '../../constants/items';

interface ItemModalProps {
  item: InventoryItem | null;
  character: Character;
  onClose: () => void;
  onSuccess: () => void;
  onDelete?: () => void;
  isDeleting?: boolean;
}

const ItemModal: React.FC<ItemModalProps> = ({
  item,
  character,
  onClose,
  onSuccess,
  onDelete,
  isDeleting = false
}) => {
  const isCreate = !item;
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<ItemFormData>({
    name: '',
    description: '',
    quantity: 1,
    unit_price: 0,
    item_type: 'misc',
    weight: 0,
    is_potion: false,
    is_equipped: false,
    magic_bonus: 0,
  });

  // Initialize form data
  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name,
        description: item.description || '',
        quantity: item.quantity,
        unit_price: item.unit_price,
        item_type: item.item_type || 'misc',
        weight: item.weight || 0,
        is_potion: item.is_potion,
        potion_type: item.potion_type,
        potion_percentage: item.potion_percentage,
        is_equipped: item.is_equipped,
        equipment_slot: item.equipment_slot,
        equipment_type: item.equipment_type,
        magic_bonus: item.magic_bonus || 0,
        magical_effects: item.magical_effects || '',
        damage_dice: item.damage_dice || '',
        armor_class_bonus: item.armor_class_bonus || 0,
        stat_bonuses: item.stat_bonuses || {},
      });
    }
  }, [item]);

  // Auto-generate potion name and description
  const updatePotionData = (potionType: string, percentage: number) => {
    const typeLabel = potionType.toUpperCase();
    const name = `${typeLabel} Potion ${percentage}%`;
    const description = `Restores ${percentage}% of maximum ${typeLabel}`;
    
    setFormData(prev => ({
      ...prev,
      name,
      description,
      item_type: 'consumable'
    }));
  };

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: ItemFormData) => api.createInventoryItem(character.id, data),
    onSuccess,
  });

  const updateMutation = useMutation({
    mutationFn: (data: ItemFormData) => api.updateInventoryItem(item!.id, data),
    onSuccess,
  });

  // Handlers
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalData = {
      ...formData,
      total_value: formData.quantity! * formData.unit_price!,
    };

    if (isCreate) {
      createMutation.mutate(finalData);
    } else {
      updateMutation.mutate(finalData);
    }
  };

  const handleInputChange = (field: keyof ItemFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-update potion name/description when type or percentage changes
    if (formData.is_potion && (field === 'potion_type' || field === 'potion_percentage')) {
      const newType = field === 'potion_type' ? value : formData.potion_type || 'hp';
      const newPercentage = field === 'potion_percentage' ? value : formData.potion_percentage || 25;
      updatePotionData(newType, newPercentage);
    }
  };

  // Handle potion toggle
  const handlePotionToggle = (isPotion: boolean) => {
    setFormData(prev => ({ ...prev, is_potion: isPotion }));
    
    if (isPotion) {
      const defaultType = 'hp';
      const defaultPercentage = 25;
      updatePotionData(defaultType, defaultPercentage);
      setFormData(prev => ({
        ...prev,
        is_potion: true,
        potion_type: defaultType,
        potion_percentage: defaultPercentage,
        is_equipped: false // Potions can't be equipped
      }));
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center space-x-2">
            {formData.is_potion ? (
              <FlaskConical className="h-5 w-5 text-slate-400" />
            ) : (
              <Package className="h-5 w-5 text-slate-400" />
            )}
            <h2 className="text-lg font-semibold text-white">
              {isCreate ? 'Create New Item' : `Edit ${item?.name}`}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Potion Toggle */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="is_potion"
                checked={formData.is_potion}
                onChange={(e) => handlePotionToggle(e.target.checked)}
                className="rounded bg-slate-700 border-slate-600 text-purple-600 focus:ring-purple-500"
              />
              <label htmlFor="is_potion" className="text-sm font-medium text-slate-300">
                This is a potion (standardized name/description)
              </label>
            </div>
          </div>

          {/* Potion Configuration */}
          {formData.is_potion ? (
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-slate-300 uppercase tracking-wide">
                Potion Configuration
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Potion Type
                  </label>
                  <select
                    value={formData.potion_type || 'hp'}
                    onChange={(e) => handleInputChange('potion_type', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {POTION_TYPES.map(type => (
                      <option key={type} value={type}>
                        {type.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Restoration %
                  </label>
                  <select
                    value={formData.potion_percentage || 25}
                    onChange={(e) => handleInputChange('potion_percentage', parseInt(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {POTION_PERCENTAGES.map(percent => (
                      <option key={percent} value={percent}>
                        {percent}%
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.quantity}
                    onChange={(e) => handleInputChange('quantity', parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Auto-generated name/description preview */}
              <div className="bg-slate-700/30 rounded-lg p-4">
                <div className="text-sm text-slate-300 mb-1">Preview:</div>
                <div className="text-white font-medium">{formData.name}</div>
                <div className="text-sm text-slate-400">{formData.description}</div>
              </div>
            </div>
          ) : (
            /* Regular Item Configuration */
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-slate-300 uppercase tracking-wide">
                Item Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Item name"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Item description"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Item Type
                  </label>
                  <select
                    value={formData.item_type}
                    onChange={(e) => handleInputChange('item_type', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {ITEM_TYPES.map(type => (
                      <option key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={formData.weight || 0}
                    onChange={(e) => handleInputChange('weight', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.quantity}
                    onChange={(e) => handleInputChange('quantity', parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Unit Price (gold)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.unit_price}
                    onChange={(e) => handleInputChange('unit_price', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Equipment Configuration */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="is_equipped"
                    checked={formData.is_equipped}
                    onChange={(e) => handleInputChange('is_equipped', e.target.checked)}
                    className="rounded bg-slate-700 border-slate-600 text-purple-600 focus:ring-purple-500"
                  />
                  <label htmlFor="is_equipped" className="text-sm font-medium text-slate-300">
                    Equipment item
                  </label>
                </div>

                {formData.is_equipped && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Equipment Slot
                      </label>
                      <select
                        value={formData.equipment_slot || ''}
                        onChange={(e) => handleInputChange('equipment_slot', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">Select slot</option>
                        {EQUIPMENT_SLOTS.map(slot => (
                          <option key={slot} value={slot}>
                            {slot.replace('_', ' ').toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Equipment Type
                      </label>
                      <select
                        value={formData.equipment_type || ''}
                        onChange={(e) => handleInputChange('equipment_type', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">Select type</option>
                        {EQUIPMENT_TYPES.map(type => (
                          <option key={type} value={type}>
                            {type.replace('_', ' ').toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Magic Bonus
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.magic_bonus || 0}
                        onChange={(e) => handleInputChange('magic_bonus', parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        AC Bonus
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.armor_class_bonus || 0}
                        onChange={(e) => handleInputChange('armor_class_bonus', parseInt(e.target.value) || 0)}
                        className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Damage Dice
                      </label>
                      <input
                        type="text"
                        value={formData.damage_dice || ''}
                        onChange={(e) => handleInputChange('damage_dice', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="e.g., 1d8+2"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Magical Effects
                      </label>
                      <textarea
                        value={formData.magical_effects || ''}
                        onChange={(e) => handleInputChange('magical_effects', e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Describe magical properties"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Error Messages */}
          {(createMutation.isError || updateMutation.isError) && (
            <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm">
                Failed to {isCreate ? 'create' : 'update'} item. Please try again.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between pt-4 border-t border-slate-700">
            <div>
              {!isCreate && onDelete && (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isDeleting}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-600/50 text-white rounded-lg transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
                </button>
              )}
            </div>

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white rounded-lg transition-colors"
              >
                <Save className="h-4 w-4" />
                <span>{isLoading ? 'Saving...' : 'Save'}</span>
              </button>
            </div>
          </div>
        </form>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-semibold text-white mb-4">
                Delete Item
              </h3>
              <p className="text-slate-300 mb-6">
                Are you sure you want to delete "{item?.name}"? This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onDelete?.();
                    setShowDeleteConfirm(false);
                  }}
                  disabled={isDeleting}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-600/50 text-white rounded-lg transition-colors"
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ItemModal;