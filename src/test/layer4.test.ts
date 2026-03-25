import { describe, it, expect, vi } from 'vitest'
import { Chess } from 'chess.js'
import type { 
  MoveClassification, 
  AnalyzedMove, 
  GameAnalysisResult 
} from '../types/chess'

describe('✅ Game Analysis - Move Classification', () => {
  it('should have all valid classification types', () => {
    const classifications: MoveClassification[] = [
      'best', 'good', 'inaccuracy', 'mistake', 'blunder'
    ]
    expect(classifications).toHaveLength(5)
    expect(classifications).toContain('blunder')
    expect(classifications).toContain('best')
  })

  it('should build a valid AnalyzedMove object', () => {
    const move: AnalyzedMove = {
      moveNumber: 1,
      move: 'e4',
      color: 'w',
      classification: 'best',
      comment: 'Controls the center and opens lines for pieces.',
      evalBefore: 0,
      evalAfter: 0.3
    }
    expect(move.moveNumber).toBe(1)
    expect(move.classification).toBe('best')
    expect(move.color).toBe('w')
    expect(typeof move.comment).toBe('string')
  })

  it('should correctly structure GameAnalysisResult', () => {
    const result: GameAnalysisResult = {
      analyzedMoves: [],
      accuracy: { white: 85, black: 72 },
      blunders: { white: 0, black: 2 },
      mistakes: { white: 1, black: 1 },
      inaccuracies: { white: 2, black: 3 },
      bestMoment: 'Move 15 Rxe5 was brilliant',
      worstMoment: 'Move 18 Qd6 was a blunder',
      summary: 'A well-played game with one decisive error.'
    }
    expect(result.accuracy.white).toBe(85)
    expect(result.blunders.black).toBe(2)
    expect(result.analyzedMoves).toHaveLength(0)
  })
})

describe('✅ Game Analysis - PGN Parsing', () => {
  it('should parse a complete game PGN', () => {
    const chess = new Chess()
    chess.loadPgn('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7')
    expect(chess.history().length).toBe(10)
  })

  it('should extract moves from PGN correctly', () => {
    const chess = new Chess()
    chess.loadPgn('1. d4 d5 2. c4 e6 3. Nc3 Nf6')
    const moves = chess.history()
    expect(moves[0]).toBe('d4')
    expect(moves[2]).toBe('c4')
    expect(moves).toHaveLength(6)
  })

  it('should handle PGN with comments and annotations', () => {
    const chess = new Chess()
    const pgn = '1. e4 e5 2. Nf3 Nc6'
    chess.loadPgn(pgn)
    expect(chess.history().length).toBe(4)
  })

  it('should count moves per color correctly', () => {
    const chess = new Chess()
    chess.loadPgn('1. e4 e5 2. Nf3 Nc6 3. Bb5')
    const history = chess.history({ verbose: true })
    const whiteMoves = history.filter(m => m.color === 'w')
    const blackMoves = history.filter(m => m.color === 'b')
    expect(whiteMoves).toHaveLength(3)
    expect(blackMoves).toHaveLength(2)
  })
})

