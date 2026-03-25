from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from contextlib import asynccontextmanager
from engine import chess_engine
import chess

@asynccontextmanager
async def lifespan(app: FastAPI):
    chess_engine.start()
    yield
    chess_engine.stop()

app = FastAPI(title="Chess Helper API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class PositionRequest(BaseModel):
    fen: str
    depth: int = 18

class BestMoveRequest(BaseModel):
    fen: str
    time_limit: float = 1.0

class GameAnalysisRequest(BaseModel):
    pgn: str
    depth: int = 15

class ValidateMoveRequest(BaseModel):
    fen: str
    move_uci: str

@app.get("/health")
def health():
    return {"status": "ok", "engine": "stockfish", "ready": chess_engine.engine is not None}

@app.post("/analyze")
def analyze_position(req: PositionRequest):
    try:
        result = chess_engine.analyze_position(req.fen, req.depth)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/best-move")
def best_move(req: BestMoveRequest):
    try:
        result = chess_engine.get_best_move(req.fen, req.time_limit)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/analyze-game")
def analyze_game(req: GameAnalysisRequest):
    try:
        result = chess_engine.analyze_game(req.pgn, req.depth)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/validate-move")
def validate_move(req: ValidateMoveRequest):
    try:
        board = chess.Board(req.fen)
        move = chess.Move.from_uci(req.move_uci)
        is_legal = move in board.legal_moves
        return {
            "legal": is_legal,
            "san": board.san(move) if is_legal else None,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/legal-moves")
def legal_moves(req: PositionRequest):
    try:
        board = chess.Board(req.fen)
        moves = [
            {
                "uci": move.uci(),
                "san": board.san(move),
                "from": chess.square_name(move.from_square),
                "to": chess.square_name(move.to_square),
            }
            for move in board.legal_moves
        ]
        return {"moves": moves, "count": len(moves)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
