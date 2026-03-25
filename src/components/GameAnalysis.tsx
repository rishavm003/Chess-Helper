import React, { useState } from 'react';
import Anthropic from '@anthropic-ai/sdk';
import toast from 'react-hot-toast';
import { GameAnalysisResult, MoveClassification } from '../types/chess';
import { Target, AlertTriangle, AlertCircle, HelpCircle, Loader2 } from 'lucide-react';

interface GameAnalysisProps {
  onLoadPGN: (pgn: string) => void;
  currentPGN: string;
}

export const GameAnalysis: React.FC<GameAnalysisProps> = ({ onLoadPGN, currentPGN }) => {
  const [pgnInput, setPgnInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<GameAnalysisResult | null>(null);

  const handleLoadCurrent = () => {
    setPgnInput(currentPGN);
  };

  const analyzeGame = async () => {
    if (!pgnInput.trim()) {
      toast.error('Please enter a PGN to analyze');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);
    let apiKey = '';
    
    try {
      apiKey = (import.meta as any).env.VITE_ANTHROPIC_API_KEY || '';
    } catch {
      // ignore
    }

    if (!apiKey) {
      toast.error('Anthropic API key is missing. Add VITE_ANTHROPIC_API_KEY to .env');
      setIsAnalyzing(false);
      return;
    }

    try {
      const client = new Anthropic({
        apiKey,
        dangerouslyAllowBrowser: true
      });

      const schema = `
{
  "analyzedMoves": [
    {
      "moveNumber": 1,
      "move": "e4",
      "color": "w",
      "classification": "best",
      "comment": "Controls the center",
      "evalBefore": 0,
      "evalAfter": 0.3
    }
  ],
  "accuracy": { "white": 87, "black": 72 },
  "blunders": { "white": 0, "black": 2 },
  "mistakes": { "white": 1, "black": 1 },
  "inaccuracies": { "white": 2, "black": 3 },
  "bestMoment": "White's 15.Rxe5! was a brilliant exchange sacrifice",
  "worstMoment": "Black's 18...Qd6?? allowed a back rank checkmate",
  "summary": "A tightly contested game..."
}`;

      const response = await client.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4000,
        temperature: 0,
        system: "You are a chess grandmaster analyzing a game. Analyze each move and classify it as best/good/inaccuracy/mistake/blunder. Return ONLY valid JSON matching the exact schema provided. No extra text.",
        messages: [{
          role: 'user',
          content: `Analyze this chess game PGN and provide the analysis matching this JSON schema:\n${schema}\n\nPGN:\n${pgnInput}`
        }]
      });

      const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('');
      
      // Clean markdown formatting if Claude returned it
      const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanedText) as GameAnalysisResult;
      
      setAnalysisResult(parsed);
      toast.success('Analysis complete!');
    } catch (error) {
      console.error(error);
      toast.error('Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getBadgeColor = (classification: MoveClassification) => {
    switch (classification) {
      case 'best': return 'bg-success/20 text-success border-success/30';
      case 'good': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'inaccuracy': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'mistake': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'blunder': return 'bg-danger/20 text-danger border-danger/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getBadgeIcon = (classification: MoveClassification) => {
    switch (classification) {
      case 'best': return '🟢 Best';
      case 'good': return '🔵 Good';
      case 'inaccuracy': return '🟡 ?! Inaccuracy';
      case 'mistake': return '🟠 ? Mistake';
      case 'blunder': return '🔴 ?? Blunder';
      default: return '';
    }
  };

  // Group moves into pairs
  const movePairs = [];
  if (analysisResult?.analyzedMoves) {
    const moves = analysisResult.analyzedMoves;
    for (let i = 0; i < moves.length; i += 2) {
      movePairs.push({
        white: moves[i],
        black: i + 1 < moves.length ? moves[i + 1] : null,
      });
    }
  }

  return (
    <div className="flex flex-col h-full bg-bg-surface overflow-hidden">
      
      {/* PGN INPUT SECTION */}
      <div className="p-4 border-b border-border-subtle">
        <h2 className="text-sm font-semibold text-gold mb-3 uppercase tracking-wider">Game Analysis</h2>
        
        <textarea
          value={pgnInput}
          onChange={(e) => setPgnInput(e.target.value)}
          placeholder="Paste game PGN here..."
          className="w-full h-24 bg-bg-raised border border-border-default rounded-md p-3 text-xs font-mono text-text-primary focus:outline-none focus:border-gold resize-none"
        />
        <div className="flex justify-between items-center mt-2 text-[10px] text-text-muted">
          <span>{pgnInput.length} chars</span>
          <div className="flex gap-3">
            <button onClick={handleLoadCurrent} className="hover:text-gold transition-colors">
              Load Current Game
            </button>
            <button onClick={() => { onLoadPGN(pgnInput); toast.success('PGN Loaded'); }} className="hover:text-gold transition-colors">
              Preview on Board
            </button>
          </div>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            onClick={analyzeGame}
            disabled={isAnalyzing || !pgnInput.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-gold text-[#0d0d0d] text-xs font-semibold rounded hover:bg-gold-light disabled:opacity-50 transition-colors"
          >
            {isAnalyzing ? <><Loader2 size={14} className="animate-spin" /> Analyzing...</> : 'Analyze Game'}
          </button>
        </div>
      </div>

      {/* LOADING STATE */}
      {isAnalyzing && (
        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          <Loader2 size={40} className="text-gold animate-spin" />
          <h3 className="text-sm text-text-primary">Analyzing your game...</h3>
          <p className="text-[11px] text-text-muted">Evaluating tactics and positional play</p>
        </div>
      )}

      {/* ANALYSIS RESULTS */}
      {!isAnalyzing && analysisResult && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          
          {/* Accuracy Cards */}
          <div className="grid grid-cols-4 gap-2">
            <div className="bg-bg-raised p-3 rounded border border-border-default text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <div className="w-3 h-3 rounded-full bg-white border border-gray-400" />
                <span className="text-[10px] text-text-muted uppercase">White Acc</span>
              </div>
              <span className="text-xl font-mono font-bold text-text-primary">{analysisResult.accuracy.white}%</span>
            </div>
            
            <div className="bg-bg-raised p-3 rounded border border-border-default text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <div className="w-3 h-3 rounded-full bg-black border border-gray-600" />
                <span className="text-[10px] text-text-muted uppercase">Black Acc</span>
              </div>
              <span className="text-xl font-mono font-bold text-text-primary">{analysisResult.accuracy.black}%</span>
            </div>

            <div className="bg-red/10 p-3 rounded border border-red/20 text-center">
              <div className="flex items-center justify-center gap-1 mb-1 text-red">
                <AlertCircle size={14} />
                <span className="text-[10px] uppercase">Blunders</span>
              </div>
              <div className="flex justify-center gap-2 text-lg font-bold">
                <span className="text-white">{analysisResult.blunders.white}</span>
                <span className="text-text-muted">-</span>
                <span className="text-gray-400">{analysisResult.blunders.black}</span>
              </div>
            </div>

            <div className="bg-orange-500/10 p-3 rounded border border-orange-500/20 text-center">
              <div className="flex items-center justify-center gap-1 mb-1 text-orange-400">
                <AlertTriangle size={14} />
                <span className="text-[10px] uppercase">Mistakes</span>
              </div>
              <div className="flex justify-center gap-2 text-lg font-bold">
                <span className="text-white">{analysisResult.mistakes.white}</span>
                <span className="text-text-muted">-</span>
                <span className="text-gray-400">{analysisResult.mistakes.black}</span>
              </div>
            </div>
          </div>

          {/* Game Summary */}
          <div className="bg-bg-raised p-3 rounded border-l-2 border-gold">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-1">Game Summary</h3>
            <p className="text-xs text-text-primary leading-relaxed">{analysisResult.summary}</p>
            
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div className="bg-green/5 border border-green/20 p-2 rounded">
                <div className="flex items-center gap-1 text-green mb-1">
                  <Target size={12} />
                  <span className="text-[9px] font-bold uppercase">Best Moment</span>
                </div>
                <p className="text-[11px] text-text-primary">{analysisResult.bestMoment}</p>
              </div>
              
              <div className="bg-red/5 border border-red/20 p-2 rounded">
                <div className="flex items-center gap-1 text-red mb-1">
                  <AlertCircle size={12} />
                  <span className="text-[9px] font-bold uppercase">Critical Error</span>
                </div>
                <p className="text-[11px] text-text-primary">{analysisResult.worstMoment}</p>
              </div>
            </div>
          </div>

          {/* Annotated Moves */}
          <div>
            <h3 className="text-xs font-semibold text-gold mb-2 pb-1 border-b border-border-subtle">Annotated Moves</h3>
            <div className="space-y-2">
              {movePairs.map((pair, idx) => (
                <div key={idx} className="pb-2 border-b border-border-subtle/50 last:border-0">
                  <div className="text-[10px] text-text-muted font-mono mb-1">{pair.white.moveNumber}.</div>
                  
                  <div className="grid grid-cols-2 gap-2 ml-2">
                    {/* White Move */}
                    <div className="bg-bg-raised rounded p-2">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm font-bold">{pair.white.move}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] border ${getBadgeColor(pair.white.classification)}`}>
                          {getBadgeIcon(pair.white.classification)}
                        </span>
                        <span className="text-[9px] text-text-muted ml-auto">
                          {pair.white.evalAfter.toFixed(1)}
                        </span>
                      </div>
                      <p className="text-[10px] text-text-secondary">{pair.white.comment}</p>
                    </div>

                    {/* Black Move */}
                    {pair.black && (
                      <div className="bg-bg-raised rounded p-2">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-sm font-bold">{pair.black.move}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] border ${getBadgeColor(pair.black.classification)}`}>
                            {getBadgeIcon(pair.black.classification)}
                          </span>
                          <span className="text-[9px] text-text-muted ml-auto">
                            {pair.black.evalAfter.toFixed(1)}
                          </span>
                        </div>
                        <p className="text-[10px] text-text-secondary">{pair.black.comment}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
      
      {/* Empty State */}
      {!isAnalyzing && !analysisResult && (
        <div className="flex-1 flex flex-col items-center justify-center text-text-muted p-8">
          <span className="text-6xl mb-3 opacity-30">♟</span>
          <p className="text-xs">Load a PGN to analyze the game with AI</p>
        </div>
      )}
    </div>
  );
};
