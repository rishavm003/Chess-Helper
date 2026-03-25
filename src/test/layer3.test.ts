import { describe, it, expect } from 'vitest'
import { Chess } from 'chess.js'
import { detectOpening, OPENINGS } from '../data/openings'

describe('✅ Opening Detection', () => {
  it('should load openings database', () => {
    expect(OPENINGS).toBeDefined()
    expect(OPENINGS.length).toBeGreaterThan(10)
  })

  it('should detect Ruy Lopez', () => {
    const moves = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5']
    const opening = detectOpening(moves)
    expect(opening).not.toBeNull()
    expect(opening?.name).toContain('Ruy Lopez')
  })

  it('should detect Sicilian Defense', () => {
    const moves = ['e4', 'c5']
    const opening = detectOpening(moves)
    expect(opening).not.toBeNull()
    expect(opening?.name).toContain('Sicilian')
  })

  it('should detect Queens Gambit', () => {
    const moves = ['d4', 'd5', 'c4']
    const opening = detectOpening(moves)
    expect(opening).not.toBeNull()
    expect(opening?.name).toContain('Queen')
  })

  it('should return null for unknown opening', () => {
    const moves = ['a4', 'a5', 'h4', 'h5']
    const opening = detectOpening(moves)
    expect(opening).toBeNull()
  })

  it('should return null for empty moves', () => {
    const opening = detectOpening([])
    expect(opening).toBeNull()
  })

  it('should match longest possible opening', () => {
    const moves = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5']
    const opening = detectOpening(moves)
    // Should match Ruy Lopez (5 moves) not just King's Pawn (1 move)
    expect(opening?.moves.split(' ').length).toBeGreaterThan(1)
  })
})

describe('✅ Material Evaluation', () => {
  it('should evaluate starting position as 0', () => {
    const chess = new Chess()
    const evaluate = (c: Chess): number => {
      const pieceValues: Record<string, number> = { p:1, n:3, b:3, r:5, q:9, k:0 }
      let white = 0, black = 0
      c.board().forEach(row => row.forEach(sq => {
        if (!sq) return
        const val = pieceValues[sq.type] ?? 0
        if (sq.color === 'w') white += val
        else black += val
      }))
      return Math.max(-10, Math.min(10, white - black))
    }
    expect(evaluate(chess)).toBe(0)
  })

  it('should show white advantage after winning a pawn', () => {
    const chess = new Chess()
    chess.loadPgn('1. e4 e5 2. Nf3 Nc6 3. Nxe5')
    const evaluate = (c: Chess): number => {
      const pieceValues: Record<string, number> = { p:1, n:3, b:3, r:5, q:9, k:0 }
      let white = 0, black = 0
      c.board().forEach(row => row.forEach(sq => {
        if (!sq) return
        const val = pieceValues[sq.type] ?? 0
        if (sq.color === 'w') white += val
        else black += val
      }))
      return Math.max(-10, Math.min(10, white - black))
    }
    expect(evaluate(chess)).toBeGreaterThan(0)
  })

  it('should clamp evaluation between -10 and +10', () => {
    const clamp = (val: number) => Math.max(-10, Math.min(10, val))
    expect(clamp(15)).toBe(10)
    expect(clamp(-15)).toBe(-10)
    expect(clamp(3)).toBe(3)
  })
})

describe('✅ Opening ECO Codes', () => {
  it('should have valid ECO codes (letter + 2 digits)', () => {
    OPENINGS.forEach(op => {
      expect(op.eco).toMatch(/^[A-E]\d{2}$/)
    })
  })

  it('should have non-empty names and descriptions', () => {
    OPENINGS.forEach(op => {
      expect(op.name.length).toBeGreaterThan(0)
      expect(op.description.length).toBeGreaterThan(0)
    })
  })

  it('should have valid move strings', () => {
    OPENINGS.forEach(op => {
      expect(op.moves.length).toBeGreaterThan(0)
    })
  })
})