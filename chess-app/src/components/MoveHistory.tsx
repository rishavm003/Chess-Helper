import React, { useEffect, useRef, useState } from 'react';
import type { MoveHistoryItem } from '../types/chess';
import { Copy, SkipBack, ChevronLeft, ChevronRight, SkipForward, Check } from 'lucide-react';
import clsx from 'clsx';
import { Chess } from 'chess.js';

interface MoveHistoryProps {
  moveHistory: MoveHistoryItem[];
  currentMoveIndex: number;
  onGoToMove: (index: number) => void;
  onGoBack: () => void;
  onGoForward: () => void;
}

export const MoveHistory: React.FC<MoveHistoryProps> = ({
  moveHistory,
  currentMoveIndex,
  onGoToMove,
  onGoBack,
  onGoForward
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  // Group moves into pairs (White, Black)
  const pairedMoves = [];
  for (let i = 0; i < moveHistory.length; i += 2) {
    pairedMoves.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: moveHistory[i],
      black: i + 1 < moveHistory.length ? moveHistory[i + 1] : null,
      whiteIndex: i,
      blackIndex: i + 1
    });
  }

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentMoveIndex, moveHistory.length]);

  const handleCopyPGN = () => {
    try {
      // Reconstruct PGN
      const chess = new Chess();
      moveHistory.forEach(m => chess.move(m.san));
      navigator.clipboard.writeText(chess.pgn());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Failed to copy PGN', e);
    }
  };

  return (
    <div className="flex flex-col h-full bg-bg-secondary rounded-lg shadow-lg border border-bg-tertiary overflow-hidden">
      <div className="flex justify-between items-center p-4 border-b border-bg-tertiary">
        <h2 className="text-xl font-heading text-accent-gold">Move History</h2>
        <button 
          onClick={handleCopyPGN}
          className="flex items-center space-x-2 text-sm text-text-secondary hover:text-text-primary transition-colors"
          title="Copy PGN"
        >
          {copied ? <Check size={16} className="text-success" /> : <Copy size={16} />}
          <span>{copied ? 'Copied' : 'PGN'}</span>
        </button>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-1 font-mono text-sm scroll-smooth"
      >
        {pairedMoves.map((pair) => (
          <div key={pair.moveNumber} className="flex hover:bg-bg-tertiary rounded px-2 py-1 transition-colors">
            <div className="w-12 text-text-secondary select-none">{pair.moveNumber}.</div>
            
            {/* White Move */}
            <div 
              className={clsx(
                "flex-1 cursor-pointer px-2 rounded mr-1 transition-colors",
                currentMoveIndex === pair.whiteIndex 
                  ? "bg-accent-gold text-bg-primary font-bold" 
                  : "text-text-primary hover:bg-bg-primary"
              )}
              onClick={() => onGoToMove(pair.whiteIndex)}
            >
              {pair.white.san}
            </div>

            {/* Black Move */}
            <div className="flex-1">
              {pair.black && (
                <div 
                  className={clsx(
                    "cursor-pointer px-2 rounded ml-1 transition-colors",
                    currentMoveIndex === pair.blackIndex 
                      ? "bg-accent-gold text-bg-primary font-bold" 
                      : "text-text-primary hover:bg-bg-primary"
                  )}
                  onClick={() => onGoToMove(pair.blackIndex)}
                >
                  {pair.black.san}
                </div>
              )}
            </div>
          </div>
        ))}
        {moveHistory.length === 0 && (
          <div className="text-text-secondary text-center italic mt-10">No moves played yet</div>
        )}
      </div>

      <div className="flex justify-center items-center space-x-4 p-4 border-t border-bg-tertiary bg-bg-primary/50">
        <button 
          onClick={() => onGoToMove(-1)}
          disabled={currentMoveIndex === -1}
          className="p-2 text-text-secondary hover:text-accent-gold disabled:opacity-30 disabled:hover:text-text-secondary transition-colors"
        >
          <SkipBack size={20} />
        </button>
        <button 
          onClick={onGoBack}
          disabled={currentMoveIndex === -1}
          className="p-2 text-text-secondary hover:text-accent-gold disabled:opacity-30 disabled:hover:text-text-secondary transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <button 
          onClick={onGoForward}
          disabled={currentMoveIndex === moveHistory.length - 1}
          className="p-2 text-text-secondary hover:text-accent-gold disabled:opacity-30 disabled:hover:text-text-secondary transition-colors"
        >
          <ChevronRight size={24} />
        </button>
        <button 
          onClick={() => onGoToMove(moveHistory.length - 1)}
          disabled={currentMoveIndex === moveHistory.length - 1}
          className="p-2 text-text-secondary hover:text-accent-gold disabled:opacity-30 disabled:hover:text-text-secondary transition-colors"
        >
          <SkipForward size={20} />
        </button>
      </div>
    </div>
  );
};
