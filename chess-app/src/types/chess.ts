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
