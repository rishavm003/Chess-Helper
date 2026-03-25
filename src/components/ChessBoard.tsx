import { useMemo } from 'react';
import { Chessboard } from 'react-chessboard';

interface ChessBoardProps {
  position: string;
  boardOrientation: 'white' | 'black';
  onPieceDrop: (sourceSquare: string, targetSquare: string) => boolean;
  onSquareClick: (square: string) => void;
  selectedSquare: string | null;
  legalMoves: string[];
  lastMove: { from: string, to: string } | null;
  isCheck: boolean;
  kingSquare: string | null;
  customDarkSquareStyle?: React.CSSProperties;
  customLightSquareStyle?: React.CSSProperties;
  showCoordinates?: boolean;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  position,
  boardOrientation,
  onPieceDrop,
  onSquareClick,
  selectedSquare,
  legalMoves,
  lastMove,
  isCheck,
  kingSquare,
  customDarkSquareStyle,
  customLightSquareStyle,
  showCoordinates = true
}) => {
  const customSquareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};
    
    // Highlight last move
    if (lastMove) {
      styles[lastMove.from] = { backgroundColor: 'rgba(255,215,0,0.35)' };
      styles[lastMove.to] = { backgroundColor: 'rgba(255,215,0,0.35)' };
    }
    
    // Highlight selected square
    if (selectedSquare) {
      styles[selectedSquare] = { backgroundColor: '#7fc97f88' };
    }
    
    // Highlight king if in check
    if (isCheck && kingSquare) {
      styles[kingSquare] = { backgroundColor: 'rgba(231,76,60,0.6)' };
    }
    
    // Highlight legal moves
    legalMoves.forEach(sq => {
      styles[sq] = {
        ...styles[sq],
        background: 'radial-gradient(circle, rgba(0,0,0,0.25) 25%, transparent 25%)'
      };
    });
    
    return styles;
  }, [selectedSquare, legalMoves, lastMove, isCheck, kingSquare]);

  return (
    <div className="w-full max-w-[560px] mx-auto overflow-hidden" style={{ borderRadius: '0 6px 6px 0', border: '2px solid var(--gold-border)' }}>
      <Chessboard 
        {...({
          position,
          boardOrientation,
          onPieceDrop,
          onSquareClick,
          customSquareStyles,
          customDarkSquareStyle: customDarkSquareStyle || { backgroundColor: 'var(--board-dark)' },
          customLightSquareStyle: customLightSquareStyle || { backgroundColor: 'var(--board-light)' },
          animationDuration: 200,
          showNotation: showCoordinates
        } as any)}
      />
    </div>
  );
};
