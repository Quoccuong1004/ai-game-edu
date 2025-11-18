import React, { useState, useEffect, useMemo } from 'react';
import type { MatchingData, MatchItem } from '../../types';

// Fisher-Yates shuffle algorithm
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

interface DragAndDropMatchingGameProps {
  data: MatchingData;
  onGameEnd: (result: { score: number }) => void;
}

const DragAndDropMatchingGame: React.FC<DragAndDropMatchingGameProps> = ({ data, onGameEnd }) => {
  const allItems = useMemo(() => data.items.map((item, index) => ({ ...item, id: `item-${index}` })), [data.items]);
  
  const [terms, setTerms] = useState<MatchItem[]>([]);
  const [definitions, setDefinitions] = useState<MatchItem[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({}); // { definitionId: termId }
  const [draggedTermId, setDraggedTermId] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState<string | null>(null);

  useEffect(() => {
    setTerms(shuffleArray(allItems));
    setDefinitions(shuffleArray(allItems));
    setMatchedPairs({});
  }, [allItems]);
  
  const score = Object.keys(matchedPairs).length;

  useEffect(() => {
    if (allItems.length > 0 && score === allItems.length) {
      // Add a small delay to show the last match
      setTimeout(() => {
        onGameEnd({ score });
      }, 500);
    }
  }, [score, allItems.length, onGameEnd]);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, termId: string) => {
    setDraggedTermId(termId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, defId: string) => {
    e.preventDefault();
    if (!matchedPairs[defId]) {
      setIsDraggingOver(defId);
    }
  };
  
  const handleDragLeave = () => {
      setIsDraggingOver(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, def: MatchItem) => {
    e.preventDefault();
    setIsDraggingOver(null);
    if (!draggedTermId || matchedPairs[def.id]) {
      return;
    }

    if (draggedTermId === def.id) {
      // Correct match
      setMatchedPairs(prev => ({ ...prev, [def.id]: draggedTermId }));
      setDraggedTermId(null);
    } else {
      // Incorrect match - can add visual feedback later if needed
      setDraggedTermId(null);
    }
  };
  
  const getTermClass = (term: MatchItem) => {
    if (Object.values(matchedPairs).includes(term.id)) {
      return 'opacity-20 cursor-not-allowed';
    }
    return 'cursor-grab hover:scale-105';
  };
  
  const getDefinitionClass = (def: MatchItem) => {
    if (matchedPairs[def.id]) {
      return 'bg-green-500 text-white cursor-not-allowed';
    }
    if (isDraggingOver === def.id) {
        return 'bg-blue-100 dark:bg-blue-900 ring-2 ring-blue-500';
    }
    return 'bg-slate-100 dark:bg-slate-700';
  };

  return (
    <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold">Kéo-thả Ghép cặp</h2>
        <p className="text-slate-500 dark:text-slate-400">Kéo thuật ngữ thả vào định nghĩa đúng.</p>
        <p className="font-bold text-blue-600 dark:text-blue-400 mt-2">Đã ghép: {score} / {allItems.length}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
        {/* Terms Column */}
        <div className="space-y-3">
          {terms.map(term => (
            <div 
              key={term.id} 
              draggable={!Object.values(matchedPairs).includes(term.id)}
              onDragStart={(e) => handleDragStart(e, term.id)}
              className={`p-4 rounded-lg font-medium transition-all duration-300 h-24 flex items-center justify-center text-center bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 shadow-sm ${getTermClass(term)}`}
            >
              {term.term}
            </div>
          ))}
        </div>
        
        {/* Definitions Column */}
        <div className="space-y-3">
          {definitions.map(def => (
            <div 
              key={def.id} 
              onDragOver={(e) => handleDragOver(e, def.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, def)}
              className={`p-4 rounded-lg font-medium transition-all duration-300 h-24 flex items-center justify-center text-center ${getDefinitionClass(def)}`}
            >
              {matchedPairs[def.id] ? terms.find(t => t.id === matchedPairs[def.id])?.term : def.definition}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DragAndDropMatchingGame;