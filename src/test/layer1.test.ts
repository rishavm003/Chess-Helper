// Layer 1 - Chess Helper Test Suite
// Run with: npx vitest run src/tests/layer1.test.ts

import { describe, it, expect, beforeEach } from 'vitest'
import { Chess } from 'chess.js'

describe('✅ chess.js is installed and working', () => {
    it('should create a new chess game', () => {
        const chess = new Chess()
        expect(chess).toBeDefined()
    })

    it('should have correct starting FEN', () => {
        const chess = new Chess()
        expect(chess.fen()).toBe(
            'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
        )
    })

    it('should return white as first turn', () => {
        const chess = new Chess()
        expect(chess.turn()).toBe('w')
    })
})

describe('✅ Legal Move Detection', () => {
    let chess: Chess

    beforeEach(() => {
        chess = new Chess()
    })

    it('should have 20 legal moves at start', () => {
        expect(chess.moves().length).toBe(20)
    })

    it('should allow e4 as first move', () => {
        const result = chess.move('e4')
        expect(result).not.toBeNull()
        expect(chess.turn()).toBe('b')
    })

    it('should reject illegal move', () => {
        expect(() => chess.move('e5')).toThrow()
    })

    it('should detect check', () => {
        // Scholars mate setup
        chess.move('e4'); chess.move('e5')
        chess.move('Qh5'); chess.move('Nc6')
        chess.move('Bc4'); chess.move('Nf6')
        chess.move('Qxf7')
        expect(chess.inCheck()).toBe(true)
    })

    it('should detect checkmate (scholars mate)', () => {
        chess.move('e4'); chess.move('e5')
        chess.move('Qh5'); chess.move('Nc6')
        chess.move('Bc4'); chess.move('Nf6')
        chess.move('Qxf7')
        expect(chess.isCheckmate()).toBe(true)
        expect(chess.isGameOver()).toBe(true)
    })

    it('should detect stalemate', () => {
        // Load a stalemate FEN directly
        const stalemateFEN = '5k2/5P2/5K2/8/8/8/8/8 b - - 0 1'
        const stale = new Chess(stalemateFEN)
        expect(stale.isStalemate()).toBe(true)
    })
})

describe('✅ PGN & FEN Handling', () => {
    it('should export valid PGN', () => {
        const chess = new Chess()
        chess.move('e4'); chess.move('e5')
        chess.move('Nf3'); chess.move('Nc6')
        const pgn = chess.pgn()
        expect(pgn).toContain('e4')
        expect(pgn).toContain('e5')
        expect(pgn).toContain('Nf3')
    })

    it('should load a game from PGN', () => {
        const chess = new Chess()
        chess.loadPgn('1. e4 e5 2. Nf3 Nc6 3. Bb5')
        expect(chess.history().length).toBe(5)
    })

    it('should load position from FEN', () => {
        // So we test FEN loading without en passant field
        // chess.js clears en passant square if no pawn can legally capture it
        const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'
        const chess = new Chess(fen)
        expect(chess.turn()).toBe('b')
        expect(chess.fen()).toContain('4P3') // e4 pawn is on board
        expect(chess.fen()).toContain('b KQkq') // black to move, castling intact

        // Separately verify en passant IS set when a capture is actually possible
        
        const epFen = 'rnbqkbnr/ppp1pppp/8/8/3pP3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1'
        const chess2 = new Chess(epFen)
        expect(chess2.fen()).toContain('e3') // en passant valid here (d4 pawn can capture)
        expect(chess2.turn()).toBe('b')
    })

    it('should return move history as array', () => {
        const chess = new Chess()
        chess.move('e4'); chess.move('e5')
        expect(chess.history().length).toBe(2)
        expect(chess.history()[0]).toBe('e4')
    })
})

describe('✅ Board State', () => {
    it('should correctly place pieces after moves', () => {
        const chess = new Chess()
        chess.move('e4')
        const board = chess.board()
        // e4 square should have white pawn
        const e4 = board[4][4] // rank 4, file e
        expect(e4?.type).toBe('p')
        expect(e4?.color).toBe('w')
    })

    it('should handle castling', () => {
        const chess = new Chess()
        chess.loadPgn('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O')
        expect(chess.history()).toContain('O-O')
    })

    it('should handle en passant', () => {
        const chess = new Chess()
        chess.move('e4'); chess.move('a6')
        chess.move('e5'); chess.move('d5')
        const result = chess.move('exd6') // en passant
        expect(result).not.toBeNull()
        expect(result?.flags).toContain('e')
    })
})