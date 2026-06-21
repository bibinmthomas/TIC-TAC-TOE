import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { RotateCcw } from 'lucide-react'

type Player = 'X' | 'O'
type Square = Player | null
type Board = Square[]

interface Scores {
  X: number
  O: number
  draws: number
}

const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function calculateWinner(squares: Board): { winner: Player; line: number[] } | null {
  for (const [a, b, c] of WINNING_LINES) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a] as Player, line: [a, b, c] }
    }
  }
  return null
}

function SquareButton({
  value,
  onClick,
  isWinning,
  disabled,
}: {
  value: Square
  onClick: () => void
  isWinning: boolean
  disabled: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'h-24 w-24 rounded-xl border-2 text-4xl font-bold transition-all duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        isWinning
          ? 'border-emerald-500 bg-emerald-50 text-emerald-600'
          : 'border-border bg-card hover:bg-accent',
        !value && !disabled && 'cursor-pointer',
        disabled && !value && 'cursor-not-allowed opacity-50',
        value === 'X' && !isWinning && 'text-blue-600',
        value === 'O' && !isWinning && 'text-rose-500',
      )}
    >
      {value}
    </button>
  )
}

function ScoreBadge({ label, score, highlight }: { label: string; score: number; highlight?: boolean }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-lg px-6 py-3 transition-colors',
        highlight ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
      )}
    >
      <span className="text-xs font-semibold uppercase tracking-widest">{label}</span>
      <span className="text-3xl font-bold">{score}</span>
    </div>
  )
}

export default function TicTacToe() {
  const [board, setBoard] = useState<Board>(Array(9).fill(null))
  const [xIsNext, setXIsNext] = useState(true)
  const [scores, setScores] = useState<Scores>({ X: 0, O: 0, draws: 0 })
  const [gameOver, setGameOver] = useState(false)

  const result = calculateWinner(board)
  const winningLine = result?.line ?? []
  const isDraw = !result && board.every(Boolean)

  const currentPlayer: Player = xIsNext ? 'X' : 'O'

  let status: string
  if (result) {
    status = `Player ${result.winner} wins!`
  } else if (isDraw) {
    status = "It's a draw!"
  } else {
    status = `Player ${currentPlayer}'s turn`
  }

  function handleClick(index: number) {
    if (board[index] || gameOver) return

    const next = board.slice()
    next[index] = currentPlayer
    setBoard(next)

    const newResult = calculateWinner(next)
    const newDraw = !newResult && next.every(Boolean)

    if (newResult) {
      setScores((s) => ({ ...s, [newResult.winner]: s[newResult.winner] + 1 }))
      setGameOver(true)
    } else if (newDraw) {
      setScores((s) => ({ ...s, draws: s.draws + 1 }))
      setGameOver(true)
    } else {
      setXIsNext(!xIsNext)
    }
  }

  function resetBoard() {
    setBoard(Array(9).fill(null))
    setXIsNext(true)
    setGameOver(false)
  }

  function resetAll() {
    resetBoard()
    setScores({ X: 0, O: 0, draws: 0 })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4">
      <Card className="w-full max-w-sm shadow-xl">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-3xl font-extrabold tracking-tight">Tic Tac Toe</CardTitle>

          {/* Score tracker */}
          <div className="mt-4 flex justify-between gap-2">
            <ScoreBadge label="X" score={scores.X} highlight={result?.winner === 'X'} />
            <ScoreBadge label="Draw" score={scores.draws} />
            <ScoreBadge label="O" score={scores.O} highlight={result?.winner === 'O'} />
          </div>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-6 pt-2">
          {/* Status */}
          <p
            className={cn(
              'text-center text-sm font-semibold',
              result && 'text-emerald-600',
              isDraw && 'text-amber-500',
              !result && !isDraw && 'text-muted-foreground',
            )}
          >
            {status}
          </p>

          {/* Board */}
          <div className="grid grid-cols-3 gap-2">
            {board.map((value, i) => (
              <SquareButton
                key={i}
                value={value}
                onClick={() => handleClick(i)}
                isWinning={winningLine.includes(i)}
                disabled={!!value || gameOver}
              />
            ))}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-2 pt-0">
          <Button className="w-full gap-2" onClick={resetBoard}>
            <RotateCcw className="h-4 w-4" />
            New Game
          </Button>
          <Button variant="ghost" className="w-full text-muted-foreground" onClick={resetAll}>
            Reset Scores
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
