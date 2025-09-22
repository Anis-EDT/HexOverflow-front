import React, { useState, useEffect } from 'react';
import { X, Edit } from 'lucide-react';
import { Spell, Character } from '../../types';
import SpellViewMode from './SpellViewMode';
import SpellFormMode from './SpellFormMode';

interface SpellModalProps {
  spell: Spell | null; // null = create mode
  character: Character;
  canCast: boolean;
  onCast: (spellId: string) => Promise<void>;
  isCasting: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const SpellModal: React.FC<SpellModalProps> = ({
  spell,
  character,
  canCast,
  onCast,
  isCasting,
  onClose,
  onSuccess
}) => {
  const isCreate = spell === null;
  const [isEditing, setIsEditing] = useState(isCreate);

  // Reset editing state when modal opens
  useEffect(() => {
    setIsEditing(isCreate);
  }, [isCreate, spell]);

  // Show form mode for create or edit
  if (isEditing) {
    return (
      <SpellFormMode
        spell={spell}
        character={character}
        onClose={onClose}
        onSuccess={onSuccess}
        onCancel={() => {
          if (isCreate) {
            onClose();
          } else {
            setIsEditing(false);
          }
        }}
      />
    );
  }

  // Show view mode for existing spell
  return (
    <SpellViewMode
      spell={spell!}
      character={character}
      canCast={canCast}
      onCast={onCast}
      isCasting={isCasting}
      onClose={onClose}
      onEdit={() => setIsEditing(true)}
      onSuccess={onSuccess}
    />
  );
};

export default SpellModal;