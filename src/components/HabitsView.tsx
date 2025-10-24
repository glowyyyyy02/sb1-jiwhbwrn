import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Plus, Trash2 } from 'lucide-react'
import HabitCard from './HabitCard'

interface Habit {
  id: string
  title: string
  default_minutes: number
  current_streak: number
  points_earned: number
}

export default function HabitsView() {
  const { user } = useAuth()
  const [habits, setHabits] = useState<Habit[]>([])
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newHabitTitle, setNewHabitTitle] = useState('')
  const [newHabitMinutes, setNewHabitMinutes] = useState(25)

  useEffect(() => {
    if (user) {
      loadHabits()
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

  const createHabit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newHabitTitle.trim()) return

    await supabase.from('habits').insert([
      {
        user_id: user?.id,
        title: newHabitTitle,
        default_minutes: newHabitMinutes,
      },
    ])

    setNewHabitTitle('')
    setNewHabitMinutes(25)
    setShowCreateForm(false)
    loadHabits()
  }

  const deleteHabit = async (habitId: string) => {
    await supabase.from('habits').delete().eq('id', habitId)
    loadHabits()
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-emerald-100">Habits</h2>
          <p className="text-sm text-emerald-200/70 mt-1">Manage your daily habits and routines</p>
        </div>

        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="px-4 py-2 rounded-lg bg-emerald-600/50 hover:bg-emerald-600/70 transition flex items-center gap-2 text-emerald-100"
        >
          <Plus className="w-4 h-4" />
          New Habit
        </button>
      </header>

      {showCreateForm && (
        <div className="rounded-2xl p-6 bg-gradient-to-b from-emerald-900/40 to-black/20 border border-emerald-900/30">
          <h3 className="font-semibold text-lg text-emerald-100 mb-4">Create New Habit</h3>
          <form onSubmit={createHabit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-emerald-200/80 mb-2">
                Habit Name
              </label>
              <input
                type="text"
                value={newHabitTitle}
                onChange={(e) => setNewHabitTitle(e.target.value)}
                className="w-full px-4 py-3 bg-black/30 border border-emerald-900/30 rounded-lg text-white placeholder-emerald-200/40 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 transition"
                placeholder="e.g., Read, Exercise, Code Practice"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-emerald-200/80 mb-2">
                Default Session Duration (minutes)
              </label>
              <input
                type="number"
                value={newHabitMinutes}
                onChange={(e) => setNewHabitMinutes(Number(e.target.value))}
                min="5"
                max="180"
                className="w-full px-4 py-3 bg-black/30 border border-emerald-900/30 rounded-lg text-white placeholder-emerald-200/40 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 transition"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-emerald-600/50 hover:bg-emerald-600/70 transition text-emerald-100"
              >
                Create Habit
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 rounded-lg border border-emerald-700/30 hover:bg-emerald-700/20 transition text-emerald-100"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-2xl p-6 bg-gradient-to-b from-emerald-900/30 to-black/10 border border-emerald-900/20">
        {habits.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-emerald-200/70 mb-4">
              No habits yet. Create your first habit to get started!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {habits.map((habit) => (
              <div key={habit.id} className="relative group">
                <HabitCard habit={habit} onStartTimer={() => {}} />
                <button
                  onClick={() => deleteHabit(habit.id)}
                  className="absolute top-4 right-4 p-2 rounded-lg bg-red-600/20 hover:bg-red-600/40 transition opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4 text-red-300" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
