import { useState, useEffect, useRef, useCallback } from 'react';

export interface StockfishEvaluation {
  type: 'cp' | 'mate';
  value: number;
}

export interface StockfishLine {
  depth: number;
  evaluation: StockfishEvaluation;
  bestMove: string;
  ponder?: string;
  pv: string[];
}

export function useStockfish() {
  const [isReady, setIsReady] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentLine, setCurrentLine] = useState<StockfishLine | null>(null);
  const [bestMove, setBestMove] = useState<string | null>(null);
  const stockfishRef = useRef<Worker | null>(null);

  // Initialize Stockfish
  useEffect(() => {
    // Use local Stockfish.js from public folder
    const stockfishWorker = new Worker('/stockfish.js');
    stockfishRef.current = stockfishWorker;

    stockfishWorker.onmessage = (e) => {
      const message = e.data;
      
      if (message === 'readyok') {
        setIsReady(true);
      }
      
      // Parse info lines
      if (typeof message === 'string' && message.startsWith('info')) {
        const parts = message.split(' ');
        const info: any = {};
        
        for (let i = 0; i < parts.length; i++) {
          if (parts[i] === 'depth') info.depth = parseInt(parts[i + 1]);
          if (parts[i] === 'score') {
            info.scoreType = parts[i + 1];
            info.scoreValue = parseInt(parts[i + 2]);
          }
          if (parts[i] === 'pv') {
            info.pv = parts.slice(i + 1);
          }
          if (parts[i] === 'multipv') {
            info.multipv = parseInt(parts[i + 1]);
          }
        }
        
        if (info.depth && info.scoreType) {
          const evaluation: StockfishEvaluation = {
            type: info.scoreType,
            value: info.scoreValue
          };
          
          const line: StockfishLine = {
            depth: info.depth,
            evaluation,
            bestMove: info.pv?.[0] || '',
            pv: info.pv || []
          };
          
          setCurrentLine(line);
        }
      }
      
      // Parse bestmove
      if (typeof message === 'string' && message.startsWith('bestmove')) {
        const parts = message.split(' ');
        if (parts[1]) {
          setBestMove(parts[1]);
          setIsAnalyzing(false);
        }
      }
    };

    // Initialize UCI mode
    stockfishWorker.postMessage('uci');
    
    // Set options for NNUE
    stockfishWorker.postMessage('setoption name Use NNUE value true');
    stockfishWorker.postMessage('isready');

    return () => {
      stockfishWorker.terminate();
    };
  }, []);

  const analyzePosition = useCallback((fen: string, depth: number = 20) => {
    if (!stockfishRef.current || !isReady) return;
    
    setIsAnalyzing(true);
    setBestMove(null);
    setCurrentLine(null);
    
    stockfishRef.current.postMessage('stop');
    stockfishRef.current.postMessage(`position fen ${fen}`);
    stockfishRef.current.postMessage(`go depth ${depth}`);
  }, [isReady]);

  const stopAnalysis = useCallback(() => {
    if (!stockfishRef.current) return;
    
    stockfishRef.current.postMessage('stop');
    setIsAnalyzing(false);
  }, []);

  const getBestMove = useCallback((fen: string, movetime: number = 1000) => {
    if (!stockfishRef.current || !isReady) return;
    
    setIsAnalyzing(true);
    setBestMove(null);
    
    stockfishRef.current.postMessage('stop');
    stockfishRef.current.postMessage(`position fen ${fen}`);
    stockfishRef.current.postMessage(`go movetime ${movetime}`);
  }, [isReady]);

  return {
    isReady,
    isAnalyzing,
    currentLine,
    bestMove,
    analyzePosition,
    stopAnalysis,
    getBestMove
  };
}
