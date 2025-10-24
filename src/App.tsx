import { useEffect, useState } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Auth from './components/Auth'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import HabitsView from './components/HabitsView'
import CommunitiesView from './components/CommunitiesView'
import { LogOut } from 'lucide-react'

function AppContent() {
  const { user, loading, signOut } = useAuth()
  const [dark, setDark] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-black to-emerald-950 flex items-center justify-center">
        <div className="text-emerald-300 text-lg">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <Auth />
  }

  return (
    <div className={`min-h-screen ${dark ? 'bg-black text-gray-100' : 'bg-white text-slate-900'}`}>
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-[260px_1fr] gap-6">
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            dark={dark}
            setDark={setDark}
          />

          <main>
            <div className="flex justify-end mb-4">
              <button
                onClick={signOut}
                className="px-4 py-2 rounded-lg border border-emerald-700/30 hover:bg-red-700/20 transition flex items-center gap-2 text-emerald-100"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>

            {activeTab === 'dashboard' && <Dashboard />}
            {activeTab === 'habits' && <HabitsView />}
            {activeTab === 'communities' && <CommunitiesView />}
            {activeTab === 'timers' && <Dashboard />}
            {activeTab === 'ai' && (
              <div className="rounded-2xl p-8 bg-gradient-to-b from-emerald-900/40 to-black/20 border border-emerald-900/20 text-center">
                <h2 className="text-2xl font-bold text-emerald-100 mb-3">AI Teacher</h2>
                <p className="text-emerald-200/70">
                  Advanced AI insights coming soon. Get personalized recommendations based on your
                  habit patterns.
                </p>
              </div>
            )}
            {activeTab === 'settings' && (
              <div className="rounded-2xl p-8 bg-gradient-to-b from-emerald-900/40 to-black/20 border border-emerald-900/20">
                <h2 className="text-2xl font-bold text-emerald-100 mb-6">Settings</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-black/20">
                    <div>
                      <div className="font-medium text-emerald-100">Theme</div>
                      <div className="text-sm text-emerald-200/70">
                        Choose your preferred color scheme
                      </div>
                    </div>
                    <button
                      onClick={() => setDark(!dark)}
                      className="px-4 py-2 rounded-lg bg-emerald-600/50 hover:bg-emerald-600/70 transition text-emerald-100"
                    >
                      {dark ? 'Dark' : 'Light'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
