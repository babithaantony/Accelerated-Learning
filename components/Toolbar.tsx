
import React, { useState, useRef, useEffect } from 'react';

interface ToolbarProps {
  rect: DOMRect;
  onAction: (instruction: string) => void;
  onClose: () => void;
}

const RewriteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
    <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
    <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
  </svg>
);


export const Toolbar: React.FC<ToolbarProps> = ({ rect, onAction, onClose }) => {
  const [showInput, setShowInput] = useState(false);
  const [instruction, setInstruction] = useState('');
  const toolbarRef = useRef<HTMLDivElement>(null);

  const style: React.CSSProperties = {
    position: 'absolute',
    top: `${window.scrollY + rect.top - 55}px`,
    left: `${window.scrollX + rect.left + rect.width / 2}px`,
    transform: 'translateX(-50%)',
    zIndex: 1000,
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  const handleRewriteClick = () => {
    setShowInput(true);
  };
  
  const handleInstructionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (instruction.trim()) {
      onAction(instruction);
      setShowInput(false);
      setInstruction('');
    }
  };

  const quickActions = [
    { label: "Improve", instruction: "Improve the writing" },
    { label: "Shorter", instruction: "Make it shorter" },
    { label: "Longer", instruction: "Make it longer" },
    { label: "Simpler", instruction: "Explain it simply" },
  ];

  return (
    <div ref={toolbarRef} style={style} className="bg-brand-surface p-1.5 rounded-lg shadow-xl border border-brand-border flex items-center space-x-1">
      {!showInput ? (
        <>
          {quickActions.map(action => (
            <button key={action.label} onClick={() => onAction(action.instruction)} className="px-3 py-1.5 text-sm text-brand-text rounded-md hover:bg-brand-bg transition-colors">{action.label}</button>
          ))}
          <button onClick={handleRewriteClick} className="flex items-center px-3 py-1.5 text-sm text-brand-text rounded-md hover:bg-brand-bg transition-colors">
            <RewriteIcon />
            Rewrite...
          </button>
        </>
      ) : (
        <form onSubmit={handleInstructionSubmit} className="flex items-center">
          <input
            type="text"
            autoFocus
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="e.g., Make it more professional"
            className="px-2 py-1 text-sm bg-brand-bg border border-brand-border rounded-l-md focus:outline-none focus:ring-1 focus:ring-brand-primary"
          />
          <button type="submit" className="px-3 py-1 text-sm bg-brand-primary text-white rounded-r-md hover:bg-brand-primary-hover">
            Go
          </button>
        </form>
      )}
    </div>
  );
};
