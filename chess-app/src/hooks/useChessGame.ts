import { useState, useCallback } from 'react';
import { Chess, Move } from 'chess.js';
import type { MoveHistoryItem, GameStatus } from '../types/chess';

export function useChessGame() {
  const [chess] = useState(new Chess());
  const [position, setPosition] = useState(chess.fen());
  const [moveHistory, setMoveHistory] = useState<MoveHistoryItem[]>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>({
    turn: 'w',
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    isDraw: false,
    isGameOver: false
  });
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [legalMoves, setLegalMoves] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string, to: string } | null>(null);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1);
  const [boardOrientation, setBoardOrientation] = useState<'white' | 'black'>('white');

  const updateState = useCallback(() => {
    setPosition(chess.fen());
    setGameStatus({
      turn: chess.turn(),
      isCheck: chess.inCheck(),
      isCheckmate: chess.isCheckmate(),
      isStalemate: chess.isStalemate(),
      isDraw: chess.isDraw(),
      isGameOver: chess.isGameOver()
    });
    
    const history = chess.history({ verbose: true }) as Move[];
    const parsedHistory: MoveHistoryItem[] = history.map((move, i) => {
      // Create a temporary chess instance to get the fen after this move
      const tempChess = new Chess();
      for (let j = 0; j <= i; j++) {
        tempChess.move(history[j]);
      }
      return {
        san: move.san,
        fen: tempChess.fen(),
        moveNumber: Math.floor(i / 2) + 1,
        color: move.color
      };
    });
    
    setMoveHistory(parsedHistory);
    setCurrentMoveIndex(parsedHistory.length - 1);
    
    if (history.length > 0) {
      const last = history[history.length - 1];
      setLastMove({ from: last.from, to: last.to });
    } else {
      setLastMove(null);
    }
  }, [chess]);

  const makeMoveCallback = useCallback((moveStr: string | { from: string, to: string, promotion?: string }): boolean => {
    try {
      const result = chess.move(moveStr);
      if (result) {
        updateState();
        return true;
      }
    } catch (e) {
      return false;
    }
    return false;
  }, [chess, updateState]);

  const onPieceDrop = useCallback((sourceSquare: string, targetSquare: string): boolean => {
    // Cannot move if not at the latest move
    if (currentMoveIndex !== moveHistory.length - 1 && moveHistory.length > 0) {
      return false;
    }

    const move = {
      from: sourceSquare,
      to: targetSquare,
      promotion: 'q' // always promote to queen for simplicity
    };
    
    const success = makeMoveCallback(move);
    setSelectedSquare(null);
    setLegalMoves([]);
    return success;
  }, [currentMoveIndex, moveHistory, makeMoveCallback]);

  const onSquareClick = useCallback((square: string) => {
    // Cannot move if not at the latest move
    if (currentMoveIndex !== moveHistory.length - 1 && moveHistory.length > 0) {
      return;
    }

    if (selectedSquare === null) {
      const moves = chess.moves({ square: square as import('chess.js').Square, verbose: true }) as Move[];
      if (moves.length > 0) {
        setSelectedSquare(square);
        setLegalMoves(moves.map(m => m.to));
      }
    } else {
      const move = {
        from: selectedSquare,
        to: square,
        promotion: 'q'
      };
      
      const success = makeMoveCallback(move);
      if (!success) {
        // if click another valid piece, select it instead
        const moves = chess.moves({ square: square as import('chess.js').Square, verbose: true }) as Move[];
        if (moves.length > 0) {
          setSelectedSquare(square);
          setLegalMoves(moves.map(m => m.to));
        } else {
          setSelectedSquare(null);
          setLegalMoves([]);
        }
      } else {
        setSelectedSquare(null);
        setLegalMoves([]);
      }
    }
  }, [chess, selectedSquare, currentMoveIndex, moveHistory, makeMoveCallback]);

  const resetGame = useCallback(() => {
    chess.reset();
    updateState();
    setSelectedSquare(null);
    setLegalMoves([]);
  }, [chess, updateState]);

  const flipBoard = useCallback(() => {
    setBoardOrientation(prev => prev === 'white' ? 'black' : 'white');
  }, []);

  const goToMove = useCallback((index: number) => {
    if (index >= -1 && index < moveHistory.length) {
      setCurrentMoveIndex(index);
      if (index === -1) {
        setPosition('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
      } else {
        setPosition(moveHistory[index].fen);
      }
    }
  }, [moveHistory]);

  const goBack = useCallback(() => {
    if (currentMoveIndex > -1) {
      goToMove(currentMoveIndex - 1);
    }
  }, [currentMoveIndex, goToMove]);

  const goForward = useCallback(() => {
    if (currentMoveIndex < moveHistory.length - 1) {
      goToMove(currentMoveIndex + 1);
    }
  }, [currentMoveIndex, moveHistory, goToMove]);

  return {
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
  };
}
