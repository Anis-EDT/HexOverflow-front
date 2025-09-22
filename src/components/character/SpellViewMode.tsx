import React, { useState } from 'react';
import { X, Wand2, Edit, Trash2, Zap } from 'lucide-react';
import { Spell, Character } from '../../types';
import { api } from '../../lib/api';

interface SpellViewModeProps {
  spell: Spell;
  character: Character;
  canCast: boolean;
  onCast: (spellId: string) => Promise<void>;
  isCasting: boolean;
  onClose: () => void;
  onEdit: () => void;
  onSuccess: () => void;
}

const SpellViewMode: React.FC<SpellViewModeProps> = ({
  spell,
  character,
  canCast,
  onCast,
  isCasting,
  onClose,
  onEdit,
  onSuccess
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const getResourceCostColor = (type: 'ap' | 'mp' | 'hex') => {
    switch (type) {
      case 'ap': return 'text-green-400';
      case 'mp': return 'text-blue-400';
      case 'hex': return 'text-purple-400';
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await api.deleteSpell(spell.id);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error deleting spell:', error);
      // TODO: Show error toast
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <Wand2 className="h-6 w-6 text-purple-400" />
            <h2 className="text-xl font-semibold text-white">{spell.name}</h2>
            {spell.spell_level > 0 && (
              <span className="bg-purple-600/20 text-purple-300 px-2 py-1 rounded text-sm">
                Level {spell.spell_level}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={onEdit}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
              title="Edit spell"
            >
              <Edit className="h-4 w-4 text-slate-400" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <X className="h-4 w-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Resource Costs */}
          <div className="flex items-center space-x-4">
            <span className="text-slate-300 font-medium">Cost:</span>
            <div className="flex items-center space-x-3">
              <span className={`${getResourceCostColor('ap')} font-semibold`}>
                {spell.ap_cost} AP
              </span>
              <span className={`${getResourceCostColor('mp')} font-semibold`}>
                {spell.mp_cost} MP
              </span>
              <span className={`${getResourceCostColor('hex')} font-semibold`}>
                {spell.hex_cost} HEX
              </span>
            </div>
          </div>

          {/* Daily Uses */}
          {spell.uses_per_day && (
            <div className="flex items-center space-x-2">
              <span className="text-slate-300 font-medium">Daily Uses:</span>
              <span className="text-yellow-400 font-semibold">
                {spell.daily_uses_remaining || 0} / {spell.uses_per_day}
              </span>
            </div>
          )}

          {/* Description */}
          {spell.description && (
            <div>
              <h3 className="text-slate-300 font-medium mb-2">Description</h3>
              <p className="text-slate-400">{spell.description}</p>
            </div>
          )}

          {/* Spell Properties Grid */}
          <div className="grid grid-cols-2 gap-4">
            {spell.school_of_magic && (
              <div>
                <span className="text-slate-400 text-sm">School:</span>
                <p className="text-white capitalize">{spell.school_of_magic}</p>
              </div>
            )}
            {spell.casting_time && (
              <div>
                <span className="text-slate-400 text-sm">Casting Time:</span>
                <p className="text-white">{spell.casting_time}</p>
              </div>
            )}
            {spell.range && (
              <div>
                <span className="text-slate-400 text-sm">Range:</span>
                <p className="text-white">{spell.range}</p>
              </div>
            )}
            {spell.duration && (
              <div>
                <span className="text-slate-400 text-sm">Duration:</span>
                <p className="text-white">{spell.duration}</p>
              </div>
            )}
            {spell.damage_dice && (
              <div>
                <span className="text-slate-400 text-sm">Damage:</span>
                <p className="text-white">{spell.damage_dice}</p>
              </div>
            )}
            {spell.damage_type && (
              <div>
                <span className="text-slate-400 text-sm">Damage Type:</span>
                <p className="text-white capitalize">{spell.damage_type}</p>
              </div>
            )}
          </div>

          {/* Spell Tags */}
          <div className="flex flex-wrap gap-2">
            {spell.is_concentration && (
              <span className="bg-blue-600/20 text-blue-300 px-2 py-1 rounded text-xs">
                Concentration
              </span>
            )}
            {spell.is_ritual && (
              <span className="bg-green-600/20 text-green-300 px-2 py-1 rounded text-xs">
                Ritual
              </span>
            )}
            {spell.is_passive && (
              <span className="bg-purple-600/20 text-purple-300 px-2 py-1 rounded text-xs">
                Passive
              </span>
            )}
            {spell.spell_type && (
              <span className="bg-slate-600/20 text-slate-300 px-2 py-1 rounded text-xs capitalize">
                {spell.spell_type}
              </span>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-slate-700">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-600/30 rounded-md transition-colors flex items-center space-x-2"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete</span>
            </button>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-700/50 hover:bg-slate-700 text-slate-300 border border-slate-600 rounded-md transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => onCast(spell.id)}
              disabled={!canCast || isCasting}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white rounded-md transition-colors flex items-center space-x-2"
            >
              <Zap className="h-4 w-4" />
              <span>{isCasting ? 'Casting...' : 'Cast Spell'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-md">
            <h3 className="text-lg font-semibold text-white mb-4">Delete Spell</h3>
            <p className="text-slate-300 mb-6">
              Are you sure you want to delete "{spell.name}"? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 bg-slate-700/50 hover:bg-slate-700 text-slate-300 border border-slate-600 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-600/50 text-white rounded-md transition-colors"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpellViewMode;