import { useMemo, useState, useEffect, useRef } from 'react';
import { Toaster } from 'react-hot-toast';
import { ChessBoard } from './components/ChessBoard';
import { StatusBar } from './components/StatusBar';
import { MoveHistory } from './components/MoveHistory';
import { EvaluationBar } from './components/EvaluationBar';
import { OpeningExplorer } from './components/OpeningExplorer';
import { GameAnalysis } from './components/GameAnalysis';
import { SettingsPanel } from './components/SettingsPanel';
import { useChessGame } from './hooks/useChessGame';
import { useSettings } from './hooks/useSettings';
import { triggerCheckmate } from './components/ConfettiEffect';
import { Settings as SettingsIcon, HelpCircle, Sun, Moon } from 'lucide-react';
import { Chess } from 'chess.js';

import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');
const geminiModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

// AI Coach Tab Component
const AICoachTab = ({ fen, pgn, stockfishEval }: { fen?: string; pgn?: string; stockfishEval?: any }) => {
  const [messages, setMessages] = useState<{ type: string; text: string; time: string }[]>([
    { type: 'ai', text: "Welcome to Chess Helper! I'm your AI coach powered by Gemini. Ask me anything about your position.", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [tokenCount, setTokenCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (overrideText?: string) => {
    const text = overrideText ?? input;
    if (!text.trim() || isTyping) return;

    const userMsg = { type: 'user', text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      let engineContext = '';
      if (stockfishEval) {
        if (stockfishEval.is_mate) {
          engineContext = `Stockfish evaluates this as a forced mate in ${Math.abs(stockfishEval.mate_in)}. `;
        } else {
          engineContext = `Stockfish evaluation is ${stockfishEval.eval_str}. `;
        }
        if (stockfishEval.best_move_san) {
          engineContext += `Stockfish's recommended best move is ${stockfishEval.best_move_san}. `;
        }
      }

      const systemContext = `You are an expert chess coach AI. The current board position FEN is: ${fen || 'starting position'}. Move history (PGN): ${pgn || 'no moves yet'}. ${engineContext} Take this engine evaluation into account. Analyze the position concisely and helpfully.`;
      
      const result = await geminiModel.generateContent(`${systemContext}\n\nUser: ${text}`);
      const response = result.response.text();
      const usage = result.response.usageMetadata?.totalTokenCount ?? 0;
      setTokenCount(c => c + usage);
      setMessages(prev => [...prev, { type: 'ai', text: response, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    } catch (err: any) {
      // Fallback if model string fails: Suggest user to verify their API key model availability
      setMessages(prev => [...prev, { type: 'ai', text: `⚠️ API Error: ${err?.message || 'Failed to reach Gemini.'}\n(Your API key may not support the current model version. Try creating a new key from Google AI Studio.)`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="tab-content flex flex-col h-full relative">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border-subtle bg-bg-surface z-10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[var(--green)] animate-pulse"></div>
          <span className="text-[10px] text-[var(--green)] font-mono">gemini-1.5</span>
        </div>
        <span className="text-[10px] text-text-muted font-mono">{tokenCount.toLocaleString()} tokens</span>
      </div>
      
      {/* Engine Line Preview */}
      {stockfishEval?.pv && stockfishEval.pv.length > 0 && (
        <div className="px-3 py-2 border-b border-border-subtle bg-[#1a1c1a]">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">Engine Line</span>
            <span className="text-[10px] text-text-muted font-mono">Depth {stockfishEval.depth} • {stockfishEval.is_mate ? `M${stockfishEval.mate_in}` : stockfishEval.eval_str}</span>
          </div>
          <div className="flex overflow-x-auto gap-2 pb-1 hide-scrollbar">
            {stockfishEval.pv.map((move: string, i: number) => (
              <span key={i} className="text-xs text-[#c8d8c0] font-mono whitespace-nowrap bg-[#242b24] px-1.5 py-0.5 rounded">
                {(pgn?.split(' ').length || 1) + i}. {move}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 p-2 border-b border-border-subtle">
        {['Analyze Position', 'Suggest Move', 'Explain Opening'].map((action) => (
          <button key={action} onClick={() => handleSend(action)} className="px-3 py-1 bg-bg-raised border border-border-default text-[11px] text-text-muted rounded-full hover:border-gold-border hover:text-gold hover:bg-gold-dim">{action}</button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {messages.map((msg, idx) => (
          <div key={idx} className={`p-2.5 rounded-r-lg text-xs leading-relaxed ${msg.type === 'user' ? 'bg-bg-hover border-l-2 border-border-strong text-text-secondary' : 'bg-[#141f14] border-l-2 border-gold text-[#c8d8c0]'}`}>
            <div style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</div>
            <div className="text-[10px] text-text-muted text-right mt-1">{msg.time}</div>
          </div>
        ))}
        {isTyping && (
          <div className="flex items-center gap-1 p-2">
            <div className="w-1.5 h-1.5 rounded-full bg-gold typing-dot"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-gold typing-dot"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-gold typing-dot"></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-2 border-t border-border-subtle flex gap-2">
        <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder="Ask your coach..." className="flex-1 bg-bg-raised border border-border-default text-text-primary px-3 py-2 rounded text-xs focus:border-gold-border focus:outline-none placeholder:text-text-muted" />
        <button onClick={() => handleSend()} disabled={!input.trim() || isTyping} className="w-8 h-8 bg-gold text-[#0d0d0d] rounded flex items-center justify-center text-sm font-bold hover:bg-gold-light disabled:bg-bg-active disabled:text-text-muted">→</button>
      </div>
    </div>
  );
};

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
    goForward,
    evaluation,
    stockfishEval,
    engineOnline,
    currentOpening,
    whiteTime,
    blackTime
  } = useChessGame();

  const { settings, updateSettings, playSound } = useSettings();

  const [activeTab, setActiveTab] = useState<'play' | 'review'>('play');
  const [rightPanelTab, setRightPanelTab] = useState<'moves' | 'opening' | 'coach'>('moves');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const whitePlayer = { name: 'White', rating: '1500?' };
  const blackPlayer = { name: 'Black', rating: '1500?' };

  // Determine Winner
  const winner = useMemo(() => {
    if (gameStatus.isCheckmate) return gameStatus.turn === 'w' ? 'black' : 'white';
    if (gameStatus.isStalemate || gameStatus.isDraw) return 'draw';
    return null;
  }, [gameStatus]);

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

  // Effects and Triggers
  const hasTriggeredCheckmate = useRef(false);
  const prevMoveIndex = useRef(currentMoveIndex);

  useEffect(() => {
    if (gameStatus.isCheckmate && !hasTriggeredCheckmate.current) {
      triggerCheckmate(gameStatus.turn === 'w' ? 'black' : 'white');
      hasTriggeredCheckmate.current = true;
    } else if (!gameStatus.isCheckmate) {
      hasTriggeredCheckmate.current = false;
    }

    if (currentMoveIndex > prevMoveIndex.current) {
      if (gameStatus.isCheck) playSound('check');
      else {
        const san = moveHistory[currentMoveIndex]?.san || '';
        if (san.includes('x')) playSound('capture');
        else playSound('move');
      }
    }
    prevMoveIndex.current = currentMoveIndex;
  }, [currentMoveIndex, gameStatus, moveHistory, playSound]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== 'play') return;
      if (document.activeElement?.tagName === 'TEXTAREA' || document.activeElement?.tagName === 'INPUT') return;
      
      switch (e.key) {
        case 'ArrowLeft': goBack(); break;
        case 'ArrowRight': goForward(); break;
        case 'ArrowUp': goToMove(moveHistory.length - 1); break;
        case 'ArrowDown': goToMove(-1); break;
        case 'f':
        case 'F': flipBoard(); break;
        case 'n':
        case 'N': 
          if (moveHistory.length === 0 || confirm('Start a new game?')) resetGame(); 
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, goBack, goForward, goToMove, moveHistory.length, flipBoard, resetGame]);

  // Set document title
  useEffect(() => {
    document.title = 'Chess Helper | AI-Powered Chess Coach';
  }, []);

  // Board Settings
  let customDarkSquareStyle = { backgroundColor: '#b58863' };
  let customLightSquareStyle = { backgroundColor: '#f0d9b5' };
  
  if (settings.theme === 'dark') {
    customDarkSquareStyle = { backgroundColor: '#4a4a4a' };
    customLightSquareStyle = { backgroundColor: '#9a9a9a' };
  } else if (settings.theme === 'tournament') {
    customDarkSquareStyle = { backgroundColor: '#769656' };
    customLightSquareStyle = { backgroundColor: '#eeeed2' };
  }

  const currentBoardOrientation = settings.autoFlip 
    ? (gameStatus.turn === 'w' ? 'white' : 'black') 
    : boardOrientation;

  return (
    <div className="h-screen flex flex-col bg-bg-base text-text-primary font-sans overflow-hidden">
      <Toaster position="bottom-center" />
      <SettingsPanel isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} settings={settings} updateSettings={updateSettings} />

      {/* Navbar */}
      <header className="h-14 bg-bg-base border-b border-border-subtle flex items-center px-5 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-gold rounded-md flex items-center justify-center text-[#0d0d0d] text-lg">♟</div>
          <div className="flex flex-col">
            <span className="text-[15px] font-semibold text-white tracking-tight">Chess Helper</span>
            <span className="text-[10px] uppercase tracking-[1.5px] text-text-muted">AI COACH</span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1 mx-auto">
          <button onClick={() => setActiveTab('play')} className={`h-14 px-4 flex items-center gap-2 text-[13px] border-b-2 transition-colors ${activeTab === 'play' ? 'text-gold border-gold' : 'text-text-muted border-transparent hover:text-[#aaa]'}`}>
            <span>♟</span> Play & Analyze
          </button>
          <button onClick={() => setActiveTab('review')} className={`h-14 px-4 flex items-center gap-2 text-[13px] border-b-2 transition-colors ${activeTab === 'review' ? 'text-gold border-gold' : 'text-text-muted border-transparent hover:text-[#aaa]'}`}>
            <span>📖</span> Game Review
          </button>
          <button className="h-14 px-4 flex items-center gap-2 text-[13px] text-text-muted border-b-2 border-transparent cursor-default">
            <span>📚</span> Openings
          </button>
        </nav>

        <div className="flex items-center gap-2 ml-auto md:ml-0">
          <div className="group relative hidden md:block">
            <button className="w-8 h-8 border border-border-default rounded-md flex items-center justify-center text-text-secondary hover:border-gold hover:text-gold hover:bg-gold-dim">
              <HelpCircle size={16} />
            </button>
            <div className="absolute right-0 top-full mt-2 w-48 bg-bg-raised border border-border-default rounded-md p-3 shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              <p className="text-[11px] font-bold mb-2 text-gold uppercase tracking-wider">Keyboard Shortcuts</p>
              <div className="text-[10px] space-y-1 text-text-secondary font-mono">
                <p>← Go Back</p>
                <p>→ Go Forward</p>
                <p>↑ Go to End</p>
                <p>↓ Go to Start</p>
                <p>F Flip Board</p>
                <p>N New Game</p>
              </div>
            </div>
          </div>
          {/* Engine Status Indicator */}
          <div className="flex items-center gap-2 mr-4 bg-bg-surface px-3 py-1.5 rounded border border-border-default">
            <div className={`w-2 h-2 rounded-full ${engineOnline ? 'bg-[var(--green)] animate-pulse' : 'bg-[var(--error)]'}`}></div>
            <span className="text-xs font-medium text-text-secondary">
              {engineOnline ? 'Engine Online' : 'Engine Offline'}
            </span>
          </div>

          <button onClick={() => updateSettings({ appTheme: settings.appTheme === 'dark' ? 'light' : 'dark' })} className="w-8 h-8 border border-border-default rounded-md flex items-center justify-center text-text-secondary hover:border-gold hover:text-gold hover:bg-gold-dim">
            {settings.appTheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button onClick={() => setIsSettingsOpen(true)} className="w-8 h-8 border border-border-default rounded-md flex items-center justify-center text-text-secondary hover:border-gold hover:text-gold hover:bg-gold-dim">
            <SettingsIcon size={16} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {/* TAB 1: PLAY & ANALYZE */}
        <div className={`h-full ${activeTab === 'play' ? 'block' : 'hidden'} overflow-y-auto md:overflow-hidden`}>
          <div className="min-h-full flex flex-col md:flex-row">
            {/* Board Column */}
            <div className="flex-1 md:border-r border-border-subtle p-2 md:p-4 flex flex-col">
              {/* Top Player Bar */}
              <StatusBar 
                player={currentBoardOrientation === 'white' ? blackPlayer : whitePlayer}
                isTop={true}
                isActive={gameStatus.turn === (currentBoardOrientation === 'white' ? 'b' : 'w')}
                timeSeconds={currentBoardOrientation === 'white' ? blackTime : whiteTime}
              />

              {/* Board Area */}
              <div className="flex-1 flex items-center justify-center gap-0 my-3">
                <EvaluationBar 
                  evaluation={evaluation} 
                  stockfishEval={stockfishEval}
                  isGameOver={gameStatus.isGameOver} 
                  winner={winner} 
                />
                <div className="flex-1 max-w-[560px]">
                  <ChessBoard 
                    position={position}
                    boardOrientation={currentBoardOrientation}
                    onPieceDrop={onPieceDrop}
                    onSquareClick={onSquareClick}
                    selectedSquare={selectedSquare}
                    legalMoves={legalMoves}
                    lastMove={lastMove}
                    isCheck={gameStatus.isCheck}
                    kingSquare={kingSquare}
                    customDarkSquareStyle={customDarkSquareStyle}
                    customLightSquareStyle={customLightSquareStyle}
                    showCoordinates={settings.showCoordinates}
                  />
                </div>
              </div>

              {/* Bottom Player Bar */}
              <StatusBar 
                player={currentBoardOrientation === 'white' ? whitePlayer : blackPlayer}
                isTop={false}
                isActive={gameStatus.turn === (currentBoardOrientation === 'white' ? 'w' : 'b')}
                timeSeconds={currentBoardOrientation === 'white' ? whiteTime : blackTime}
              />

              {/* Board Controls */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-3 mb-4 md:mb-0">
                <button onClick={resetGame} className="px-4 h-8 bg-bg-raised border border-red text-red rounded-md text-xs font-medium hover:brightness-110">
                  ⟳ New Game
                </button>
                <button onClick={flipBoard} className="px-4 h-8 bg-bg-raised border border-border-default text-text-secondary rounded-md text-xs font-medium hover:border-gold hover:text-gold">
                  ⇅ Flip
                </button>
                <div className="flex gap-1">
                  <button onClick={goBack} disabled={currentMoveIndex === -1} className="w-9 h-8 bg-bg-raised border border-border-default text-text-secondary rounded-md text-xs font-medium hover:border-gold hover:text-gold disabled:opacity-30">◀</button>
                  <button onClick={goForward} disabled={currentMoveIndex === moveHistory.length - 1} className="w-9 h-8 bg-bg-raised border border-border-default text-text-secondary rounded-md text-xs font-medium hover:border-gold hover:text-gold disabled:opacity-30">▶</button>
                </div>
                <button className="px-4 h-8 bg-[var(--gold-dim)] border border-[var(--gold-border)] text-[var(--gold)] rounded-md text-xs font-medium hover:brightness-110">
                  {stockfishEval?.best_move_san ? `⚡ Best: ${stockfishEval.best_move_san}` : '⚡ Analyzing...'}
                </button>
              </div>
            </div>

            {/* Right Panel */}
            <div className="w-full md:w-[380px] h-[45vh] md:h-auto flex flex-col bg-bg-surface shrink-0 border-t md:border-t-0 border-border-subtle shadow-[0_-4px_10px_rgba(0,0,0,0.3)] md:shadow-none relative z-10">
              {/* Panel Tabs */}
              <div className="h-[38px] flex border-b border-border-subtle">
                {[
                  { id: 'moves', label: 'Moves' },
                  { id: 'opening', label: 'Opening' },
                  { id: 'coach', label: 'AI Coach' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setRightPanelTab(tab.id as any)}
                    className={`flex-1 h-10 text-[11px] uppercase tracking-wider border-b-2 transition-colors ${
                      rightPanelTab === tab.id
                        ? 'text-gold border-gold'
                        : 'text-text-muted border-transparent hover:text-text-secondary'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Panel Content */}
              <div className="flex-1 overflow-hidden">
                {rightPanelTab === 'moves' && (
                  <div className="tab-content flex flex-col h-full">
                    <MoveHistory 
                      moveHistory={moveHistory}
                      currentMoveIndex={currentMoveIndex}
                      onGoToMove={goToMove}
                      onGoBack={goBack}
                      onGoForward={goForward}
                    />
                  </div>
                )}
                {rightPanelTab === 'opening' && (
                  <div className="tab-content h-full overflow-y-auto">
                    <OpeningExplorer moves={chess.history()} currentOpening={currentOpening} />
                  </div>
                )}
                {rightPanelTab === 'coach' && <AICoachTab fen={position} pgn={chess.pgn()} stockfishEval={stockfishEval} />}
              </div>
            </div>
          </div>
        </div>

        {/* TAB 2: GAME REVIEW */}
        <div className={`h-full ${activeTab === 'review' ? 'block' : 'hidden'}`}>
          <div className="h-full bg-bg-base">
            <GameAnalysis 
              currentPGN={chess.pgn()} 
              onLoadPGN={(pgn) => {
                try {
                  const temp = new Chess();
                  temp.loadPgn(pgn);
                  setActiveTab('play');
                } catch (e) {
                  console.error("Invalid PGN");
                }
              }} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
