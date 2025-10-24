import React, { useState, useEffect } from 'react'
import { Play, Pause, Square } from 'lucide-react'

interface TimerProps {
  habitId?: string
  habitTitle?: string
  defaultMinutes?: number
  onComplete?: (minutes: number) => void
}

export default function Timer({ habitId, habitTitle, defaultMinutes = 25, onComplete }: TimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(defaultMinutes * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [totalSeconds, setTotalSeconds] = useState(defaultMinutes * 60)

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsRunning(false)
            if (onComplete) {
              onComplete(Math.ceil(totalSeconds / 60))
            }
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, timeRemaining, onComplete, totalSeconds])

  const startTimer = (minutes: number) => {
    const seconds = minutes * 60
    setTimeRemaining(seconds)
    setTotalSeconds(seconds)
    setIsRunning(true)
  }

  const togglePause = () => {
    setIsRunning(!isRunning)
  }

  const stopTimer = () => {
    setIsRunning(false)
    setTimeRemaining(defaultMinutes * 60)
    setTotalSeconds(defaultMinutes * 60)
  }

  const minutes = Math.floor(timeRemaining / 60)
  const seconds = timeRemaining % 60

  return (
    <div className="rounded-2xl p-6 bg-gradient-to-b from-emerald-900/40 to-black/20 shadow-md">
      <h3 className="font-semibold text-lg mb-3 text-emerald-100">Active Timer</h3>

      {habitTitle && (
        <div className="text-sm text-emerald-200/70 mb-4">{habitTitle}</div>
      )}

      <div className="text-5xl font-bold text-emerald-100 mb-6 font-mono">
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>

      {!isRunning && timeRemaining === totalSeconds ? (
        <div className="space-y-3">
          <p className="text-sm text-emerald-200/70">
            Start a focus session. Choose your duration:
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => startTimer(25)}
              className="px-4 py-2 rounded-lg bg-emerald-600/50 hover:bg-emerald-600/70 transition flex items-center gap-2 text-emerald-100"
            >
              <Play className="w-4 h-4" />
              25 min
            </button>
            <button
              onClick={() => startTimer(45)}
              className="px-4 py-2 rounded-lg border border-emerald-700/30 hover:bg-emerald-700/20 transition text-emerald-100"
            >
              45 min
            </button>
            <button
              onClick={() => startTimer(60)}
              className="px-4 py-2 rounded-lg border border-emerald-700/30 hover:bg-emerald-700/20 transition text-emerald-100"
            >
              60 min
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-3">
          <button
            onClick={togglePause}
            className="px-4 py-2 rounded-lg bg-emerald-600/50 hover:bg-emerald-600/70 transition flex items-center gap-2 text-emerald-100"
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Resume
              </>
            )}
          </button>
          <button
            onClick={stopTimer}
            className="px-4 py-2 rounded-lg border border-emerald-700/30 hover:bg-red-700/20 transition flex items-center gap-2 text-emerald-100"
          >
            <Square className="w-4 h-4" />
            Stop
          </button>
        </div>
      )}

      <div className="mt-4 bg-black/20 rounded-full h-2 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-1000"
          style={{
            width: `${((totalSeconds - timeRemaining) / totalSeconds) * 100}%`,
          }}
        />
      </div>
    </div>
  )
}
