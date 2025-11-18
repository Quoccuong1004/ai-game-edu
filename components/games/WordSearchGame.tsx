import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { WordSearchData } from '../../types';

interface Cell {
  row: number;
  col: number;
}

interface WordSearchGameProps {
  data: WordSearchData;
  onGameEnd: (result: { score: number; timeTaken: number }) => void;
}

const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const WordSearchGame: React.FC<WordSearchGameProps> = ({ data, onGameEnd }) => {
  const { grid, words } = data;
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [startCell, setStartCell] = useState<Cell | null>(null);
  const [endCell, setEndCell] = useState<Cell | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<number | null>(null);

  const [foundCellInfo, setFoundCellInfo] = useState<Map<string, string>>(new Map()); // Map<cellKey, word>
  const [wordColors, setWordColors] = useState<Map<string, string>>(new Map()); // Map<word, colorClass>

  const highlightColors = useMemo(() => [
    'bg-yellow-400 dark:bg-yellow-500',
    'bg-green-400 dark:bg-green-500',
    'bg-pink-400 dark:bg-pink-500',
    'bg-purple-400 dark:bg-purple-500',
    'bg-indigo-400 dark:bg-indigo-500',
    'bg-teal-400 dark:bg-teal-500',
    'bg-orange-400 dark:bg-orange-500',
    'bg-lime-400 dark:bg-lime-500',
    'bg-cyan-400 dark:bg-cyan-500',
    'bg-red-400 dark:bg-red-500',
  ], []);
  
  // Timer effect
  useEffect(() => {
    timerRef.current = window.setInterval(() => {
        setElapsedTime(prevTime => prevTime + 1);
    }, 1000);

    return () => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }
    };
  }, []); // Run only on mount

  const getCellKey = (row: number, col: number) => `${row}-${col}`;

  const checkWinCondition = useCallback(() => {
    if (words && foundWords.length === words.length) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      setTimeout(() => {
        onGameEnd({ score: words.length, timeTaken: elapsedTime });
      }, 500);
    }
  }, [foundWords.length, words, onGameEnd, elapsedTime]);
  
  useEffect(() => {
    checkWinCondition();
  }, [foundWords, checkWinCondition]);

  const getSelectedCells = useCallback(() => {
    if (!startCell || !endCell) return [];
    
    const cells: Cell[] = [];
    const { row: r1, col: c1 } = startCell;
    const { row: r2, col: c2 } = endCell;
    
    const dr = Math.sign(r2 - r1);
    const dc = Math.sign(c2 - c1);
    
    // Check for straight lines (horizontal, vertical, or diagonal)
    if (r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1)) {
        let r = r1;
        let c = c1;
        while (true) {
            cells.push({ row: r, col: c });
            if (r === r2 && c === c2) break;
            r += dr;
            c += dc;
        }
    }
    
    return cells;
  }, [startCell, endCell]);
  
  const selectedCells = useMemo(() => {
    if (!isDragging) return [];
    return getSelectedCells().map(cell => getCellKey(cell.row, cell.col));
  }, [getSelectedCells, isDragging]);

  const handleMouseDown = (row: number, col: number) => {
    setIsDragging(true);
    setStartCell({ row, col });
    setEndCell({ row, col });
  };
  
  const handleMouseEnter = (row: number, col: number) => {
    if (isDragging) {
      setEndCell({ row, col });
    }
  };

  const handleMouseUp = () => {
    if (!isDragging || !startCell || !endCell) return;
    
    const cells = getSelectedCells();
    if (cells.length > 0) {
        const selectedWord = cells.map(cell => grid[cell.row][cell.col]).join('');
        const reversedSelectedWord = selectedWord.split('').reverse().join('');
        
        const wordToFind = words.find(w => !foundWords.includes(w) && (w.toUpperCase() === selectedWord.toUpperCase() || w.toUpperCase() === reversedSelectedWord.toUpperCase()));

        if (wordToFind) {
            const newColor = highlightColors[foundWords.length % highlightColors.length];
            setWordColors(prev => new Map(prev).set(wordToFind, newColor));

            const newFoundCellInfo = new Map(foundCellInfo);
            cells.forEach(cell => newFoundCellInfo.set(getCellKey(cell.row, cell.col), wordToFind));
            setFoundCellInfo(newFoundCellInfo);

            setFoundWords(prev => [...prev, wordToFind]);
        }
    }
    
    setIsDragging(false);
    setStartCell(null);
    setEndCell(null);
  };
  
  const getCellClass = (row: number, col: number) => {
    const key = getCellKey(row, col);
    if (foundCellInfo.has(key)) {
        const word = foundCellInfo.get(key)!;
        const color = wordColors.get(word) || 'bg-gray-400 dark:bg-gray-600'; // Fallback
        return `${color} text-slate-900 dark:text-slate-100`;
    }
    if (isDragging && selectedCells.includes(key)) {
      return 'bg-blue-400 dark:bg-blue-600 text-white';
    }
    return 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600';
  }

  return (
    <div className="p-4 md:p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700" onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
        <div className="text-center mb-4">
            <h2 className="text-2xl font-bold">Tìm kiếm từ</h2>
            <p className="text-slate-500 dark:text-slate-400">Nhấn và kéo chuột trên lưới chữ để chọn một từ. Thả chuột để xác nhận.</p>
        </div>
        <div className="flex justify-center mb-4">
            <div className="text-lg font-mono font-semibold bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 px-4 py-2 rounded-lg shadow-inner">
                Thời gian: {formatTime(elapsedTime)}
            </div>
        </div>
        <div className="flex flex-col md:flex-row gap-6">
            <div className="w-full md:w-2/3">
                <div className="grid select-none bg-slate-200 dark:bg-slate-900 p-2 rounded-lg" style={{gridTemplateColumns: `repeat(${grid[0].length}, minmax(0, 1fr))`}}>
                    {grid.map((row, rIndex) => 
                        row.map((letter, cIndex) => (
                            <div 
                                key={`${rIndex}-${cIndex}`}
                                onMouseDown={() => handleMouseDown(rIndex, cIndex)}
                                onMouseEnter={() => handleMouseEnter(rIndex, cIndex)}
                                className={`flex items-center justify-center aspect-square text-sm md:text-lg font-bold uppercase cursor-pointer transition-colors duration-100 ${getCellClass(rIndex, cIndex)}`}
                            >
                                {letter}
                            </div>
                        ))
                    )}
                </div>
            </div>
            <div className="w-full md:w-1/3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
                <h3 className="text-lg font-semibold mb-3">Từ cần tìm ({foundWords.length}/{words.length})</h3>
                <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                    {words.map(word => (
                        <li key={word} className={`transition-all ${foundWords.includes(word) ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                            {word}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    </div>
  );
};

export default WordSearchGame;