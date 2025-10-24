import React from 'react'
import { Play, Flame, Trophy } from 'lucide-react'

interface HabitCardProps {
  habit: {
    id: string
    title: string
    default_minutes: number
    current_streak: number
    points_earned: number
  }
  onStartTimer: (habitId: string, minutes: number) => void
}

export default function HabitCard({ habit, onStartTimer }: HabitCardProps) {
  return (
    <div className="p-5 rounded-xl bg-black/20 border border-emerald-900/20 hover:border-emerald-700/40 transition-all">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h4 className="font-semibold text-emerald-100 text-lg mb-2">{habit.title}</h4>

          <div className="flex items-center gap-4 text-sm text-emerald-200/70">
            <div className="flex items-center gap-1">
              <Flame className="w-4 h-4 text-orange-400" />
              <span>{habit.current_streak} day streak</span>
            </div>
            <div className="flex items-center gap-1">
              <Trophy className="w-4 h-4 text-yellow-400" />
              <span>{habit.points_earned} pts</span>
            </div>
          </div>

          <div className="mt-3 text-xs text-emerald-200/60">
            Default session: {habit.default_minutes} minutes
          </div>
        </div>

        <button
          onClick={() => onStartTimer(habit.id, habit.default_minutes)}
          className="px-4 py-2 rounded-lg bg-emerald-600/50 hover:bg-emerald-600/70 transition flex items-center gap-2 text-emerald-100"
        >
          <Play className="w-4 h-4" />
          Start
        </button>
      </div>
    </div>
  )
}
