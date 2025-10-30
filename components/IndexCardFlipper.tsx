import React, { useState } from 'react';
import type { IndexCard as IndexCardType } from '../types';

interface IndexCardProps {
  card: IndexCardType;
}

const IndexCard: React.FC<IndexCardProps> = ({ card }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className="w-full h-64 [perspective:1000px]" onClick={() => setIsFlipped(!isFlipped)}>
      <div 
        className="relative w-full h-full [transform-style:preserve-3d] transition-transform duration-700 cursor-pointer"
        style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
      >
        {/* Front of the card */}
        <div className="absolute w-full h-full [backface-visibility:hidden] flex items-center justify-center p-6 bg-brand-surface border border-brand-border rounded-lg shadow-lg">
          <p className="text-xl text-center">{card.front}</p>
        </div>
        {/* Back of the card */}
        <div className="absolute w-full h-full [backface-visibility:hidden] flex items-center justify-center p-6 bg-blue-900 border border-blue-700 rounded-lg shadow-lg" style={{ transform: 'rotateY(180deg)' }}>
          <p className="text-lg text-center text-blue-100">{card.back}</p>
        </div>
      </div>
    </div>
  );
};

interface IndexCardFlipperProps {
  cards: IndexCardType[];
}

export const IndexCardFlipper: React.FC<IndexCardFlipperProps> = ({ cards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToPrevious = () => {
    const isFirstCard = currentIndex === 0;
    const newIndex = isFirstCard ? cards.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const goToNext = () => {
    const isLastCard = currentIndex === cards.length - 1;
    const newIndex = isLastCard ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };
  
  return (
    <div className="mt-8">
       <div className="p-6 border-b border-brand-border mb-6">
        <h3 className="text-xl font-bold">Generated Index Cards</h3>
        <p className="text-brand-text-secondary">Click on a card to flip it.</p>
      </div>
      <div className="relative max-w-2xl mx-auto">
        <IndexCard card={cards[currentIndex]} />
        <div className="flex justify-between items-center mt-6">
          <button onClick={goToPrevious} className="px-4 py-2 bg-brand-surface border border-brand-border rounded-lg hover:bg-gray-700">
            &larr; Previous
          </button>
          <span className="text-brand-text-secondary">{currentIndex + 1} / {cards.length}</span>
          <button onClick={goToNext} className="px-4 py-2 bg-brand-surface border border-brand-border rounded-lg hover:bg-gray-700">
            Next &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};