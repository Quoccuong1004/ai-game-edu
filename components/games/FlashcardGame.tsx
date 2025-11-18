import React, { useState } from 'react';
import type { MatchingData } from '../../types';

interface FlashcardGameProps {
  data: MatchingData;
  onGameEnd: (result: { score: number }) => void;
}

const FlashcardGame: React.FC<FlashcardGameProps> = ({ data, onGameEnd }) => {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (!data.items || data.items.length === 0) {
    return <div>Không có thẻ nào để hiển thị.</div>;
  }

  const currentCard = data.items[currentCardIndex];
  const totalCards = data.items.length;

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    if (currentCardIndex < totalCards - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setIsFlipped(false);
    } else {
      // Game ends
      onGameEnd({ score: totalCards });
    }
  };

  const handlePrev = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
      setIsFlipped(false);
    }
  };

  return (
    <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 w-full flex flex-col items-center">
      <div key={currentCardIndex} className="w-full flex flex-col items-center animate-fadeIn">
        <div className="w-full mb-4">
          <p className="text-center font-semibold text-slate-600 dark:text-slate-300">
            Thẻ {currentCardIndex + 1} / {totalCards}
          </p>
          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 mt-2">
            <div 
              className="bg-blue-600 h-2.5 rounded-full" 
              style={{ width: `${((currentCardIndex + 1) / totalCards) * 100}%` }}>
            </div>
          </div>
        </div>

        {/* Flashcard */}
        <div className="w-full max-w-md h-64 [perspective:1000px] mb-6">
          <div 
              className={`relative w-full h-full [transform-style:preserve-3d] transition-transform duration-500 ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}
              onClick={handleFlip}
              role="button"
              aria-label="Lật thẻ"
              tabIndex={0}
              onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && handleFlip()}
          >
              {/* Front */}
              <div className="absolute w-full h-full [backface-visibility:hidden] bg-slate-100 dark:bg-slate-700 rounded-lg shadow-md flex items-center justify-center p-4 text-center cursor-pointer">
                  <p className="text-xl text-slate-700 dark:text-slate-300">{currentCard.definition}</p>
              </div>
              {/* Back */}
              <div className="absolute w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] bg-blue-100 dark:bg-blue-900/50 rounded-lg shadow-md flex items-center justify-center p-4 text-center cursor-pointer">
                  <p className="text-2xl font-bold text-slate-800 dark:text-slate-200">{currentCard.term}</p>
              </div>
          </div>
        </div>
      
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Nhấp vào thẻ để lật.</p>
      </div>


      {/* Navigation */}
      <div className="flex justify-between w-full max-w-md">
        <button
          onClick={handlePrev}
          disabled={currentCardIndex === 0}
          className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold py-3 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Trước
        </button>
        <button
          onClick={handleNext}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition"
        >
          {currentCardIndex === totalCards - 1 ? 'Hoàn thành' : 'Tiếp theo'}
        </button>
      </div>
    </div>
  );
};

export default FlashcardGame;