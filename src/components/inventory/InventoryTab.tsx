// src/components/inventory/InventoryTab.tsx
import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Filter, Package } from 'lucide-react';
import { api } from '../../lib/api';
import { Character, InventoryItem, ItemFormData, ItemCategory } from '../../types';
import { ITEM_CATEGORIES, getItemCategory } from '../../constants/items';
import PotionSection from './PotionSection';
import ItemCard from './ItemCard';
import ItemModal from './ItemModal';

interface InventoryTabProps {
  character: Character;
  onCharacterUpdate: (character: Character) => void;
}

const InventoryTab: React.FC<InventoryTabProps> = ({ character, onCharacterUpdate }) => {
  const queryClient = useQueryClient();
  
  // State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'all'>('all');

  // API Queries
  const { data: inventory = [], isLoading, error } = useQuery({
    queryKey: ['inventory', character.id],
    queryFn: () => api.getCharacterInventory(character.id),
  });

  // Mutations
  const deleteMutation = useMutation({
    mutationFn: (itemId: string) => api.deleteInventoryItem(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory', character.id] });
      setShowItemModal(false);
      setSelectedItem(null);
    },
  });

  // Filter inventory (excluding potions shown in quick section)
  const filteredInventory = useMemo(() => {
    let items = inventory.filter(item => !item.is_potion); // Exclude potions from main list
    
    // Search filter
    if (searchTerm) {
      items = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Category filter
    if (categoryFilter !== 'all') {
      items = items.filter(item => getItemCategory(item) === categoryFilter);
    }
    
    return items;
  }, [inventory, searchTerm, categoryFilter]);

  // Group filtered items by category
  const groupedItems = useMemo(() => {
    const groups: Record<string, InventoryItem[]> = {};
    filteredInventory.forEach(item => {
      const category = getItemCategory(item);
      if (!groups[category]) groups[category] = [];
      groups[category].push(item);
    });
    return groups;
  }, [filteredInventory]);

  // Handlers
  const handleCreateItem = () => {
    setSelectedItem(null);
    setShowCreateModal(true);
  };

  const handleEditItem = (item: InventoryItem) => {
    setSelectedItem(item);
    setShowItemModal(true);
  };

  const handleDeleteItem = async () => {
    if (selectedItem) {
      await deleteMutation.mutateAsync(selectedItem.id);
    }
  };

  const handleSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['inventory', character.id] });
    setShowCreateModal(false);
    setShowItemModal(false);
    setSelectedItem(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400">Loading inventory...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-400">Failed to load inventory</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Use Potions Section - Pass full inventory */}
      <PotionSection
        inventory={inventory}
        character={character}
        onCharacterUpdate={onCharacterUpdate}
        onInventoryUpdate={() => queryClient.invalidateQueries({ queryKey: ['inventory', character.id] })}
      />

      {/* Inventory Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Package className="h-5 w-5 text-slate-400" />
          <h3 className="text-lg font-semibold text-white">Inventory</h3>
          <span className="text-sm text-slate-400">({filteredInventory.length} items)</span>
        </div>
        
        <button
          onClick={handleCreateItem}
          className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Item</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as ItemCategory | 'all')}
            className="px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Categories</option>
            {/* Exclude potions from category filter since they have their own section */}
            {Object.entries(ITEM_CATEGORIES)
              .filter(([key]) => key !== 'potions')
              .map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
          </select>
        </div>
      </div>

      {/* Inventory Items */}
      <div className="space-y-6">
        {Object.keys(groupedItems).length === 0 ? (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No items found</p>
            <p className="text-sm text-slate-500 mt-1">
              {searchTerm || categoryFilter !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Add your first item to get started'
              }
            </p>
          </div>
        ) : (
          Object.entries(groupedItems).map(([category, items]) => (
            <div key={category} className="space-y-3">
              <h4 className="text-sm font-medium text-slate-300 uppercase tracking-wide">
                {ITEM_CATEGORIES[category as keyof typeof ITEM_CATEGORIES]} ({items.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    onClick={() => handleEditItem(item)}
                  />
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create/Edit Item Modal */}
      {(showCreateModal || showItemModal) && (
        <ItemModal
          item={showItemModal ? selectedItem : null}
          character={character}
          onClose={() => {
            setShowCreateModal(false);
            setShowItemModal(false);
            setSelectedItem(null);
          }}
          onSuccess={handleSuccess}
          onDelete={selectedItem ? handleDeleteItem : undefined}
          isDeleting={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

export default InventoryTab;