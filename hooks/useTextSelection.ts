
import { useState, useCallback, useEffect } from 'react';

export const useTextSelection = () => {
  const [selection, setSelection] = useState<string>('');
  const [selectionRect, setSelectionRect] = useState<DOMRect | null>(null);

  const handleMouseUp = useCallback(() => {
    const currentSelection = window.getSelection();
    if (currentSelection && currentSelection.toString().trim()) {
      const text = currentSelection.toString();
      const range = currentSelection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setSelection(text);
      setSelectionRect(rect);
    } else {
      setSelection('');
      setSelectionRect(null);
    }
  }, []);

  const clearSelection = useCallback(() => {
    setSelection('');
    setSelectionRect(null);
    window.getSelection()?.empty();
  }, []);

  useEffect(() => {
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseUp]);

  return { selection, selectionRect, clearSelection };
};
