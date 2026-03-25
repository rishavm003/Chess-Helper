import { useMemo } from 'react';
import { ChessBoard } from './components/ChessBoard';
import { StatusBar } from './components/StatusBar';
import { MoveHistory } from './components/MoveHistory';
import { useChessGame } from './hooks/useChessGame';
import { RotateCcw, ArrowUpDown } from 'lucide-react';

function App() {
  const {
    chess,
    position,
    moveHistory,
    gameStatus,
    selectedSquare,
    legalMoves,
    lastMove,
    currentMoveIndex,
    boardOrientation,
    onPieceDrop,
    onSquareClick,
    resetGame,
    flipBoard,
    goToMove,
    goBack,
    goForward
  } = useChessGame();

  // Find King square for check highlight
  const kingSquare = useMemo(() => {
    if (!gameStatus.isCheck) return null;
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.type === 'k' && piece.color === gameStatus.turn) {
          return piece.square;
        }
      }
    }
    return null;
  }, [chess, gameStatus.isCheck, gameStatus.turn]);

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary p-4 md:p-8 flex items-center justify-center font-sans">
      <div className="w-full max-w-6xl mx-auto flex flex-col items-center">
        
        {/* Top Navbar */}
        <header className="mb-8 w-full text-center">
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-accent-gold tracking-widest uppercase">
            ♟ Chess Helper
          </h1>
        </header>

        {/* Main Layout */}
        <div className="w-full flex flex-col lg:flex-row gap-8 items-start justify-center">
          
          {/* Left Column (Board + Status) */}
          <div className="w-full lg:w-[60%] flex flex-col items-center md:items-end">
            <div className="w-full max-w-[560px]">
              <StatusBar gameStatus={gameStatus} />
              
              <ChessBoard 
                position={position}
                boardOrientation={boardOrientation}
                onPieceDrop={onPieceDrop}
                onSquareClick={onSquareClick}
                selectedSquare={selectedSquare}
                legalMoves={legalMoves}
                lastMove={lastMove}
                isCheck={gameStatus.isCheck}
                kingSquare={kingSquare}
              />
              
              {/* Board Controls */}
              <div className="flex justify-center md:justify-between items-center mt-6 w-full gap-4">
                <button 
                  onClick={resetGame}
                  className="flex-1 flex justify-center items-center space-x-2 py-3 px-6 bg-bg-secondary hover:bg-bg-tertiary border border-accent-gold text-accent-gold font-heading rounded transition-all shadow hover:shadow-accent-gold/20"
                >
                  <RotateCcw size={18} />
                  <span>New Game</span>
                </button>
                <button 
                  onClick={flipBoard}
                  className="flex-1 flex justify-center items-center space-x-2 py-3 px-6 bg-bg-secondary hover:bg-bg-tertiary border border-accent-gold text-accent-gold font-heading rounded transition-all shadow hover:shadow-accent-gold/20"
                >
                  <ArrowUpDown size={18} />
                  <span>Flip Board</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column (Move History) */}
          <div className="w-full lg:w-[40%] h-[500px] lg:h-[650px]">
            <MoveHistory 
              moveHistory={moveHistory}
              currentMoveIndex={currentMoveIndex}
              onGoToMove={goToMove}
              onGoBack={goBack}
              onGoForward={goForward}
            />
          </div>
          
        </div>
      </div>
    </div>
  );
}

export default App;
