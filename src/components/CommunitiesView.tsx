import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { Trophy, Flame, TrendingUp, Users, Plus } from 'lucide-react'

interface Community {
  id: string
  name: string
  description: string
  is_public: boolean
  member_count: number
}

interface LeaderboardUser {
  id: string
  username: string
  total_points: number
  current_streak?: number
}

type LeaderboardView = 'points' | 'streaks' | 'combined'

export default function CommunitiesView() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'chat'>('leaderboard')
  const [leaderboardView, setLeaderboardView] = useState<LeaderboardView>('points')
  const [communities, setCommunities] = useState<Community[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([])
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newCommunityName, setNewCommunityName] = useState('')
  const [newCommunityDesc, setNewCommunityDesc] = useState('')

  useEffect(() => {
    if (user) {
      loadCommunities()
      loadLeaderboard()
    }
  }, [user, leaderboardView])

  const loadCommunities = async () => {
    const { data } = await supabase
      .from('communities')
      .select('*')
      .eq('is_public', true)
      .order('member_count', { ascending: false })
      .limit(10)

    if (data) {
      setCommunities(data)
    }
  }

  const loadLeaderboard = async () => {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username, total_points')
      .order('total_points', { ascending: false })
      .limit(10)

    if (profiles) {
      if (leaderboardView === 'points') {
        setLeaderboard(profiles)
      } else if (leaderboardView === 'streaks' || leaderboardView === 'combined') {
        const profilesWithStreaks = await Promise.all(
          profiles.map(async (profile) => {
            const { data: habits } = await supabase
              .from('habits')
              .select('current_streak')
              .eq('user_id', profile.id)

            const maxStreak = habits?.reduce(
              (max, h) => Math.max(max, h.current_streak),
              0
            ) || 0

            return { ...profile, current_streak: maxStreak }
          })
        )

        if (leaderboardView === 'streaks') {
          setLeaderboard(
            profilesWithStreaks.sort((a, b) => (b.current_streak || 0) - (a.current_streak || 0))
          )
        } else {
          setLeaderboard(
            profilesWithStreaks.sort(
              (a, b) =>
                b.total_points * 0.6 +
                (b.current_streak || 0) * 10 -
                (a.total_points * 0.6 + (a.current_streak || 0) * 10)
            )
          )
        }
      }
    }
  }

  const createCommunity = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newCommunityName.trim()) return

    await supabase.from('communities').insert([
      {
        name: newCommunityName,
        description: newCommunityDesc,
        created_by: user?.id,
        is_public: true,
      },
    ])

    setNewCommunityName('')
    setNewCommunityDesc('')
    setShowCreateForm(false)
    loadCommunities()
  }

  const getLeaderboardScore = (user: LeaderboardUser) => {
    if (leaderboardView === 'points') return user.total_points
    if (leaderboardView === 'streaks') return user.current_streak || 0
    return Math.round(user.total_points * 0.6 + (user.current_streak || 0) * 10)
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-emerald-100">Communities</h2>
          <p className="text-sm text-emerald-200/70 mt-1">
            Connect with others and compete on leaderboards
          </p>
        </div>

        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="px-4 py-2 rounded-lg bg-emerald-600/50 hover:bg-emerald-600/70 transition flex items-center gap-2 text-emerald-100"
        >
          <Plus className="w-4 h-4" />
          New Community
        </button>
      </header>

      {showCreateForm && (
        <div className="rounded-2xl p-6 bg-gradient-to-b from-emerald-900/40 to-black/20 border border-emerald-900/30">
          <h3 className="font-semibold text-lg text-emerald-100 mb-4">Create New Community</h3>
          <form onSubmit={createCommunity} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-emerald-200/80 mb-2">
                Community Name
              </label>
              <input
                type="text"
                value={newCommunityName}
                onChange={(e) => setNewCommunityName(e.target.value)}
                className="w-full px-4 py-3 bg-black/30 border border-emerald-900/30 rounded-lg text-white placeholder-emerald-200/40 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 transition"
                placeholder="e.g., Early Risers, Coding Warriors"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-emerald-200/80 mb-2">
                Description
              </label>
              <textarea
                value={newCommunityDesc}
                onChange={(e) => setNewCommunityDesc(e.target.value)}
                className="w-full px-4 py-3 bg-black/30 border border-emerald-900/30 rounded-lg text-white placeholder-emerald-200/40 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 transition"
                placeholder="What's this community about?"
                rows={3}
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-emerald-600/50 hover:bg-emerald-600/70 transition text-emerald-100"
              >
                Create Community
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

      <div className="rounded-2xl p-6 bg-gradient-to-b from-emerald-900/20 to-black/10 border border-emerald-900/20">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-emerald-100 text-lg">Global Leaderboard</h3>
          <div className="flex items-center gap-3">
            <button
              className={`px-3 py-1 rounded-lg transition ${
                activeTab === 'leaderboard'
                  ? 'bg-emerald-700/40 text-emerald-100'
                  : 'border border-emerald-700/30 text-emerald-200/70'
              }`}
              onClick={() => setActiveTab('leaderboard')}
            >
              Leaderboard
            </button>
            <button
              className={`px-3 py-1 rounded-lg transition ${
                activeTab === 'chat'
                  ? 'bg-emerald-700/40 text-emerald-100'
                  : 'border border-emerald-700/30 text-emerald-200/70'
              }`}
              onClick={() => setActiveTab('chat')}
            >
              Communities
            </button>
          </div>
        </div>

        {activeTab === 'leaderboard' ? (
          <div className="grid grid-cols-3 gap-6">
            <div className="col-span-2 p-4 rounded-lg bg-black/10 border border-emerald-900/20">
              <div className="flex items-center gap-3 mb-4">
                <button
                  className={`px-3 py-1 rounded-lg transition flex items-center gap-2 ${
                    leaderboardView === 'points'
                      ? 'bg-emerald-600/40 text-emerald-100'
                      : 'border border-emerald-700/30 text-emerald-200/70'
                  }`}
                  onClick={() => setLeaderboardView('points')}
                >
                  <Trophy className="w-4 h-4" />
                  By Points
                </button>
                <button
                  className={`px-3 py-1 rounded-lg transition flex items-center gap-2 ${
                    leaderboardView === 'streaks'
                      ? 'bg-emerald-600/40 text-emerald-100'
                      : 'border border-emerald-700/30 text-emerald-200/70'
                  }`}
                  onClick={() => setLeaderboardView('streaks')}
                >
                  <Flame className="w-4 h-4" />
                  By Streaks
                </button>
                <button
                  className={`px-3 py-1 rounded-lg transition flex items-center gap-2 ${
                    leaderboardView === 'combined'
                      ? 'bg-emerald-600/40 text-emerald-100'
                      : 'border border-emerald-700/30 text-emerald-200/70'
                  }`}
                  onClick={() => setLeaderboardView('combined')}
                >
                  <TrendingUp className="w-4 h-4" />
                  Combined Score
                </button>
              </div>

              <div className="space-y-3">
                {leaderboard.map((user, idx) => (
                  <div
                    key={user.id}
                    className="p-4 rounded-lg bg-black/10 border border-emerald-900/20 flex items-center justify-between hover:border-emerald-700/40 transition"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                          idx === 0
                            ? 'bg-gradient-to-br from-yellow-500 to-yellow-600 text-yellow-900'
                            : idx === 1
                            ? 'bg-gradient-to-br from-gray-400 to-gray-500 text-gray-900'
                            : idx === 2
                            ? 'bg-gradient-to-br from-orange-600 to-orange-700 text-orange-100'
                            : 'bg-emerald-700/30 text-emerald-100'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <div>
                        <div className="font-medium text-emerald-100">{user.username}</div>
                        <div className="text-xs text-emerald-200/70">
                          {leaderboardView === 'points' && `${user.current_streak || 0} day streak`}
                          {leaderboardView === 'streaks' && `${user.total_points} points`}
                          {leaderboardView === 'combined' &&
                            `${user.total_points} pts • ${user.current_streak || 0} streak`}
                        </div>
                      </div>
                    </div>
                    <div className="text-lg font-semibold text-emerald-100">
                      {getLeaderboardScore(user)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-black/10 border border-emerald-900/20">
              <h4 className="font-medium mb-3 text-emerald-100">About Scoring</h4>
              <div className="text-sm text-emerald-200/70 space-y-2">
                <p>
                  <strong className="text-emerald-200">Points:</strong> Earn 1 point per 2 minutes
                  of focused work
                </p>
                <p>
                  <strong className="text-emerald-200">Streaks:</strong> Maintain daily consistency
                  for each habit
                </p>
                <p>
                  <strong className="text-emerald-200">Combined:</strong> Score = Points × 0.6 +
                  Streak × 10
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {communities.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-emerald-200/70 mb-4">
                  No communities yet. Create the first one!
                </p>
              </div>
            ) : (
              communities.map((community) => (
                <div
                  key={community.id}
                  className="p-5 rounded-lg bg-black/10 border border-emerald-900/20 hover:border-emerald-700/40 transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg text-emerald-100 mb-1">
                        {community.name}
                      </h4>
                      <p className="text-sm text-emerald-200/70 mb-3">{community.description}</p>
                      <div className="flex items-center gap-2 text-xs text-emerald-200/60">
                        <Users className="w-4 h-4" />
                        {community.member_count} members
                      </div>
                    </div>
                    <button className="px-4 py-2 rounded-lg bg-emerald-600/50 hover:bg-emerald-600/70 transition text-emerald-100">
                      Join
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
