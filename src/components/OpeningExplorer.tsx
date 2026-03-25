import React from 'react';
import type { Opening } from '../data/openings';

interface OpeningExplorerProps {
  moves: string[];
  currentOpening: Opening | null;
}

export const OpeningExplorer: React.FC<OpeningExplorerProps> = ({
  moves,
  currentOpening
}) => {
  const isOpeningPhase = moves.length < 20;

  return (
    <div className="p-3.5 h-full overflow-y-auto">
      {moves.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-4">
          <span className="text-text-secondary text-xs">Play moves to identify opening</span>
          <div className="flex flex-wrap justify-center gap-2">
            <span className="px-2.5 py-1 bg-bg-raised text-[11px] rounded border border-border-default text-text-muted">1.e4 — King's Pawn</span>
            <span className="px-2.5 py-1 bg-bg-raised text-[11px] rounded border border-border-default text-text-muted">1.d4 — Queen's Pawn</span>
            <span className="px-2.5 py-1 bg-bg-raised text-[11px] rounded border border-border-default text-text-muted">1.c4 — English</span>
          </div>
        </div>
      ) : currentOpening ? (
        <div className="flex flex-col space-y-3">
          {/* ECO Badge */}
          <span className="inline-flex self-start px-2 py-0.5 bg-gold-dim text-gold border border-gold-border text-[10px] font-bold uppercase tracking-wider rounded">
            {currentOpening.eco}
          </span>
          
          {/* Opening Name */}
          <h4 className="text-sm font-semibold text-text-primary">{currentOpening.name}</h4>
          
          {/* Description */}
          <p className="text-xs text-text-secondary leading-relaxed">
            {currentOpening.description}
          </p>
          
          {/* In Theory Badge */}
          <div className="flex items-center gap-2 mt-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#1a2a1a] text-green border border-[#4caf5033] text-[10px] font-medium rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-green"></span>
              In Theory
            </span>
            <span className="text-[10px] text-text-muted">
              {currentOpening.moves.split(' ').length} book moves
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col justify-center space-y-3 h-full">
          <h4 className="text-sm font-medium text-text-secondary italic">Out of Opening Theory</h4>
          <div className="flex items-center">
            <span className="px-2.5 py-1 bg-bg-hover text-text-muted border border-border-default text-[10px] font-medium rounded">
              Custom Position
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
