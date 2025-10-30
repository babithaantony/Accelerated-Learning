
import React, { useState } from 'react';
import type { Suggestion } from '../types';
import { useTextSelection } from '../hooks/useTextSelection';
import { Toolbar } from './Toolbar';

interface ContentDisplayProps {
  content: string;
  suggestions: Suggestion[];
  onRewrite: (selection: string, instruction: string) => Promise<string>;
  onAnalyze: () => void;
  onAcceptSuggestion: (original: string, replacement: string) => void;
}

const SuggestionTooltip: React.FC<{ suggestion: Suggestion; onAccept: () => void }> = ({ suggestion, onAccept }) => {
  return (
    <div className="absolute z-20 w-64 p-3 -mt-2 transform -translate-x-1/2 left-1/2 bottom-full mb-2 bg-brand-surface border border-brand-border rounded-lg shadow-lg">
      <p className="text-sm text-brand-text-secondary">Suggestion:</p>
      <p className="text-sm font-semibold text-brand-text mb-2">{suggestion.suggestion}</p>
      <button
        onClick={onAccept}
        className="w-full px-2 py-1 text-xs font-bold text-white bg-brand-primary rounded hover:bg-brand-primary-hover"
      >
        Accept
      </button>
    </div>
  );
};

export const ContentDisplay: React.FC<ContentDisplayProps> = ({ content, suggestions, onRewrite, onAnalyze, onAcceptSuggestion }) => {
  const [activeSuggestion, setActiveSuggestion] = useState<Suggestion | null>(null);
  const { selection, selectionRect, clearSelection } = useTextSelection();

  const handleRewriteWithInstruction = async (instruction: string) => {
    if (!selection) return;
    try {
      await onRewrite(selection, instruction);
      clearSelection();
    } catch (error) {
      console.error("Rewrite failed:", error);
    }
  };

  const renderContentWithSuggestions = () => {
    if (suggestions.length === 0) {
      return <p className="whitespace-pre-wrap">{content}</p>;
    }
    
    // Fix: Replaced `JSX.Element` with `React.ReactElement` to resolve "Cannot find namespace 'JSX'" error.
    let result: (string | React.ReactElement)[] = [content];
    
    suggestions.forEach((s, i) => {
      let newResult: (string | React.ReactElement)[] = [];
      result.forEach(part => {
        if (typeof part === 'string') {
          const splitParts = part.split(s.originalText);
          splitParts.forEach((splitPart, j) => {
            newResult.push(splitPart);
            if (j < splitParts.length - 1) {
              newResult.push(
                <span key={`${i}-${j}`} className="relative inline-block">
                  <span 
                    className="bg-yellow-400/20 border-b-2 border-yellow-500 cursor-pointer"
                    onMouseEnter={() => setActiveSuggestion(s)}
                    onMouseLeave={() => setActiveSuggestion(null)}
                  >
                    {s.originalText}
                  </span>
                  {activeSuggestion === s && (
                    <SuggestionTooltip 
                      suggestion={s}
                      onAccept={() => {
                        onAcceptSuggestion(s.originalText, s.suggestion);
                        setActiveSuggestion(null);
                      }}
                    />
                  )}
                </span>
              );
            }
          });
        } else {
          newResult.push(part);
        }
      });
      result = newResult;
    });

    return <p className="whitespace-pre-wrap">{result}</p>;
  };
  

  return (
    <div className="mt-8 bg-brand-surface rounded-xl shadow-2xl border border-brand-border">
      <div className="p-6 border-b border-brand-border flex justify-between items-center">
        <h3 className="text-xl font-bold">Generated Summary</h3>
        <button
          onClick={onAnalyze}
          className="bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-gray-700 disabled:bg-gray-500 transition-colors text-sm"
        >
          Analyze for Improvements
        </button>
      </div>
      <div className="p-6 text-lg leading-relaxed text-brand-text selection:bg-brand-primary/50">
        {renderContentWithSuggestions()}
      </div>
      {selection && selectionRect && (
        <Toolbar
          rect={selectionRect}
          onAction={handleRewriteWithInstruction}
          onClose={clearSelection}
        />
      )}
    </div>
  );
};
