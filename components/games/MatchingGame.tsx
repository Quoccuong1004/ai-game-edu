import React, { useState, useEffect, useMemo } from 'react';
import type { MatchingData, MatchItem } from '../../types';

interface MatchingGameProps {
  data: MatchingData;
  onGameEnd: (result: { score: number }) => void;
}

// Fisher-Yates shuffle algorithm
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const MatchingGame: React.FC<MatchingGameProps> = ({ data, onGameEnd }) => {
  const terms = useMemo(() => data.items.map((item, index) => ({ ...item, id: `item-${index}` })), [data.items]);
  
  const [shuffledDefs, setShuffledDefs] = useState<MatchItem[]>([]);
  const [selectedTerm, setSelectedTerm] = useState<MatchItem | null>(null);
  const [selectedDef, setSelectedDef] = useState<MatchItem | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [isIncorrect, setIsIncorrect] = useState<boolean>(false);

  useEffect(() => {
    setShuffledDefs(shuffleArray(terms));
  }, [terms]);
  
  useEffect(() => {
    if (selectedTerm && selectedDef) {
      if (selectedTerm.id === selectedDef.id) {
        setMatchedPairs(prev => [...prev, selectedTerm.id]);
      } else {
        setIsIncorrect(true);
        setTimeout(() => {
            setIsIncorrect(false);
        }, 500);
      }
      setSelectedTerm(null);
      setSelectedDef(null);
    }
  }, [selectedTerm, selectedDef]);

  useEffect(() => {
    if (terms.length > 0 && matchedPairs.length === terms.length) {
      onGameEnd({ score: matchedPairs.length });
    }
  }, [matchedPairs, terms, onGameEnd]);

  const handleTermClick = (term: MatchItem) => {
    if (matchedPairs.includes(term.id) || selectedTerm?.id === term.id) {
        setSelectedTerm(null);
    } else {
        setSelectedTerm(term);
    }
  };
  
  const handleDefClick = (def: MatchItem) => {
    if (matchedPairs.includes(def.id) || selectedDef?.id === def.id) {
        setSelectedDef(null);
    } else {
        setSelectedDef(def);
    }
  };

  const getButtonClass = (item: MatchItem, type: 'term' | 'def') => {
    const isSelected = type === 'term' ? selectedTerm?.id === item.id : selectedDef?.id === item.id;
    const isMatched = matchedPairs.includes(item.id);

    if (isMatched) return "bg-green-500 text-white opacity-70 cursor-not-allowed";
    if (isSelected) return "ring-2 ring-blue-500 bg-blue-100 dark:bg-blue-900";
    if (isIncorrect && (selectedTerm?.id === item.id || selectedDef?.id === item.id)) return "ring-2 ring-red-500";
    
    return "bg-slate-100 dark:bg-slate-700 hover:bg-blue-100 dark:hover:bg-slate-600";
  };

  return (
    <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
      <div className="text-center mb-4">
        <h2 className="text-2xl font-bold">Ghép nối</h2>
        <p className="text-slate-500 dark:text-slate-400">Ghép thuật ngữ với định nghĩa đúng.</p>
        <p className="font-bold text-blue-600 dark:text-blue-400 mt-2">Đã ghép: {matchedPairs.length} / {terms.length}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
        {/* Terms Column */}
        <div className="space-y-3">
          {terms.map(term => (
            <button key={term.id} onClick={() => handleTermClick(term)} disabled={matchedPairs.includes(term.id)}
              className={`w-full p-4 rounded-lg text-left font-medium transition-all duration-300 h-20 flex items-center justify-center text-center ${getButtonClass(term, 'term')}`}>
              {term.term}
            </button>
          ))}
        </div>
        
        {/* Definitions Column */}
        <div className="space-y-3">
          {shuffledDefs.map(def => (
            <button key={def.id} onClick={() => handleDefClick(def)} disabled={matchedPairs.includes(def.id)}
              className={`w-full p-4 rounded-lg text-left font-medium transition-all duration-300 h-20 flex items-center justify-center text-center ${getButtonClass(def, 'def')}`}>
              {def.definition}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MatchingGame;