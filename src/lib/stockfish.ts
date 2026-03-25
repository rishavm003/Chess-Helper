const BASE_URL = 'http://localhost:8000'

export async function checkEngineHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE_URL}/health`)
    const data = await res.json()
    return data.ready === true
  } catch {
    return false
  }
}

export async function analyzePosition(fen: string, depth = 18) {
  const res = await fetch(`${BASE_URL}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fen, depth }),
  })
  if (!res.ok) throw new Error('Analysis failed')
  return res.json() as Promise<{
    fen: string
    depth: number
    eval_num: number
    eval_str: string
    best_move_uci: string
    best_move_san: string
    pv: string[]
    nodes: number
    is_mate: boolean
    mate_in: number | null
  }>
}

export async function getBestMove(fen: string, timeLimit = 1.0) {
  const res = await fetch(`${BASE_URL}/best-move`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fen, time_limit: timeLimit }),
  })
  if (!res.ok) throw new Error('Best move failed')
  return res.json() as Promise<{
    uci: string
    san: string
    from_square: string
    to_square: string
  }>
}

export async function analyzeGame(pgn: string, depth = 15) {
  const res = await fetch(`${BASE_URL}/analyze-game`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pgn, depth }),
  })
  if (!res.ok) throw new Error('Game analysis failed')
  return res.json()
}
