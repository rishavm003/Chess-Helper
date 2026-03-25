export interface MoveHistoryItem {
  san: string;
  fen: string;
  moveNumber: number;
  color: 'w' | 'b';
}

export interface GameStatus {
  turn: 'w' | 'b';
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  isGameOver: boolean;
}

export type MoveClassification = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';

export interface AnalyzedMove {
  moveNumber: number;
  move: string;
  color: 'w' | 'b';
  classification: MoveClassification;
  comment: string;
  evalBefore: number;
  evalAfter: number;
}

export interface GameAnalysisResult {
  analyzedMoves: AnalyzedMove[];
  accuracy: { white: number; black: number };
  blunders: { white: number; black: number };
  mistakes: { white: number; black: number };
  inaccuracies: { white: number; black: number };
  bestMoment: string;
  worstMoment: string;
  summary: string;
}
