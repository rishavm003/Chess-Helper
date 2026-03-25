import React from 'react';
import type { GameStatus } from '../types/chess';
import clsx from 'clsx';

interface StatusBarProps {
  gameStatus: GameStatus;
}

export const StatusBar: React.FC<StatusBarProps> = ({ gameStatus }) => {
  const { turn, isCheck, isCheckmate, isStalemate, isDraw } = gameStatus;

  return (
    <div className="bg-bg-secondary p-4 rounded-lg shadow-lg mb-4 flex items-center justify-between border border-bg-tertiary">
      <div className="flex items-center space-x-3">
        <div 
          className={clsx(
            "w-4 h-4 rounded-full shadow-inner", 
            turn === 'w' ? "bg-white border border-gray-300" : "bg-black border border-gray-600"
          )}
          title={turn === 'w' ? "White to move" : "Black to move"}
        />
        <span className="text-xl font-heading text-text-primary tracking-wide">
          {turn === 'w' ? "White's Turn" : "Black's Turn"}
        </span>
      </div>

      <div className="flex items-center">
        {isCheckmate && <span className="text-danger font-heading font-bold animate-pulse text-lg">Checkmate!</span>}
        {isStalemate && <span className="text-accent-gold font-heading font-bold text-lg">Stalemate!</span>}
        {isDraw && !isStalemate && <span className="text-accent-gold font-heading font-bold text-lg">Draw!</span>}
        {isCheck && !isCheckmate && <span className="text-danger font-heading font-bold animate-pulse text-lg">Check!</span>}
      </div>
    </div>
  );
};