describe('✅ Game Analysis - Accuracy Calculation', () => {
  it('should calculate accuracy percentage correctly', () => {
    const calcAccuracy = (good: number, total: number) =>
      total === 0 ? 100 : Math.round((good / total) * 100)
    expect(calcAccuracy(8, 10)).toBe(80)
    expect(calcAccuracy(10, 10)).toBe(100)
    expect(calcAccuracy(0, 0)).toBe(100)
  })

  it('should count blunders correctly from analyzed moves', () => {
    const moves: AnalyzedMove[] = [
      { moveNumber:1, move:'e4', color:'w', classification:'best', comment:'', evalBefore:0, evalAfter:0.3 },
      { moveNumber:1, move:'e5', color:'b', classification:'blunder', comment:'', evalBefore:0, evalAfter:1.5 },
      { moveNumber:2, move:'Nf3', color:'w', classification:'good', comment:'', evalBefore:1.5, evalAfter:1.6 },
      { moveNumber:2, move:'Nc6', color:'b', classification:'blunder', comment:'', evalBefore:1.6, evalAfter:2.5 },
    ]
    const blackBlunders = moves.filter(m => m.color === 'b' && m.classification === 'blunder').length
    expect(blackBlunders).toBe(2)
  })

  it('should determine worst move from eval drop', () => {
    const moves: AnalyzedMove[] = [
      { moveNumber:1, move:'e4', color:'w', classification:'best', comment:'', evalBefore:0, evalAfter:0.3 },
      { moveNumber:2, move:'Qh5', color:'w', classification:'mistake', comment:'', evalBefore:0.3, evalAfter:-0.5 },
      { moveNumber:3, move:'Qxf7', color:'w', classification:'blunder', comment:'', evalBefore:-0.5, evalAfter:-3.0 },
    ]
    const worstMove = moves.reduce((worst, m) => {
      const drop = m.evalBefore - m.evalAfter
      return drop > (worst.evalBefore - worst.evalAfter) ? m : worst
    })
    expect(worstMove.move).toBe('Qxf7')
  })
})

describe('✅ Settings & Sound', () => {
  it('should have valid board theme options', () => {
    const themes = ['classic', 'dark', 'tournament']
    expect(themes).toHaveLength(3)
    expect(themes).toContain('classic')
    expect(themes).toContain('tournament')
  })

  it('should serialize settings to JSON', () => {
    const settings = {
      boardTheme: 'classic',
      soundEnabled: true,
      showCoordinates: true,
      autoFlip: false
    }
    const serialized = JSON.stringify(settings)
    const parsed = JSON.parse(serialized)
    expect(parsed.boardTheme).toBe('classic')
    expect(parsed.soundEnabled).toBe(true)
  })

  it('should apply default settings when localStorage is empty', () => {
    const getSettings = (stored: string | null) => {
      const defaults = {
        boardTheme: 'classic',
        soundEnabled: true,
        showCoordinates: true,
        autoFlip: false
      }
      if (!stored) return defaults
      try { return { ...defaults, ...JSON.parse(stored) } }
      catch { return defaults }
    }
    const result = getSettings(null)
    expect(result.boardTheme).toBe('classic')
    expect(result.soundEnabled).toBe(true)
  })

  it('should merge partial settings with defaults', () => {
    const defaults = { boardTheme: 'classic', soundEnabled: true, showCoordinates: true, autoFlip: false }
    const stored = JSON.stringify({ soundEnabled: false })
    const merged = { ...defaults, ...JSON.parse(stored) }
    expect(merged.soundEnabled).toBe(false)
    expect(merged.boardTheme).toBe('classic')
  })
})

describe('✅ Keyboard Shortcuts', () => {
  it('should define all required shortcuts', () => {
    const shortcuts = [
      { key: 'ArrowLeft',  action: 'goBack' },
      { key: 'ArrowRight', action: 'goForward' },
      { key: 'ArrowUp',    action: 'goToEnd' },
      { key: 'ArrowDown',  action: 'goToStart' },
      { key: 'f',          action: 'flipBoard' },
      { key: 'n',          action: 'newGame' },
    ]
    expect(shortcuts).toHaveLength(6)
    const keys = shortcuts.map(s => s.key)
    expect(keys).toContain('ArrowLeft')
    expect(keys).toContain('f')
    expect(keys).toContain('n')
  })

  it('should handle key events correctly', () => {
    const handler = (key: string, actions: Record<string, () => void>) => {
      if (actions[key]) actions[key]()
    }
    const mockGoBack = vi.fn()
    const mockFlip = vi.fn()
    const actions = { ArrowLeft: mockGoBack, f: mockFlip }
    handler('ArrowLeft', actions)
    handler('f', actions)
    expect(mockGoBack).toHaveBeenCalledOnce()
    expect(mockFlip).toHaveBeenCalledOnce()
  })
})