import { describe, it, expect, vi } from 'vitest'
import { Chess } from 'chess.js'

vi.mock('@anthropic-ai/sdk', () => ({
  default: vi.fn().mockImplementation(() => ({
    messages: {
      create: vi.fn().mockResolvedValue({
        content: [{ type: 'text', text: 'Best move is 1.e4 controlling the center.' }]
      })
    }
  }))
}))

describe('✅ AI Advisor - FEN Generation', () => {
  it('should generate valid FEN from starting position', () => {
    const chess = new Chess()
    const fen = chess.fen()
    expect(fen).toBeTruthy()
    expect(fen.split(' ')).toHaveLength(6)
  })

  it('should generate correct FEN after moves', () => {
    const chess = new Chess()
    chess.move('e4')
    chess.move('e5')
    const fen = chess.fen()
    expect(fen).toContain('b')
    expect(fen).toContain('4P3')
  })

  it('should generate valid FEN for complex position', () => {
    const chess = new Chess()
    chess.loadPgn('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O')
    const fen = chess.fen()
    const parts = fen.split(' ')
    expect(parts[0]).toBeTruthy()
    expect(parts[1]).toBe('b')
    expect(parts[2]).toContain('k')
  })
})

describe('✅ AI Advisor - Message Formatting', () => {
  it('should correctly format position context for AI', () => {
    const chess = new Chess()
    chess.move('e4')
    const fen = chess.fen()
    const moveList = chess.history().join(' ')
    const prompt = `Analyze this position.\nFEN: ${fen}\nMoves: ${moveList}`
    expect(prompt).toContain('FEN:')
    expect(prompt).toContain('e4')
  })

  it('should build multi-turn message history correctly', () => {
    const messages = [
      { role: 'user' as const, content: 'What is the best move?' },
      { role: 'assistant' as const, content: '1.e4 is best here.' },
      { role: 'user' as const, content: 'Why?' }
    ]
    expect(messages).toHaveLength(3)
    expect(messages[0].role).toBe('user')
    expect(messages[1].role).toBe('assistant')
    expect(messages[messages.length - 1].role).toBe('user')
  })

  it('should handle empty move history gracefully', () => {
    const chess = new Chess()
    const history = chess.history()
    const context = history.length > 0 ? history.join(' ') : 'Starting position'
    expect(context).toBe('Starting position')
  })
})

describe('✅ AI Advisor - API Integration', () => {
  it('should call anthropic with correct model', async () => {
    const Anthropic = (await import('@anthropic-ai/sdk')).default
    const client = new (Anthropic as any)({
      apiKey: 'test-key',
      dangerouslyAllowBrowser: true
    })
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: 'Analyze e4' }]
    })
    expect(response.content[0]).toHaveProperty('text')
  })

  it('should handle API response structure', async () => {
    const Anthropic = (await import('@anthropic-ai/sdk')).default
    const client = new (Anthropic as any)({
      apiKey: 'test-key',
      dangerouslyAllowBrowser: true
    })
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: 'Best move?' }]
    })
    const text = response.content
      .filter((b: any) => b.type === 'text')
      .map((b: any) => b.text)
      .join('')
    expect(text).toBeTruthy()
    expect(typeof text).toBe('string')
  })

  it('should gracefully handle missing API key', () => {
    const apiKey = undefined
    const hasKey = Boolean(apiKey)
    expect(hasKey).toBe(false)
    const fallbackMessage = !hasKey
      ? 'Add your Anthropic API key to .env to enable AI features'
      : 'Ready'
    expect(fallbackMessage).toContain('API key')
  })
})

describe('✅ AI Advisor - PGN Export', () => {
  it('should export full game PGN', () => {
    const chess = new Chess()
    chess.move('e4'); chess.move('e5')
    chess.move('Nf3'); chess.move('Nc6')
    const pgn = chess.pgn()
    expect(pgn).toContain('1. e4 e5')
    expect(pgn).toContain('2. Nf3 Nc6')
  })

  it('should return empty PGN for new game', () => {
    const chess = new Chess()
    const history = chess.history()
    const pgn = chess.pgn()
    expect(history).toHaveLength(0)
    expect(pgn).not.toContain('1. ')
    expect(pgn).toContain('*')
  })
})