// src/components/character/CharacterOverviewTab.tsx
// Character Overview Tab with FULL EDITING for Skills and Saves

import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  User, Edit3, Save, X, Star, Swords, Shield, 
  Zap, Heart, Target, Globe, Languages, Award,
  BookOpen, Users, Lightbulb, Link
} from 'lucide-react';
import { api } from '../../lib/api';
import { STANDARD_SKILLS, SAVING_THROWS, getSkillValue, getSkillProficiency, getSaveValue, getSaveProficiency } from '../../constants/skills';
import type { Character } from '../../types';

interface CharacterOverviewTabProps {
  character: Character;
  className?: string;
}

export const CharacterOverviewTab: React.FC<CharacterOverviewTabProps> = ({
  character,
  className = ''
}) => {
  const [isEditing, setIsEditing] = useState(false);
  
  // Initialize edit data with all skills and saves
  const initializeEditData = () => {
    const skillsData: Record<string, { value: number; proficient: boolean }> = {};
    const savesData: Record<string, { value: number; proficient: boolean }> = {};
    
    // Initialize all standard skills
    STANDARD_SKILLS.forEach(skill => {
      skillsData[skill.id] = {
        value: getSkillValue(character, skill.id),
        proficient: getSkillProficiency(character, skill.id)
      };
    });
    
    // Initialize all saves
    SAVING_THROWS.forEach(save => {
      savesData[save.id] = {
        value: getSaveValue(character, save.id),
        proficient: getSaveProficiency(character, save.id)
      };
    });
    
    return {
      // Ability Scores
      str: character.str,
      dex: character.dex,
      con: character.con,
      int: character.int,
      wis: character.wis,
      cha: character.cha,
      // Combat Stats
      armor_class: character.armor_class,
      initiative_mod: character.initiative_mod,
      speed: character.speed,
      save_dc: character.save_dc,
      // Skills and Saves - ALL EDITABLE
      skills: skillsData,
      saves: savesData,
      // Background
      personality_traits: character.personality_traits || '',
      ideals: character.ideals || '',
      bonds: character.bonds || '',
      flaws: character.flaws || '',
      background: character.background || '',
      // Languages and Proficiencies
      languages: character.languages || [],
      other_proficiencies: character.other_proficiencies || []
    };
  };

  const [editData, setEditData] = useState(initializeEditData);

  const queryClient = useQueryClient();

  // Update character mutation
  const updateCharacterMutation = useMutation({
    mutationFn: (updates: Partial<Character>) => api.updateCharacter(character.id, updates),
    onSuccess: (response) => {
      queryClient.setQueryData(['character', character.id], response);
      queryClient.invalidateQueries({ queryKey: ['characters'] });
      setIsEditing(false);
    },
    onError: (error) => {
      console.error('Failed to update character:', error);
    }
  });

  const handleSave = () => {
    updateCharacterMutation.mutate(editData);
  };

  const handleCancel = () => {
    setEditData(initializeEditData());
    setIsEditing(false);
  };

  // Skills management
  const updateSkillValue = (skillId: string, value: number) => {
    setEditData(prev => ({
      ...prev,
      skills: {
        ...prev.skills,
        [skillId]: { ...prev.skills[skillId], value }
      }
    }));
  };

  const toggleSkillProficiency = (skillId: string) => {
    setEditData(prev => ({
      ...prev,
      skills: {
        ...prev.skills,
        [skillId]: { ...prev.skills[skillId], proficient: !prev.skills[skillId].proficient }
      }
    }));
  };

  // Saves management
  const updateSaveValue = (saveId: string, value: number) => {
    setEditData(prev => ({
      ...prev,
      saves: {
        ...prev.saves,
        [saveId]: { ...prev.saves[saveId], value }
      }
    }));
  };

  const toggleSaveProficiency = (saveId: string) => {
    setEditData(prev => ({
      ...prev,
      saves: {
        ...prev.saves,
        [saveId]: { ...prev.saves[saveId], proficient: !prev.saves[saveId].proficient }
      }
    }));
  };

  // Languages management
  const addLanguage = () => {
    setEditData(prev => ({
      ...prev,
      languages: [...prev.languages, '']
    }));
  };

  const updateLanguage = (index: number, value: string) => {
    setEditData(prev => ({
      ...prev,
      languages: prev.languages.map((lang, i) => i === index ? value : lang)
    }));
  };

  const removeLanguage = (index: number) => {
    setEditData(prev => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index)
    }));
  };

  // Proficiencies management
  const addProficiency = () => {
    setEditData(prev => ({
      ...prev,
      other_proficiencies: [...prev.other_proficiencies, '']
    }));
  };

  const updateProficiency = (index: number, value: string) => {
    setEditData(prev => ({
      ...prev,
      other_proficiencies: prev.other_proficiencies.map((prof, i) => i === index ? value : prof)
    }));
  };

  const removeProficiency = (index: number) => {
    setEditData(prev => ({
      ...prev,
      other_proficiencies: prev.other_proficiencies.filter((_, i) => i !== index)
    }));
  };

  // Helper function to get ability modifier (for display purposes)
  const getAbilityDisplay = (score: number) => {
    return `${score}`;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Edit Mode Controls */}
      {!isEditing ? (
        <div className="flex justify-end">
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-md transition-colors"
          >
            <Edit3 className="h-4 w-4" />
            <span>Edit Character</span>
          </button>
        </div>
      ) : (
        <div className="flex justify-end space-x-2">
          <button
            onClick={handleCancel}
            disabled={updateCharacterMutation.isPending}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white font-medium rounded-md transition-colors"
          >
            <X className="h-4 w-4" />
            <span>Cancel</span>
          </button>
          <button
            onClick={handleSave}
            disabled={updateCharacterMutation.isPending}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-600/50 text-white font-medium rounded-md transition-colors"
          >
            <Save className="h-4 w-4" />
            <span>{updateCharacterMutation.isPending ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Ability Scores */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg shadow-sm p-6">
            <div className="flex flex-col space-y-1.5 pb-4">
              <h3 className="text-white font-semibold text-lg flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Ability Scores (1-100)</span>
              </h3>
              <p className="text-slate-400 text-sm">Homebrew scoring system</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'str', label: 'Strength', icon: Swords },
                { key: 'dex', label: 'Dexterity', icon: Zap },
                { key: 'con', label: 'Constitution', icon: Heart },
                { key: 'int', label: 'Intelligence', icon: BookOpen },
                { key: 'wis', label: 'Wisdom', icon: Users },
                { key: 'cha', label: 'Charisma', icon: Star }
              ].map(({ key, label, icon: Icon }) => (
                <div key={key} className="bg-slate-700/50 p-3 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Icon className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-300 text-sm font-medium">{label}</span>
                  </div>
                  {isEditing ? (
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={editData[key as keyof typeof editData] as number}
                      onChange={(e) => setEditData(prev => ({ ...prev, [key]: parseInt(e.target.value) || 1 }))}
                      className="w-full px-2 py-1 bg-slate-600 border border-slate-500 rounded text-white text-lg font-bold text-center"
                    />
                  ) : (
                    <div className="text-white text-lg font-bold text-center">
                      {getAbilityDisplay(character[key as keyof Character] as number)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Combat Stats */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg shadow-sm p-6">
            <div className="flex flex-col space-y-1.5 pb-4">
              <h3 className="text-white font-semibold text-lg flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Combat Statistics</span>
              </h3>
              <p className="text-slate-400 text-sm">Core combat values</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'armor_class', label: 'Armor Class', icon: Shield },
                { key: 'initiative_mod', label: 'Initiative', icon: Zap },
                { key: 'speed', label: 'Speed', icon: Target },
                { key: 'save_dc', label: 'Save DC', icon: Award }
              ].map(({ key, label, icon: Icon }) => (
                <div key={key} className="bg-slate-700/50 p-3 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Icon className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-300 text-sm font-medium">{label}</span>
                  </div>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editData[key as keyof typeof editData] as number}
                      onChange={(e) => setEditData(prev => ({ ...prev, [key]: parseInt(e.target.value) || 0 }))}
                      className="w-full px-2 py-1 bg-slate-600 border border-slate-500 rounded text-white text-lg font-bold text-center"
                    />
                  ) : (
                    <div className="text-white text-lg font-bold text-center">
                      {character[key as keyof Character] as number}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Skills - FULLY EDITABLE */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg shadow-sm p-6">
            <div className="flex flex-col space-y-1.5 pb-4">
              <h3 className="text-white font-semibold text-lg flex items-center space-x-2">
                <Award className="h-5 w-5" />
                <span>Skills</span>
              </h3>
              <p className="text-slate-400 text-sm">Manual modifiers with proficiency {isEditing && '(click ⭐ to toggle proficiency)'}</p>
            </div>
            
            <div className="space-y-2">
              {STANDARD_SKILLS.map((skill) => {
                const skillData = isEditing ? editData.skills[skill.id] : {
                  value: getSkillValue(character, skill.id),
                  proficient: getSkillProficiency(character, skill.id)
                };
                
                return (
                  <div key={skill.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-2">
                      {isEditing ? (
                        <button
                          onClick={() => toggleSkillProficiency(skill.id)}
                          className={`p-1 rounded transition-colors ${
                            skillData.proficient 
                              ? 'text-yellow-400 hover:text-yellow-300' 
                              : 'text-slate-500 hover:text-yellow-400'
                          }`}
                        >
                          <Star className="h-4 w-4" fill={skillData.proficient ? 'currentColor' : 'none'} />
                        </button>
                      ) : (
                        skillData.proficient && <Star className="h-4 w-4 text-yellow-400" fill="currentColor" />
                      )}
                      <span className="text-slate-300 min-w-[120px]">{skill.name}</span>
                      <span className="text-xs text-slate-500 uppercase">({skill.ability})</span>
                    </div>
                    {isEditing ? (
                      <input
                        type="number"
                        value={skillData.value}
                        onChange={(e) => updateSkillValue(skill.id, parseInt(e.target.value) || 0)}
                        className="w-16 px-2 py-1 bg-slate-600 border border-slate-500 rounded text-white text-center"
                      />
                    ) : (
                      <span className="text-white font-medium">+{skillData.value}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Saving Throws - FULLY EDITABLE */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg shadow-sm p-6">
            <div className="flex flex-col space-y-1.5 pb-4">
              <h3 className="text-white font-semibold text-lg flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Saving Throws</span>
              </h3>
              <p className="text-slate-400 text-sm">Manual modifiers with proficiency {isEditing && '(click ⭐ to toggle proficiency)'}</p>
            </div>
            
            <div className="space-y-2">
              {SAVING_THROWS.map((save) => {
                const saveData = isEditing ? editData.saves[save.id] : {
                  value: getSaveValue(character, save.id),
                  proficient: getSaveProficiency(character, save.id)
                };
                
                return (
                  <div key={save.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center space-x-2">
                      {isEditing ? (
                        <button
                          onClick={() => toggleSaveProficiency(save.id)}
                          className={`p-1 rounded transition-colors ${
                            saveData.proficient 
                              ? 'text-yellow-400 hover:text-yellow-300' 
                              : 'text-slate-500 hover:text-yellow-400'
                          }`}
                        >
                          <Star className="h-4 w-4" fill={saveData.proficient ? 'currentColor' : 'none'} />
                        </button>
                      ) : (
                        saveData.proficient && <Star className="h-4 w-4 text-yellow-400" fill="currentColor" />
                      )}
                      <span className="text-slate-300 min-w-[100px]">{save.name}</span>
                    </div>
                    {isEditing ? (
                      <input
                        type="number"
                        value={saveData.value}
                        onChange={(e) => updateSaveValue(save.id, parseInt(e.target.value) || 0)}
                        className="w-16 px-2 py-1 bg-slate-600 border border-slate-500 rounded text-white text-center"
                      />
                    ) : (
                      <span className="text-white font-medium">+{saveData.value}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Languages */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg shadow-sm p-6">
            <div className="flex flex-col space-y-1.5 pb-4">
              <h3 className="text-white font-semibold text-lg flex items-center space-x-2">
                <Languages className="h-5 w-5" />
                <span>Languages</span>
              </h3>
              <p className="text-slate-400 text-sm">Known languages</p>
            </div>
            
            {isEditing ? (
              <div className="space-y-2">
                {editData.languages.map((language, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={language}
                      onChange={(e) => updateLanguage(index, e.target.value)}
                      placeholder="Language name"
                      className="flex-1 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-500"
                    />
                    <button
                      onClick={() => removeLanguage(index)}
                      className="p-2 text-red-400 hover:text-red-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addLanguage}
                  className="w-full py-2 border-2 border-dashed border-slate-600 rounded-md text-slate-400 hover:text-slate-300 hover:border-slate-500 transition-colors"
                >
                  + Add Language
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {character.languages?.length ? character.languages.map((language, index) => (
                  <div key={index} className="text-slate-300 capitalize">{language}</div>
                )) : (
                  <p className="text-slate-400 text-sm italic">No languages specified</p>
                )}
              </div>
            )}
          </div>

          {/* Other Proficiencies */}
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg shadow-sm p-6">
            <div className="flex flex-col space-y-1.5 pb-4">
              <h3 className="text-white font-semibold text-lg flex items-center space-x-2">
                <Globe className="h-5 w-5" />
                <span>Other Proficiencies</span>
              </h3>
              <p className="text-slate-400 text-sm">Tools, equipment, and special abilities</p>
            </div>
            
            {isEditing ? (
              <div className="space-y-2">
                {editData.other_proficiencies.map((proficiency, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={proficiency}
                      onChange={(e) => updateProficiency(index, e.target.value)}
                      placeholder="Proficiency name"
                      className="flex-1 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-500"
                    />
                    <button
                      onClick={() => removeProficiency(index)}
                      className="p-2 text-red-400 hover:text-red-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addProficiency}
                  className="w-full py-2 border-2 border-dashed border-slate-600 rounded-md text-slate-400 hover:text-slate-300 hover:border-slate-500 transition-colors"
                >
                  + Add Proficiency
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {character.other_proficiencies?.length ? character.other_proficiencies.map((proficiency, index) => (
                  <div key={index} className="text-slate-300">{proficiency}</div>
                )) : (
                  <p className="text-slate-400 text-sm italic">No proficiencies specified</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Character Background - Full Width */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg shadow-sm p-6">
        <div className="flex flex-col space-y-1.5 pb-4">
          <h3 className="text-white font-semibold text-lg flex items-center space-x-2">
            <BookOpen className="h-5 w-5" />
            <span>Character Background</span>
          </h3>
          <p className="text-slate-400 text-sm">Personality, ideals, bonds, and flaws</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { key: 'personality_traits', label: 'Personality Traits', icon: User },
            { key: 'ideals', label: 'Ideals', icon: Lightbulb },
            { key: 'bonds', label: 'Bonds', icon: Link },
            { key: 'flaws', label: 'Flaws', icon: X }
          ].map(({ key, label, icon: Icon }) => (
            <div key={key} className="space-y-2">
              <label className="text-sm font-medium text-slate-300 flex items-center space-x-2">
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </label>
              {isEditing ? (
                <textarea
                  value={editData[key as keyof typeof editData] as string}
                  onChange={(e) => setEditData(prev => ({ ...prev, [key]: e.target.value }))}
                  placeholder={`Enter ${label.toLowerCase()}...`}
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-500 resize-none"
                />
              ) : (
                <div className="bg-slate-700/50 p-3 rounded-md min-h-[76px]">
                  <p className="text-slate-300 text-sm">
                    {character[key as keyof Character] as string || <span className="italic text-slate-400">Not specified</span>}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Background Field */}
        <div className="mt-6 space-y-2">
          <label className="text-sm font-medium text-slate-300 flex items-center space-x-2">
            <Globe className="h-4 w-4" />
            <span>Background</span>
          </label>
          {isEditing ? (
            <input
              type="text"
              value={editData.background}
              onChange={(e) => setEditData(prev => ({ ...prev, background: e.target.value }))}
              placeholder="Character background (e.g., Soldier, Noble, Hermit)"
              className="w-full px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-md text-white placeholder:text-slate-500"
            />
          ) : (
            <div className="bg-slate-700/50 p-3 rounded-md">
              <p className="text-slate-300">
                {character.background || <span className="italic text-slate-400">No background specified</span>}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};