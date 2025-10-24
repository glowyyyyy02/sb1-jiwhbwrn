import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import Timer from './Timer'
import HabitCard from './HabitCard'
import { Sparkles, TrendingUp } from 'lucide-react'

interface Habit {
  id: string
  title: string
  default_minutes: number
  current_streak: number
  points_earned: number
}

export default function Dashboard() {
  const { user } = useAuth()
  const [habits, setHabits] = useState<Habit[]>([])
  const [profile, setProfile] = useState<any>(null)
  const [activeHabit, setActiveHabit] = useState<Habit | null>(null)
  const [todayStats, setTodayStats] = useState({ habits: 0, points: 0 })

  useEffect(() => {
    if (user) {
      loadHabits()
      loadProfile()
      loadTodayStats()
    }
  }, [user])

  const loadHabits = async () => {
    const { data } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false })

    if (data) {
      setHabits(data)
    }
  }

  const loadProfile = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user?.id)
      .maybeSingle()

    if (data) {
      setProfile(data)
    }
  }

  const loadTodayStats = async () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const { data } = await supabase
      .from('habit_completions')
      .select('*')
      .eq('user_id', user?.id)
      .gte('completed_at', today.toISOString())

    if (data) {
      setTodayStats({
        habits: data.length,
        points: data.reduce((sum, c) => sum + c.points_earned, 0),
      })
    }
  }

  const handleStartTimer = (habitId: string, minutes: number) => {
    const habit = habits.find((h) => h.id === habitId)
    if (habit) {
      setActiveHabit(habit)
    }
  }

  const handleTimerComplete = async (minutes: number) => {
    if (!activeHabit) return

    const points = Math.floor(minutes / 2)

    await supabase.from('habit_completions').insert([
      {
        habit_id: activeHabit.id,
        user_id: user?.id,
        minutes_spent: minutes,
        points_earned: points,
      },
    ])

    await supabase
      .from('habits')
      .update({
        points_earned: activeHabit.points_earned + points,
        current_streak: activeHabit.current_streak + 1,
      })
      .eq('id', activeHabit.id)

    await supabase
      .from('profiles')
      .update({
        total_points: (profile?.total_points || 0) + points,
      })
      .eq('id', user?.id)

    setActiveHabit(null)
    loadHabits()
    loadProfile()
    loadTodayStats()
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-emerald-100">Dashboard</h2>
          <p className="text-sm text-emerald-200/70 mt-1">
            Track habits, start timers, earn points and grow your streaks.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-emerald-300/80">Today</div>
            <div className="font-medium text-emerald-100">
              {todayStats.habits} habits • {todayStats.points} pts
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-600 to-emerald-700 flex items-center justify-center text-white font-semibold shadow-lg">
            {profile?.username?.[0]?.toUpperCase() || 'U'}
          </div>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-6">
        <Timer
          habitId={activeHabit?.id}
          habitTitle={activeHabit?.title}
          defaultMinutes={activeHabit?.default_minutes}
          onComplete={handleTimerComplete}
        />

        <div className="rounded-2xl p-6 bg-gradient-to-b from-black/40 to-emerald-900/10 shadow-md border border-emerald-900/20">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <h3 className="font-semibold text-lg text-emerald-100">AI Teacher</h3>
          </div>
          <div className="space-y-3">
            <p className="text-sm text-emerald-200/70">
              Based on your recent pattern, try focusing on longer sessions to build deeper
              concentration. Your average session is currently{' '}
              {habits.length > 0
                ? Math.round(
                    habits.reduce((sum, h) => sum + h.default_minutes, 0) / habits.length
                  )
                : 0}{' '}
              minutes.
            </p>
            <div className="bg-black/20 rounded-lg p-4 border border-emerald-900/20">
              <div className="flex items-start gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400 mt-1" />
                <div className="text-sm">
                  <strong className="text-emerald-200">Suggested plan:</strong>
                  <ul className="list-disc pl-5 mt-2 text-emerald-200/70 space-y-1">
                    <li>Complete 3 focused sessions this week</li>
                    <li>Gradually increase session length by 5 minutes</li>
                    <li>Take short breaks between sessions</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl p-6 bg-gradient-to-b from-emerald-900/30 to-black/10 border border-emerald-900/20">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-lg text-emerald-100">Your Habits</h3>
          <div className="text-sm text-emerald-200/70">1 point = 2 min focus</div>
        </div>

        {habits.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-emerald-200/70 mb-4">No habits yet. Create your first habit to get started!</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {habits.map((habit) => (
              <HabitCard key={habit.id} habit={habit} onStartTimer={handleStartTimer} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
