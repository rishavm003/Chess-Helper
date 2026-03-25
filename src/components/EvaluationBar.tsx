import React from 'react';
import { StockfishEval } from '../hooks/useChessGame';

interface EvaluationBarProps {
  evaluation: number;
  stockfishEval?: StockfishEval | null;
  isGameOver: boolean;
  winner: 'white' | 'black' | 'draw' | null;
}

export const EvaluationBar: React.FC<EvaluationBarProps> = ({
  evaluation,
  stockfishEval,
  isGameOver,
  winner
}) => {
  // Clamp evaluation between -10 and 10 for drawing
  const clampedEval = Math.max(-10, Math.min(10, evaluation));
  
  // Calculate white percentage (50% at 0 eval, 100% white at +10)
  let whitePercent = ((clampedEval + 10) / 20) * 100;
  whitePercent = Math.max(5, Math.min(95, whitePercent));

  let statusText = '';
  if (isGameOver) {
    if (winner === 'white') statusText = '1-0';
    else if (winner === 'black') statusText = '0-1';
    else if (winner === 'draw') statusText = '½-½';
  } else {
    if (stockfishEval?.is_mate) {
      const isWhiteWinning = stockfishEval.mate_in! > 0;
      statusText = `M${Math.abs(stockfishEval.mate_in!)}`;
      whitePercent = isWhiteWinning ? 100 : 0;
    } else {
      statusText = stockfishEval?.eval_str || (evaluation > 0 ? `+${evaluation.toFixed(1)}` : evaluation.toFixed(1));
    }
  }

  // Display text styling based on who is winning
  const isWhiteWinning = evaluation >= 0 || (stockfishEval?.is_mate && stockfishEval.mate_in! > 0);

  return (
    <div 
      className="relative flex flex-col justify-end w-5 h-[560px] rounded-l-md border border-gold-border border-r-0 overflow-hidden select-none bg-bg-raised flex-shrink-0"
      title="Evaluation Bar"
    >
      {/* Black Background Fill (top) */}
      <div 
        className="absolute top-0 left-0 right-0 bg-[#1a1a1a] eval-transition"
        style={{ height: `${100 - whitePercent}%` }}
      />
      
      {/* White Background Fill (bottom) */}
      <div 
        className="absolute bottom-0 left-0 right-0 bg-board-light eval-transition"
        style={{ height: `${whitePercent}%` }}
      />

      {/* Evaluation Text Label */}
      <div 
        className={`absolute w-full text-center text-[9px] font-mono py-1 z-10 transition-colors ${
          isWhiteWinning ? 'bottom-0 text-[#1a1a1a]' : 'top-0 text-board-light'
        }`}
      >
        {statusText}
      </div>
    </div>
  );
};
