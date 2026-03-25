import { useEffect, useState } from 'react';
import { Cpu, Play, Square, BarChart3, Target, Zap } from 'lucide-react';
import { useStockfish } from '../hooks/useStockfish';

interface StockfishPanelProps {
  fen: string;
  onBestMove?: (move: string) => void;
}

export function StockfishPanel({ fen, onBestMove }: StockfishPanelProps) {
  const { isReady, isAnalyzing, currentLine, bestMove, analyzePosition, stopAnalysis, getBestMove } = useStockfish();
  const [depth, setDepth] = useState(20);
  const [analysisMode, setAnalysisMode] = useState<'continuous' | 'single'>('continuous');

  useEffect(() => {
    if (isReady && fen && analysisMode === 'continuous') {
      analyzePosition(fen, depth);
    }
  }, [fen, isReady, analysisMode, depth, analyzePosition]);

  const handleGetBestMove = () => {
    if (isReady && fen) {
      getBestMove(fen, 2000);
    }
  };

  const formatEvaluation = (line: typeof currentLine) => {
    if (!line) return '0.0';
    
    const { type, value } = line.evaluation;
    if (type === 'mate') {
      return `M${Math.abs(value)}`;
    }
    
    const pawns = value / 100;
    return pawns > 0 ? `+${pawns.toFixed(2)}` : pawns.toFixed(2);
  };

  const getWinningSide = () => {
    if (!currentLine) return 'equal';
    const { type, value } = currentLine.evaluation;
    if (type === 'mate') {
      return value > 0 ? 'white' : 'black';
    }
    if (value > 100) return 'white';
    if (value < -100) return 'black';
    return 'equal';
  };

  const formatPV = (pv: string[]) => {
    return pv.slice(0, 5).map((move, i) => (
      <span key={i} className="font-mono text-gold">{move} </span>
    ));
  };

  return (
    <div className="flex flex-col h-full bg-bg-surface overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-border-subtle">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Cpu size={16} className="text-gold" />
            <h2 className="text-sm font-semibold text-gold uppercase tracking-wider">Stockfish 16</h2>
          </div>
          <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${isReady ? 'bg-green' : 'bg-orange-400'} animate-pulse`} />
            <span className="text-[10px] text-text-muted">
              {isReady ? 'Ready' : 'Loading...'}
            </span>
          </div>
        </div>

        {/* Evaluation Display */}
        {currentLine && (
          <div className="bg-bg-raised border border-border-default rounded-lg p-3 mb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-text-muted uppercase tracking-wider">Evaluation</span>
              <span className="text-[10px] text-text-muted">Depth {currentLine.depth}</span>
            </div>
            <div className={`text-2xl font-mono font-bold ${
              getWinningSide() === 'white' ? 'text-green' : 
              getWinningSide() === 'black' ? 'text-red' : 'text-text-primary'
            }`}>
              {formatEvaluation(currentLine)}
            </div>
            <div className="mt-2 text-[11px] text-text-secondary leading-relaxed">
              {formatPV(currentLine.pv)}
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setAnalysisMode(analysisMode === 'continuous' ? 'single' : 'continuous')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-medium transition-colors ${
              analysisMode === 'continuous' 
                ? 'bg-gold text-[#0d0d0d]' 
                : 'bg-bg-raised border border-border-default text-text-secondary hover:border-gold'
            }`}
            disabled={!isReady}
          >
            <BarChart3 size={12} />
            {analysisMode === 'continuous' ? 'Auto' : 'Manual'}
          </button>
          
          <button
            onClick={isAnalyzing ? stopAnalysis : () => analyzePosition(fen, depth)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-medium transition-colors ${
              isAnalyzing 
                ? 'bg-red/20 text-red border border-red/30' 
                : 'bg-bg-raised border border-border-default text-text-secondary hover:border-gold'
            }`}
            disabled={!isReady}
          >
            {isAnalyzing ? <Square size={12} /> : <Play size={12} />}
            {isAnalyzing ? 'Stop' : 'Analyze'}
          </button>

          <button
            onClick={handleGetBestMove}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded text-[11px] font-medium bg-bg-raised border border-border-default text-text-secondary hover:border-gold hover:text-gold transition-colors"
            disabled={!isReady || isAnalyzing}
          >
            <Target size={12} />
            Best Move
          </button>
        </div>

        {/* Depth Slider */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-[10px] text-text-muted mb-1">
            <span>Depth</span>
            <span className="font-mono text-gold">{depth}</span>
          </div>
          <input
            type="range"
            min="10"
            max="30"
            value={depth}
            onChange={(e) => setDepth(parseInt(e.target.value))}
            className="w-full h-1 bg-bg-raised rounded-lg appearance-none cursor-pointer accent-gold"
            disabled={!isReady}
          />
        </div>
      </div>

      {/* Best Move Display */}
      {bestMove && (
        <div className="p-3 border-b border-border-subtle">
          <div className="flex items-center gap-2 mb-2">
            <Zap size={12} className="text-gold" />
            <span className="text-[10px] text-gold uppercase tracking-wider">Best Move</span>
          </div>
          <div className="flex items-center justify-between bg-bg-raised border border-gold/30 rounded-lg p-3">
            <span className="font-mono text-lg text-gold font-bold">{bestMove}</span>
            {onBestMove && (
              <button
                onClick={() => onBestMove(bestMove)}
                className="px-3 py-1 bg-gold text-[#0d0d0d] text-[11px] font-semibold rounded hover:bg-gold-light transition-colors"
              >
                Play
              </button>
            )}
          </div>
        </div>
      )}

      {/* Info */}
      <div className="flex-1 p-3">
        <div className="text-[10px] text-text-muted leading-relaxed">
          <p className="mb-2">
            <strong className="text-text-secondary">Stockfish 16</strong> is one of the strongest chess engines available.
          </p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Click <span className="text-gold">Analyze</span> for continuous evaluation</li>
            <li>Click <span className="text-gold">Best Move</span> to get the engine's top recommendation</li>
            <li>Adjust depth for more/less calculation time</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
