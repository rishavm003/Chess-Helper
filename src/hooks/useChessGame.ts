import { useState, useCallback, useEffect, useRef } from 'react';
import { Chess, Move } from 'chess.js';
import type { MoveHistoryItem, GameStatus } from '../types/chess';
import { detectOpening } from '../data/openings';
import type { Opening } from '../data/openings';
import { checkEngineHealth, analyzePosition } from '../lib/stockfish';

export interface StockfishEval {
  eval_num: number;
  eval_str: string;
  best_move_san: string | null;
  pv: string[];
  depth: number;
  is_mate: boolean;
  mate_in: number | null;
}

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
  const [currentOpening, setCurrentOpening] = useState<Opening | null>(null);
  const [whiteTime, setWhiteTime] = useState(600); // 10 minutes in seconds
  const [blackTime, setBlackTime] = useState(600);
  const [timerActive, setTimerActive] = useState(false);
  const [activeTimer, setActiveTimer] = useState<'white' | 'black'>('white');
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    timerIntervalRef.current = setInterval(() => {
      setWhiteTime(prev => activeTimer === 'white' ? Math.max(0, prev - 1) : prev);
      setBlackTime(prev => activeTimer === 'black' ? Math.max(0, prev - 1) : prev);
    }, 1000);
  }, [activeTimer, stopTimer]);

  useEffect(() => {
    if (timerActive && !gameStatus.isGameOver) {
      startTimer();
    } else {
      stopTimer();
    }
    return () => stopTimer();
  }, [timerActive, activeTimer, gameStatus.isGameOver, startTimer, stopTimer]);
  
  const [stockfishEval, setStockfishEval] = useState<StockfishEval | null>(null);
  const [engineOnline, setEngineOnline] = useState<boolean>(false);

  useEffect(() => {
    checkEngineHealth().then(isOnline => {
      setEngineOnline(isOnline);
    });
  }, []);

  const evaluatePosition = useCallback(async () => {
    if (engineOnline) {
      try {
        const analysis = await analyzePosition(chess.fen(), 14);
        setStockfishEval(analysis);
      } catch (err) {
        console.error('Engine analysis error', err);
      }
    }
  }, [chess, engineOnline]);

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

    setCurrentOpening(detectOpening(chess.history()));
    evaluatePosition();
  }, [chess, evaluatePosition]);

  const makeMoveCallback = useCallback((moveStr: string | { from: string, to: string, promotion?: string }): boolean => {
    try {
      const result = chess.move(moveStr);
      if (result) {
        updateState();
        // Start timer on first move
        if (!timerActive && moveHistory.length === 0) {
          setTimerActive(true);
        }
        // Switch timer after move
        setActiveTimer((prev: 'white' | 'black') => prev === 'white' ? 'black' : 'white');
        return true;
      }
    } catch (e) {
      return false;
    }
    return false;
  }, [chess, updateState, timerActive, moveHistory.length]);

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
    setCurrentOpening(null);
    setWhiteTime(600);
    setBlackTime(600);
    setTimerActive(false);
    setActiveTimer('white');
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
    whiteTime,
    blackTime,
    timerActive,
    activeTimer,
    onPieceDrop,
    onSquareClick,
    resetGame,
    flipBoard,
    goToMove,
    goBack,
    goForward,
    evaluation: stockfishEval ? (stockfishEval.is_mate ? (stockfishEval.mate_in! > 0 ? 100 : -100) : stockfishEval.eval_num) : 0,
    stockfishEval,
    engineOnline,
    currentOpening
  };
}
