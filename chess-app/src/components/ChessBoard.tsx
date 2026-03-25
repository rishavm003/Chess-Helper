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
  kingSquare
}) => {
  const customSquareStyles = useMemo(() => {
    const styles: Record<string, React.CSSProperties> = {};
    
    // Highlight last move
    if (lastMove) {
      styles[lastMove.from] = { backgroundColor: '#ffff0033' };
      styles[lastMove.to] = { backgroundColor: '#ffff0033' };
    }
    
    // Highlight selected square
    if (selectedSquare) {
      styles[selectedSquare] = { backgroundColor: '#0099ff44' };
    }
    
    // Highlight king if in check
    if (isCheck && kingSquare) {
      styles[kingSquare] = { backgroundColor: '#ff000066' };
    }
    
    // Highlight legal moves
    legalMoves.forEach(sq => {
      styles[sq] = {
        ...styles[sq],
        background: 'radial-gradient(circle, #00ff0066 25%, transparent 25%)'
      };
    });
    
    return styles;
  }, [selectedSquare, legalMoves, lastMove, isCheck, kingSquare]);

  return (
    <div className="w-full max-w-[560px] mx-auto shadow-2xl rounded-sm overflow-hidden border-2 border-accent-gold-light/20">
      <Chessboard 
        {...({
          position,
          boardOrientation,
          onPieceDrop,
          onSquareClick,
          customSquareStyles,
          customDarkSquareStyle: { backgroundColor: '#b58863' },
          customLightSquareStyle: { backgroundColor: '#f0d9b5' },
          animationDuration: 200
        } as any)}
      />
    </div>
  );
};
