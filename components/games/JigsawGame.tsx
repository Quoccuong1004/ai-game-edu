import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import type { JigsawData, GameConfig } from '../../types';

interface Piece {
  id: number;
  img: string;
}

interface JigsawGameProps {
  data: JigsawData;
  gameConfig: GameConfig;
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


const JigsawGame: React.FC<JigsawGameProps> = ({ data, gameConfig, onGameEnd }) => {
  const { imageUrl } = data;
  const gridSize = gameConfig.count;
  const totalPieces = gridSize * gridSize;

  const [pieces, setPieces] = useState<Piece[]>([]);
  const [boardState, setBoardState] = useState<(Piece | null)[]>([]);
  const [unplacedPieces, setUnplacedPieces] = useState<Piece[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [draggedPieceId, setDraggedPieceId] = useState<number | null>(null);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [previewSlot, setPreviewSlot] = useState<number | null>(null);
  const previewTimeoutRef = useRef<number | null>(null);


  // Memoize shuffled indices to prevent re-shuffling on re-renders
  const shuffledIndices = useMemo(() => {
    const indices = Array.from({ length: totalPieces }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices;
  }, [totalPieces]);
  
  // Image slicing effect
  useEffect(() => {
    const sliceImage = async () => {
      setIsLoading(true);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = imageUrl;
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const pieceWidth = img.width / gridSize;
        const pieceHeight = img.height / gridSize;
        canvas.width = pieceWidth;
        canvas.height = pieceHeight;

        const allPieces: Piece[] = [];
        
        for (let i = 0; i < totalPieces; i++) {
          const row = Math.floor(i / gridSize);
          const col = i % gridSize;

          ctx.clearRect(0, 0, pieceWidth, pieceHeight);
          ctx.drawImage(
            img,
            col * pieceWidth,
            row * pieceHeight,
            pieceWidth,
            pieceHeight,
            0,
            0,
            pieceWidth,
            pieceHeight
          );
          
          allPieces.push({ id: i, img: canvas.toDataURL() });
        }
        
        setPieces(allPieces);
        const shuffled = shuffledIndices.map(i => allPieces[i]);
        setUnplacedPieces(shuffled);
        setBoardState(new Array(totalPieces).fill(null));
        setIsLoading(false);
      };

      img.onerror = () => {
        console.error("Failed to load image for jigsaw.");
        setIsLoading(false);
      }
    };

    sliceImage();
  }, [imageUrl, gridSize, totalPieces, shuffledIndices]);
  
  const handleBoardClick = useCallback((slotIndex: number) => {
    const pieceToRemove = boardState[slotIndex];
    if (!pieceToRemove) return;

    // Create new board state with the piece removed
    const newBoardState = [...boardState];
    newBoardState[slotIndex] = null;
    setBoardState(newBoardState);

    // Add the piece back to the unplaced pile and shuffle
    setUnplacedPieces(prev => shuffleArray([...prev, pieceToRemove]));
  }, [boardState]);
  
  // Effect to manage the preview timer. This is more robust than using onDragEnter/Leave.
  useEffect(() => {
    if (previewTimeoutRef.current) {
        clearTimeout(previewTimeoutRef.current);
    }
    setPreviewSlot(null);

    if (hoveredSlot !== null && boardState[hoveredSlot] === null && draggedPieceId !== null) {
        previewTimeoutRef.current = window.setTimeout(() => {
            setPreviewSlot(hoveredSlot);
        }, 300); // More responsive 0.3 second delay
    }
    
    return () => {
        if (previewTimeoutRef.current) {
            clearTimeout(previewTimeoutRef.current);
        }
    };
  }, [hoveredSlot, draggedPieceId, boardState]);

  const handleDrop = useCallback((slotIndex: number) => {
    setHoveredSlot(null); // This clears the preview via useEffect
    if (draggedPieceId === null || boardState[slotIndex] !== null) return;

    const piece = pieces.find(p => p.id === draggedPieceId);
    if (!piece) return;
    
    const newBoardState = [...boardState];
    newBoardState[slotIndex] = piece;
    setBoardState(newBoardState);

    setUnplacedPieces(prev => prev.filter(p => p.id !== draggedPieceId));
    setDraggedPieceId(null);

  }, [draggedPieceId, boardState, pieces]);

  // Win condition check
  useEffect(() => {
    if (pieces.length === 0 || isLoading) return;
    
    const isBoardFull = boardState.every(slot => slot !== null);
    if (!isBoardFull) return;

    const isCorrect = boardState.every((piece, index) => piece?.id === index);

    if (isCorrect) {
      setTimeout(() => {
        onGameEnd({ score: 1 });
      }, 500); // Small delay to appreciate the finished puzzle
    } else {
       setTimeout(() => {
        alert("Có gì đó không đúng! Hãy thử sắp xếp lại.");
        const allPiecesOnBoard = boardState.filter((p): p is Piece => p !== null);
        setUnplacedPieces(shuffleArray([...unplacedPieces, ...allPiecesOnBoard]));
        setBoardState(new Array(totalPieces).fill(null));
       }, 500);
    }
  }, [boardState, pieces.length, onGameEnd, isLoading, unplacedPieces, totalPieces]);


  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-slate-800 rounded-xl shadow-lg h-96">
        <div className="w-12 h-12 border-4 border-blue-500 border-dashed rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300">Đang cắt ảnh...</h2>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
       <div className="text-center mb-4">
        <h2 className="text-2xl font-bold">Xếp hình</h2>
        <p className="text-slate-500 dark:text-slate-400">Kéo các mảnh ghép vào đúng vị trí. Nhấp vào mảnh đã đặt để gỡ ra.</p>
      </div>
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 items-start">
        {/* Board */}
        <div className="w-full lg:w-[60%] xl:w-3/5 flex-shrink-0">
            <div 
              className="grid border-2 border-slate-300 dark:border-slate-600 rounded-lg shadow-inner bg-slate-100 dark:bg-slate-900/50"
              style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)`, aspectRatio: '1 / 1' }}
              onDragLeave={() => setHoveredSlot(null)}
            >
              {boardState.map((piece, i) => {
                const pieceToDisplay = piece;
                const isPreviewing = previewSlot === i && !pieceToDisplay;
                const draggedPiece = isPreviewing ? pieces.find(p => p.id === draggedPieceId) : null;
                const finalImage = pieceToDisplay?.img ?? draggedPiece?.img;

                return (
                    <div
                      key={i}
                      onClick={() => handleBoardClick(i)}
                      onDrop={() => handleDrop(i)}
                      onDragOver={(e) => {
                        if (boardState[i] === null) {
                            e.preventDefault();
                        }
                        if (hoveredSlot !== i) {
                           setHoveredSlot(i);
                        }
                      }}
                      className={`w-full h-full border border-slate-200 dark:border-slate-700 transition-all bg-cover bg-center 
                        ${pieceToDisplay ? 'cursor-pointer hover:opacity-80' : ''}
                        ${isPreviewing ? 'opacity-40' : ''}
                      `}
                      style={finalImage ? { backgroundImage: `url(${finalImage})` } : {}}
                    >
                    </div>
                )
              })}
            </div>
        </div>

        {/* Unplaced Pieces */}
        <div className="w-full lg:w-[40%] xl:w-2/5 p-2 border border-dashed border-slate-300 dark:border-slate-600 rounded-lg h-96 lg:h-[500px] overflow-y-auto">
          {unplacedPieces.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
            {unplacedPieces.map(p => (
              <div
                key={p.id}
                draggable
                onDragStart={() => setDraggedPieceId(p.id)}
                onDragEnd={() => {
                  setHoveredSlot(null);
                  setDraggedPieceId(null);
                }}
                className="aspect-square cursor-grab active:cursor-grabbing transition-transform hover:scale-110 hover:z-10 relative bg-cover bg-center rounded shadow-md"
                style={{ backgroundImage: `url(${p.img})` }}
              />
            ))}
            </div>
          ) : (
             <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400">
               {boardState.every(p => p !== null) ? 'Kiểm tra kết quả...' : 'Tất cả các mảnh đã được đặt!'}
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JigsawGame;