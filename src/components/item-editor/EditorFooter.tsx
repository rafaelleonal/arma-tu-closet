import React from 'react';
import { Button } from '../ui';
import { DeletePrompt } from './DeleteGarment';
import { DiscardPrompt } from './FormFields';

/** What the form is asking before it closes, if anything. */
export type EditorPrompt = 'discard' | 'delete' | null;

/** The save button, or the question that took its place. */
export function EditorFooter({
  prompt,
  itemName,
  savedCount,
  saveLabel,
  busy,
  onSave,
  onKeep,
  onDiscard,
  onDelete,
}: {
  prompt: EditorPrompt;
  itemName: string;
  savedCount: number;
  saveLabel: string;
  busy: boolean;
  onSave: () => void;
  onKeep: () => void;
  onDiscard: () => void;
  onDelete: () => void;
}) {
  if (prompt === 'delete')
    return (
      <DeletePrompt
        name={itemName}
        savedCount={savedCount}
        onKeep={onKeep}
        onDelete={onDelete}
      />
    );
  if (prompt === 'discard')
    return <DiscardPrompt onKeep={onKeep} onDiscard={onDiscard} />;
  return <Button label={saveLabel} disabled={busy} onPress={onSave} />;
}
