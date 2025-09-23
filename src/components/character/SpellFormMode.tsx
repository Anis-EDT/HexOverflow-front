import React, { useState, useEffect } from 'react';
import { X, Wand2, Plus, Zap, Settings } from 'lucide-react';
import { Spell, Character } from '../../types';
import { CATEGORIES, ELEMENTS, SCHOOLS, TYPES } from '../../constants';
import { api } from '../../lib/api';

interface SpellFormModeProps {
  spell: Spell | null; // null = create mode
  character: Character;
  onClose: () => void;
  onSuccess: () => void;
  onCancel: () => void;
}

interface SpellFormData {
  name: string;
  description: string;
  spell_level: number;
  ap_cost: number;
  mp_cost: number;
  hex_cost: number;
  school_of_magic: string;
  casting_time: string;
  range: string;
  duration: string;
  damage_dice: string;
  damage_type: string;
  spell_type: string;
  target_type: string;
  is_concentration: boolean;
  is_ritual: boolean;
  is_passive: boolean;
  uses_per_day: number | null;
}

const SpellFormMode: React.FC<SpellFormModeProps> = ({
  spell,
  character,
  onClose,
  onSuccess,
  onCancel
}) => {
  const isCreate = spell === null;
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState<SpellFormData>({
    name: '',
    description: '',
    spell_level: 0,
    ap_cost: 0,
    mp_cost: 0,
    hex_cost: 0,
    school_of_magic: '',
    casting_time: '',
    range: '',
    duration: '',
    damage_dice: '',
    damage_type: '',
    spell_type: '',
    target_type: '',
    is_concentration: false,
    is_ritual: false,
    is_passive: false,
    uses_per_day: null,
  });

  const [errors, setErrors] = useState<Partial<SpellFormData>>({});

  // Initialize form data when spell changes
  useEffect(() => {
    if (spell) {
      setFormData({
        name: spell.name || '',
        description: spell.description || '',
        spell_level: spell.spell_level || 0,
        ap_cost: spell.ap_cost || 0,
        mp_cost: spell.mp_cost || 0,
        hex_cost: spell.hex_cost || 0,
        school_of_magic: spell.school_of_magic || '',
        casting_time: spell.casting_time || '',
        range: spell.range || '',
        duration: spell.duration || '',
        damage_dice: spell.damage_dice || '',
        damage_type: spell.damage_type || '',
        spell_type: spell.spell_type || '',
        target_type: spell.target_type || '',
        is_concentration: spell.is_concentration || false,
        is_ritual: spell.is_ritual || false,
        is_passive: spell.is_passive || false,
        uses_per_day: spell.uses_per_day || null,
      });
    }
  }, [spell]);

  const validateForm = (): boolean => {
    const newErrors: Partial<SpellFormData> = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (formData.spell_level < 0 || formData.spell_level > 9) {
      newErrors.spell_level = 'Spell level must be 0-9';
    }
    if (formData.ap_cost < 0) newErrors.ap_cost = 'AP cost cannot be negative';
    if (formData.mp_cost < 0) newErrors.mp_cost = 'MP cost cannot be negative';
    if (formData.hex_cost < 0) newErrors.hex_cost = 'HEX cost cannot be negative';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      console.log('right here', formData.uses_per_day)
      if(formData.uses_per_day == undefined){
        console.log('in here')
      } 
      const payload = {
        ...formData,
        // Convert null to undefined for API compatibility
        uses_per_day: formData.uses_per_day ?? null,
        // Auto-set daily_uses_remaining when uses_per_day is set
        daily_uses_remaining: formData.uses_per_day ?? null,
      };

      if (isCreate) {
        await api.createSpell(character.id, payload);
      } else {
              console.log('payload', payload)

        await api.updateSpell(spell!.id, payload);
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving spell:', error);
      // TODO: Show error toast
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof SpellFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <Wand2 className="h-6 w-6 text-purple-400" />
            <h2 className="text-xl font-semibold text-white">
              {isCreate ? 'Create New Spell' : `Edit ${spell?.name}`}
            </h2>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="h-4 w-4 text-slate-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white flex items-center space-x-2">
              <Plus className="h-5 w-5" />
              <span>Basic Information</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Spell Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={`w-full px-3 py-2 bg-slate-700/50 border ${
                    errors.name ? 'border-red-500' : 'border-slate-600'
                  } rounded-md text-white placeholder:text-slate-400`}
                  placeholder="Enter spell name"
                />
                {errors.name && (
                  <p className="text-red-400 text-sm mt-1">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Spell Level
                </label>
                <select
                  value={formData.spell_level}
                  onChange={(e) => handleInputChange('spell_level', parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded text-white"
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(level => (
                    <option key={level} value={level}>
                      {level === 0 ? 'Cantrip' : `Level ${level}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  School of Magic
                </label>
                <select
                  value={formData.school_of_magic}
                  onChange={(e) => handleInputChange('school_of_magic', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded text-white"
                >
                  <option value="">Select school</option>
                  {SCHOOLS.map((school) => (
                    <option 
                      key={school} 
                      value={school}
                      className="capitalize"
                    >
                      {school}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400"
                placeholder="Describe what this spell does..."
              />
            </div>
          </div>

          {/* Resource Costs */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white flex items-center space-x-2">
              <Zap className="h-5 w-5" />
              <span>Resource Costs</span>
            </h3>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-green-400 mb-2">
                  AP Cost
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.ap_cost}
                  onChange={(e) => handleInputChange('ap_cost', parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 bg-slate-700/50 border ${
                    errors.ap_cost ? 'border-red-500' : 'border-slate-600'
                  } rounded-md text-white`}
                />
                {errors.ap_cost && (
                  <p className="text-red-400 text-sm mt-1">{errors.ap_cost}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-blue-400 mb-2">
                  MP Cost
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.mp_cost}
                  onChange={(e) => handleInputChange('mp_cost', parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 bg-slate-700/50 border ${
                    errors.mp_cost ? 'border-red-500' : 'border-slate-600'
                  } rounded-md text-white`}
                />
                {errors.mp_cost && (
                  <p className="text-red-400 text-sm mt-1">{errors.mp_cost}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-purple-400 mb-2">
                  HEX Cost
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.hex_cost}
                  onChange={(e) => handleInputChange('hex_cost', parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 bg-slate-700/50 border ${
                    errors.hex_cost ? 'border-red-500' : 'border-slate-600'
                  } rounded-md text-white`}
                />
                {errors.hex_cost && (
                  <p className="text-red-400 text-sm mt-1">{errors.hex_cost}</p>
                )}
              </div>
            </div>
          </div>

          {/* Spell Properties */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>Spell Properties</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Casting Time
                </label>
                <input
                  type="text"
                  value={formData.casting_time}
                  onChange={(e) => handleInputChange('casting_time', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400"
                  placeholder="e.g., 1 action, 1 minute"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Range
                </label>
                <input
                  type="text"
                  value={formData.range}
                  onChange={(e) => handleInputChange('range', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400"
                  placeholder="e.g., 30 feet, touch, self"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Duration
                </label>
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) => handleInputChange('duration', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400"
                  placeholder="e.g., instantaneous, 1 hour"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Spell Type
                </label>
                <select
                  value={formData.spell_type}
                  onChange={(e) => handleInputChange('spell_type', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded text-white"
                >
                  <option value="">Select type</option>
                  {TYPES.map((type) => (
                    <option 
                      key={type} 
                      value={type}
                      className="capitalize"
                    >
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Damage Dice
                </label>
                <input
                  type="text"
                  value={formData.damage_dice}
                  onChange={(e) => handleInputChange('damage_dice', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400"
                  placeholder="e.g., 2d8+4, 1d10"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Damage Type
                </label>
                <select
                  value={formData.damage_type}
                  onChange={(e) => handleInputChange('damage_type', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded text-white"
                >
                  <option value="">Select damage type</option>
                  {ELEMENTS.map((element) => (
                    <option 
                      key={element} 
                      value={element}
                      className="capitalize"
                    >
                      {element}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Target Type
                </label>
                <input
                  type="text"
                  value={formData.target_type}
                  onChange={(e) => handleInputChange('target_type', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400"
                  placeholder="e.g., single, area, self"
                />
              </div>
            </div>
          </div>

          {/* Daily Usage & Special Properties */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white">Special Properties</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Daily Usage */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Daily Usage Limit
                </label>
                <div className="space-y-2">
                  <input
                    type="number"
                    min="1"
                    value={formData.uses_per_day || ''}
                    onChange={(e) => handleInputChange('uses_per_day', e.target.value ? parseInt(e.target.value) : null)}
                    className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400"
                    placeholder="Leave empty for unlimited"
                  />
                  <p className="text-slate-400 text-xs">
                    Leave empty for unlimited daily uses
                  </p>
                </div>
              </div>

              {/* Special Properties Checkboxes */}
              <div className="space-y-3">
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={formData.is_concentration}
                    onChange={(e) => handleInputChange('is_concentration', e.target.checked)}
                    className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-slate-300">Requires Concentration</span>
                </label>

                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={formData.is_ritual}
                    onChange={(e) => handleInputChange('is_ritual', e.target.checked)}
                    className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-green-600 focus:ring-green-500"
                  />
                  <span className="text-slate-300">Can be cast as Ritual</span>
                </label>

                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={formData.is_passive}
                    onChange={(e) => handleInputChange('is_passive', e.target.checked)}
                    className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-slate-300">Passive Ability</span>
                </label>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-700">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 bg-slate-700/50 hover:bg-slate-700 text-slate-300 border border-slate-600 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white rounded-md transition-colors flex items-center space-x-2"
            >
              <Wand2 className="h-4 w-4" />
              <span>
                {isLoading 
                  ? (isCreate ? 'Creating...' : 'Saving...') 
                  : (isCreate ? 'Create Spell' : 'Save Changes')
                }
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SpellFormMode;