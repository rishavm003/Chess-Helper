import chess
import chess.engine
import chess.pgn
import io
from pathlib import Path

STOCKFISH_PATH = Path(__file__).parent / "stockfish" / "stockfish-windows-x86-64-avx2.exe"

class ChessEngine:
    def __init__(self):
        self.engine = None
    
    def start(self):
        self.engine = chess.engine.SimpleEngine.popen_uci(str(STOCKFISH_PATH))
        self.engine.configure({"Threads": 2, "Hash": 128})
    
    def stop(self):
        if self.engine:
            self.engine.quit()
            self.engine = None
    
    def analyze_position(self, fen: str, depth: int = 18) -> dict:
        board = chess.Board(fen)
        info = self.engine.analyse(board, chess.engine.Limit(depth=depth))
        
        score = info["score"].white()
        if score.is_mate():
            eval_str = f"M{score.mate()}"
            eval_num = 10.0 if score.mate() > 0 else -10.0
        else:
            cp = score.score()
            eval_num = max(-10.0, min(10.0, cp / 100))
            eval_str = f"{'+' if cp > 0 else ''}{cp/100:.2f}"
        
        best_move = info.get("pv", [None])[0]
        best_move_uci = best_move.uci() if best_move else None
        best_move_san = board.san(best_move) if best_move else None
        
        pv_moves = []
        temp_board = board.copy()
        for move in info.get("pv", [])[:5]:
            try:
                pv_moves.append(temp_board.san(move))
                temp_board.push(move)
            except:
                break
        
        return {
            "fen": fen,
            "depth": info.get("depth", depth),
            "eval_num": eval_num,
            "eval_str": eval_str,
            "best_move_uci": best_move_uci,
            "best_move_san": best_move_san,
            "pv": pv_moves,
            "nodes": info.get("nodes", 0),
            "is_mate": score.is_mate(),
            "mate_in": score.mate() if score.is_mate() else None,
        }
    
    def get_best_move(self, fen: str, time_limit: float = 1.0) -> dict:
        board = chess.Board(fen)
        result = self.engine.play(board, chess.engine.Limit(time=time_limit))
        move = result.move
        return {
            "uci": move.uci(),
            "san": board.san(move),
            "from_square": chess.square_name(move.from_square),
            "to_square": chess.square_name(move.to_square),
        }
    
    def analyze_game(self, pgn_text: str, depth: int = 15) -> dict:
        pgn = io.StringIO(pgn_text)
        game = chess.pgn.read_game(pgn)
        if not game:
            return {"error": "Invalid PGN"}
        
        board = game.board()
        analyzed_moves = []
        prev_eval = 0.0
        
        for i, move in enumerate(game.mainline_moves()):
            san = board.san(move)
            color = "w" if board.turn == chess.WHITE else "b"
            
            board.push(move)
            info = self.engine.analyse(board, chess.engine.Limit(depth=depth))
            score = info["score"].white()
            
            if score.is_mate():
                curr_eval = 10.0 if score.mate() > 0 else -10.0
            else:
                cp = score.score() or 0
                curr_eval = max(-10.0, min(10.0, cp / 100))
            
            eval_drop = prev_eval - curr_eval if color == "w" else curr_eval - prev_eval
            
            if eval_drop < 0.2:
                classification = "best"
            elif eval_drop < 0.5:
                classification = "good"
            elif eval_drop < 1.0:
                classification = "inaccuracy"
            elif eval_drop < 2.0:
                classification = "mistake"
            else:
                classification = "blunder"
            
            analyzed_moves.append({
                "move_number": (i // 2) + 1,
                "move": san,
                "color": color,
                "classification": classification,
                "eval_before": round(prev_eval, 2),
                "eval_after": round(curr_eval, 2),
                "eval_drop": round(eval_drop, 2),
            })
            prev_eval = curr_eval
        
        white_moves = [m for m in analyzed_moves if m["color"] == "w"]
        black_moves = [m for m in analyzed_moves if m["color"] == "b"]
        
        def accuracy(moves):
            if not moves:
                return 100
            good = sum(1 for m in moves if m["classification"] in ["best", "good"])
            return round((good / len(moves)) * 100)
        
        return {
            "analyzed_moves": analyzed_moves,
            "accuracy": {
                "white": accuracy(white_moves),
                "black": accuracy(black_moves),
            },
            "blunders": {
                "white": sum(1 for m in white_moves if m["classification"] == "blunder"),
                "black": sum(1 for m in black_moves if m["classification"] == "blunder"),
            },
            "mistakes": {
                "white": sum(1 for m in white_moves if m["classification"] == "mistake"),
                "black": sum(1 for m in black_moves if m["classification"] == "mistake"),
            },
            "inaccuracies": {
                "white": sum(1 for m in white_moves if m["classification"] == "inaccuracy"),
                "black": sum(1 for m in black_moves if m["classification"] == "inaccuracy"),
            },
        }

chess_engine = ChessEngine()
