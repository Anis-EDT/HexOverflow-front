import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Dice6, User, LogOut, Plus, Users, Trash2, Heart, Zap, 
  Sparkles, Hexagon, Edit, Eye, Loader2 
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { useLogout } from '../hooks/userAuth';
import { api } from '../lib/api';

export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const logoutMutation = useLogout();
  const queryClient = useQueryClient();

  // Character management state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deleteCharacterId, setDeleteCharacterId] = useState<string | null>(null);
  const [editCharacterId, setEditCharacterId] = useState<string | null>(null);

  // Fetch characters
  const { data: characters = [], isLoading, error } = useQuery({
    queryKey: ['characters'],
    queryFn: api.getCharacters,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1
  });

  // Create character mutation
  const createCharacterMutation = useMutation({
    mutationFn: api.createCharacter,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['characters'] });
      setShowCreateModal(false);
    },
    onError: (error) => {
      console.error('Failed to create character:', error);
    }
  });

  // Delete character mutation
  const deleteCharacterMutation = useMutation({
    mutationFn: api.deleteCharacter,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['characters'] });
      setDeleteCharacterId(null);
    },
    onError: (error) => {
      console.error('Failed to delete character:', error);
    }
  });

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        navigate('/login');
      },
    });
  };

  // Resource bar component
  const ResourceBar = ({ 
    icon: Icon, 
    label, 
    current, 
    max, 
    color, 
    bgColor 
  }: {
    icon: any;
    label: string;
    current: number;
    max: number;
    color: string;
    bgColor: string;
  }) => {
    const percentage = Math.round((current / max) * 100);
    
    return (
      <div className="flex items-center space-x-2">
        <Icon className={`h-4 w-4 ${color}`} />
        <div className="flex-1">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-slate-400">{label}</span>
            <span className={`text-xs font-medium ${color}`}>{current}/{max}</span>
          </div>
          <div className="w-full bg-slate-600 rounded-full h-1.5">
            <div 
              className={`${bgColor} h-1.5 rounded-full transition-all duration-300`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      </div>
    );
  };

  // Character card component
  const CharacterCard = ({ character }: { character: any }) => (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg shadow-sm p-6 hover:border-slate-600 transition-colors">
      {/* Character Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="text-white font-semibold text-lg">{character.name}</h3>
            {character.is_public && (
              <Eye className="h-4 w-4 text-slate-400" />
            )}
          </div>
          <p className="text-slate-400 text-sm">
            Level {character.level} {character.race} {character.class}
          </p>
        </div>
        <div className="flex space-x-2">
          <button 
            onClick={() => setEditCharacterId(character.id)}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-md transition-colors"
            title="Edit Character"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button 
            onClick={() => setDeleteCharacterId(character.id)}
            className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700/50 rounded-md transition-colors"
            title="Delete Character"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Resource Bars */}
      <div className="space-y-3">
        <ResourceBar
          icon={Heart}
          label="HP"
          current={character.hp_current}
          max={character.hp_max}
          color="text-red-400"
          bgColor="bg-red-500"
        />
        <ResourceBar
          icon={Zap}
          label="AP"
          current={character.ap_current}
          max={character.ap_max}
          color="text-green-400"
          bgColor="bg-green-500"
        />
        <ResourceBar
          icon={Sparkles}
          label="MP"
          current={character.mp_current}
          max={character.mp_max}
          color="text-blue-400"
          bgColor="bg-blue-500"
        />
        <ResourceBar
          icon={Hexagon}
          label="HEX"
          current={character.hex_current}
          max={character.hex_max}
          color="text-purple-400"
          bgColor="bg-purple-500"
        />
      </div>

      {/* View Character Button */}
      <button 
        onClick={() => navigate(`/character/${character.id}`)}
        className="w-full mt-4 h-10 bg-slate-700/50 hover:bg-slate-600/50 border border-slate-600 hover:border-slate-500 text-white font-medium rounded-md transition-colors"
      >
        View Character Sheet
      </button>
    </div>
  );

  // Create Character Modal
  const CreateCharacterModal = () => {
    const [formData, setFormData] = useState({
      name: '',
      race: '',
      class: '',
      level: 1,
      hp_max: 20,
      ap_max: 10,
      mp_max: 15,
      hex_max: 5
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      const characterData = {
        ...formData,
        hp_current: formData.hp_max,
        ap_current: formData.ap_max,
        mp_current: formData.mp_max,
        hex_current: 0
      };

      createCharacterMutation.mutate(characterData);
    };

    if (!showCreateModal) return null;

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-slate-800/90 border border-slate-700 rounded-lg shadow-xl p-6 w-full max-w-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold text-lg">Create New Character</h2>
            <button 
              onClick={() => setShowCreateModal(false)}
              className="text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Character Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full h-10 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:border-purple-500 focus:outline-none"
                placeholder="Enter character name"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Race</label>
                <input
                  type="text"
                  value={formData.race}
                  onChange={(e) => setFormData({ ...formData, race: e.target.value })}
                  className="w-full h-10 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:border-purple-500 focus:outline-none"
                  placeholder="e.g. Elf"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Class</label>
                <input
                  type="text"
                  value={formData.class}
                  onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                  className="w-full h-10 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:border-purple-500 focus:outline-none"
                  placeholder="e.g. Wizard"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Level</label>
              <input
                type="number"
                min="1"
                max="100"
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: parseInt(e.target.value) })}
                className="w-full h-10 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:border-purple-500 focus:outline-none"
              />
            </div>

            {/* Resource Maximums */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Max HP</label>
                <input
                  type="number"
                  min="1"
                  value={formData.hp_max}
                  onChange={(e) => setFormData({ ...formData, hp_max: parseInt(e.target.value) })}
                  className="w-full h-10 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Max AP</label>
                <input
                  type="number"
                  min="1"
                  value={formData.ap_max}
                  onChange={(e) => setFormData({ ...formData, ap_max: parseInt(e.target.value) })}
                  className="w-full h-10 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white focus:border-purple-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Max MP</label>
                <input
                  type="number"
                  min="1"
                  value={formData.mp_max}
                  onChange={(e) => setFormData({ ...formData, mp_max: parseInt(e.target.value) })}
                  className="w-full h-10 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Max HEX</label>
                <input
                  type="number"
                  min="1"
                  value={formData.hex_max}
                  onChange={(e) => setFormData({ ...formData, hex_max: parseInt(e.target.value) })}
                  className="w-full h-10 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white focus:border-purple-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="flex-1 h-10 bg-slate-700/50 hover:bg-slate-600/50 border border-slate-600 text-white font-medium rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createCharacterMutation.isPending}
                className="flex-1 h-10 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white font-medium rounded-md transition-colors flex items-center justify-center"
              >
                {createCharacterMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Creating...
                  </>
                ) : 'Create Character'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // Delete Confirmation Modal
  const DeleteConfirmModal = () => {
    const characterToDelete = characters.find((c: any) => c.id === deleteCharacterId);
    
    if (!deleteCharacterId || !characterToDelete) return null;

    const handleDelete = () => {
      deleteCharacterMutation.mutate(deleteCharacterId);
    };

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-slate-800/90 border border-slate-700 rounded-lg shadow-xl p-6 w-full max-w-md">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-red-500/20 rounded-full">
              <Trash2 className="h-5 w-5 text-red-400" />
            </div>
            <div>
              <h2 className="text-white font-semibold text-lg">Delete Character</h2>
              <p className="text-slate-400 text-sm">This action cannot be undone</p>
            </div>
          </div>

          <p className="text-slate-300 mb-6">
            Are you sure you want to delete <span className="font-medium text-white">{characterToDelete.name}</span>? 
            All character data, spells, and inventory will be permanently lost.
          </p>

          <div className="flex space-x-3">
            <button
              onClick={() => setDeleteCharacterId(null)}
              className="flex-1 h-10 bg-slate-700/50 hover:bg-slate-600/50 border border-slate-600 text-white font-medium rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleteCharacterMutation.isPending}
              className="flex-1 h-10 bg-red-600 hover:bg-red-700 disabled:bg-red-600/50 text-white font-medium rounded-md transition-colors flex items-center justify-center"
            >
              {deleteCharacterMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Deleting...
                </>
              ) : 'Delete Character'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Add this component inside your DashboardPage component, after DeleteConfirmModal

// Edit Character Modal
  const EditCharacterModal = () => {
    const characterToEdit = characters.find((c: any) => c.id === editCharacterId);
    
    // Don't render if no character selected
    if (!editCharacterId || !characterToEdit) return null;

    const [formData, setFormData] = useState({
      name: characterToEdit.name || '',
      race: characterToEdit.race || '',
      class: characterToEdit.class || '',
      level: characterToEdit.level || 1,
      hp_max: characterToEdit.hp_max || 20,
      ap_max: characterToEdit.ap_max || 10,
      mp_max: characterToEdit.mp_max || 15,
      hex_max: characterToEdit.hex_max || 5,
      hp_current: characterToEdit.hp_current || characterToEdit.hp_max,
      ap_current: characterToEdit.ap_current || characterToEdit.ap_max,
      mp_current: characterToEdit.mp_current || characterToEdit.mp_max,
      hex_current: characterToEdit.hex_current || 0
    });

    // Update character mutation
    const updateCharacterMutation = useMutation({
      mutationFn: (updates: any) => api.updateCharacter(editCharacterId!, updates),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['characters'] });
        setEditCharacterId(null);
      },
      onError: (error) => {
        console.error('Failed to update character:', error);
      }
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      updateCharacterMutation.mutate(formData);
    };

    const handleClose = () => {
      setEditCharacterId(null);
    };

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-slate-800/90 border border-slate-700 rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold text-lg">Edit Character: {characterToEdit.name}</h2>
            <button 
              onClick={handleClose}
              className="text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Basic Info */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Character Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full h-10 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Race</label>
                <input
                  type="text"
                  value={formData.race}
                  onChange={(e) => setFormData({ ...formData, race: e.target.value })}
                  className="w-full h-10 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Class</label>
                <input
                  type="text"
                  value={formData.class}
                  onChange={(e) => setFormData({ ...formData, class: e.target.value })}
                  className="w-full h-10 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:border-purple-500 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Level</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: parseInt(e.target.value) })}
                  className="w-full h-10 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-400 focus:border-purple-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Resources - Current Values */}
            <div className="bg-slate-700/30 p-4 rounded-lg">
              <h3 className="text-white font-medium mb-3 flex items-center space-x-2">
                <Heart className="h-4 w-4" />
                <span>Current Resources</span>
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-red-300 flex items-center space-x-1">
                    <Heart className="h-3 w-3" />
                    <span>Current HP</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={formData.hp_max}
                    value={formData.hp_current}
                    onChange={(e) => setFormData({ ...formData, hp_current: parseInt(e.target.value) || 0 })}
                    className="w-full h-10 px-3 py-2 bg-slate-600 border border-slate-500 rounded-md text-white focus:border-red-400 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-green-300 flex items-center space-x-1">
                    <Zap className="h-3 w-3" />
                    <span>Current AP</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={formData.ap_max}
                    value={formData.ap_current}
                    onChange={(e) => setFormData({ ...formData, ap_current: parseInt(e.target.value) || 0 })}
                    className="w-full h-10 px-3 py-2 bg-slate-600 border border-slate-500 rounded-md text-white focus:border-green-400 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-blue-300 flex items-center space-x-1">
                    <Sparkles className="h-3 w-3" />
                    <span>Current MP</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={formData.mp_max}
                    value={formData.mp_current}
                    onChange={(e) => setFormData({ ...formData, mp_current: parseInt(e.target.value) || 0 })}
                    className="w-full h-10 px-3 py-2 bg-slate-600 border border-slate-500 rounded-md text-white focus:border-blue-400 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-purple-300 flex items-center space-x-1">
                    <Hexagon className="h-3 w-3" />
                    <span>Current HEX</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={formData.hex_max}
                    value={formData.hex_current}
                    onChange={(e) => setFormData({ ...formData, hex_current: parseInt(e.target.value) || 0 })}
                    className="w-full h-10 px-3 py-2 bg-slate-600 border border-slate-500 rounded-md text-white focus:border-purple-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Resources - Maximum Values */}
            <div className="bg-slate-700/30 p-4 rounded-lg">
              <h3 className="text-white font-medium mb-3">Maximum Resources</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-red-300">Max HP</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.hp_max}
                    onChange={(e) => setFormData({ ...formData, hp_max: parseInt(e.target.value) || 1 })}
                    className="w-full h-10 px-3 py-2 bg-slate-600 border border-slate-500 rounded-md text-white focus:border-red-400 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-green-300">Max AP</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.ap_max}
                    onChange={(e) => setFormData({ ...formData, ap_max: parseInt(e.target.value) || 1 })}
                    className="w-full h-10 px-3 py-2 bg-slate-600 border border-slate-500 rounded-md text-white focus:border-green-400 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-blue-300">Max MP</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.mp_max}
                    onChange={(e) => setFormData({ ...formData, mp_max: parseInt(e.target.value) || 1 })}
                    className="w-full h-10 px-3 py-2 bg-slate-600 border border-slate-500 rounded-md text-white focus:border-blue-400 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-purple-300">Max HEX</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.hex_max}
                    onChange={(e) => setFormData({ ...formData, hex_max: parseInt(e.target.value) || 1 })}
                    className="w-full h-10 px-3 py-2 bg-slate-600 border border-slate-500 rounded-md text-white focus:border-purple-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 h-10 bg-slate-700/50 hover:bg-slate-600/50 border border-slate-600 text-white font-medium rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateCharacterMutation.isPending}
                className="flex-1 h-10 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white font-medium rounded-md transition-colors flex items-center justify-center"
              >
                {updateCharacterMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Saving...
                  </>
                ) : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800">
      {/* Navigation Header */}
      <nav className="bg-slate-800/50 backdrop-blur border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="bg-purple-600 p-2 rounded-lg">
                <Dice6 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">D&D Homebrew</h1>
                <p className="text-xs text-slate-400">Character Manager</p>
              </div>
            </div>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-white">
                <User className="h-4 w-4" />
                <span className="text-sm">{user?.username}</span>
                <span className="text-xs bg-purple-600 px-2 py-1 rounded-full">
                  {user?.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className="inline-flex items-center px-3 py-1.5 border border-slate-600 text-sm font-medium rounded-md text-slate-300 bg-transparent hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-800 transition-colors disabled:opacity-50"
              >
                <LogOut className="h-4 w-4 mr-1" />
                {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Character Management Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Loading state */}
        {isLoading && (
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin text-purple-400 mx-auto mb-4" />
              <p className="text-slate-300">Loading your characters...</p>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="p-3 bg-red-500/20 rounded-full w-fit mx-auto mb-4">
                <Trash2 className="h-6 w-6 text-red-400" />
              </div>
              <h2 className="text-white font-semibold text-lg mb-2">Failed to Load Characters</h2>
              <p className="text-slate-400 mb-4">There was an error loading your character data.</p>
              <button 
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-md transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Success state - show characters */}
        {!isLoading && !error && (
          <>
            {/* Header */}
            <div className="flex flex-col space-y-1.5 pb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Users className="h-6 w-6 text-purple-400" />
                  <h1 className="text-white font-bold text-2xl">Your Characters</h1>
                </div>
                <button 
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-md transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create Character</span>
                </button>
              </div>
              <p className="text-slate-400">
                Manage your D&D homebrew characters with 1-100 ability scores and AP/MP/HEX resources
              </p>
            </div>

            {/* Characters Grid */}
            {characters.length === 0 ? (
              <div className="text-center py-12">
                <div className="p-4 bg-slate-800/30 rounded-full w-fit mx-auto mb-4">
                  <Users className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">No Characters Yet</h3>
                <p className="text-slate-400 mb-6">Create your first character to get started with your D&D adventure!</p>
                <button 
                  onClick={() => setShowCreateModal(true)}
                  className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-md transition-colors"
                >
                  Create Your First Character
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {characters.map((character: any) => (
                  <CharacterCard key={character.id} character={character} />
                ))}
              </div>
            )}
          </>
        )}

        {/* Modals */}
        <CreateCharacterModal />
        <DeleteConfirmModal />
        <EditCharacterModal />
      </div>
    </div>
  );
};