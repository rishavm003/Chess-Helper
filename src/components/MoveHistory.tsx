import React, { useEffect, useRef, useState } from 'react';
import type { MoveHistoryItem } from '../types/chess';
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
    <div className="flex flex-col h-full bg-bg-surface">
      {/* Move History Grid */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-2"
      >
        {pairedMoves.map((pair) => (
          <div key={pair.moveNumber} className="grid grid-cols-[40px_1fr_1fr] gap-1 text-sm">
            {/* Move Number */}
            <div className="text-[11px] text-text-muted font-mono py-1 px-2">{pair.moveNumber}.</div>
            
            {/* White Move */}
            <div 
              className={`cursor-pointer py-1 px-2 rounded text-xs font-mono transition-colors ${
                currentMoveIndex === pair.whiteIndex 
                  ? 'bg-gold-dim text-gold' 
                  : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
              }`}
              onClick={() => onGoToMove(pair.whiteIndex)}
            >
              {pair.white.san}
            </div>

            {/* Black Move */}
            <div 
              className={`cursor-pointer py-1 px-2 rounded text-xs font-mono transition-colors ${
                currentMoveIndex === pair.blackIndex 
                  ? 'bg-gold-dim text-gold' 
                  : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
              }`}
              onClick={() => pair.black && onGoToMove(pair.blackIndex)}
            >
              {pair.black?.san || ''}
            </div>
          </div>
        ))}
        {moveHistory.length === 0 && (
          <div className="text-text-muted text-center italic mt-8 text-xs">No moves played yet</div>
        )}
      </div>

      {/* Navigation Row */}
      <div className="flex items-center justify-between p-2 border-t border-border-subtle gap-1">
        <div className="flex gap-1">
          <button onClick={() => onGoToMove(-1)} disabled={currentMoveIndex === -1} className="w-7 h-7 bg-bg-raised border border-border-default rounded flex items-center justify-center text-text-secondary hover:border-gold hover:text-gold disabled:opacity-30 text-xs">
            ⏮
          </button>
          <button onClick={onGoBack} disabled={currentMoveIndex === -1} className="w-7 h-7 bg-bg-raised border border-border-default rounded flex items-center justify-center text-text-secondary hover:border-gold hover:text-gold disabled:opacity-30 text-xs">
            ◀
          </button>
          <button onClick={onGoForward} disabled={currentMoveIndex === moveHistory.length - 1} className="w-7 h-7 bg-bg-raised border border-border-default rounded flex items-center justify-center text-text-secondary hover:border-gold hover:text-gold disabled:opacity-30 text-xs">
            ▶
          </button>
          <button onClick={() => onGoToMove(moveHistory.length - 1)} disabled={currentMoveIndex === moveHistory.length - 1} className="w-7 h-7 bg-bg-raised border border-border-default rounded flex items-center justify-center text-text-secondary hover:border-gold hover:text-gold disabled:opacity-30 text-xs">
            ⏭
          </button>
        </div>
        <button onClick={handleCopyPGN} className="px-3 h-7 bg-bg-raised border border-border-default rounded text-[11px] text-text-secondary hover:border-gold hover:text-gold flex items-center gap-1">
          {copied ? '✓ Copied' : '📋 PGN'}
        </button>
      </div>
    </div>
  );
};
