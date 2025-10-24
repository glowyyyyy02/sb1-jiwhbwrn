import React from 'react'
import { Home, CheckSquare, Clock, Users, Sparkles, Settings } from 'lucide-react'

interface SidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  dark: boolean
  setDark: (dark: boolean) => void
}

export default function Sidebar({ activeTab, setActiveTab, dark, setDark }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'habits', label: 'Habits', icon: CheckSquare },
    { id: 'timers', label: 'Timers', icon: Clock },
    { id: 'communities', label: 'Communities', icon: Users },
    { id: 'ai', label: 'AI Teacher', icon: Sparkles },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  return (
    <aside className="rounded-2xl p-6 shadow-xl h-[88vh] sticky top-6 bg-gradient-to-b from-emerald-900/60 to-black/60 flex flex-col justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-emerald-300 mb-6 flex items-center gap-2">
          <Sparkles className="w-6 h-6" />
          HabitAI
        </h1>
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full text-left py-3 px-4 rounded-lg transition-all flex items-center gap-3 ${
                activeTab === item.id
                  ? 'bg-emerald-700/40 text-emerald-100'
                  : 'hover:bg-black/20 text-emerald-200/80'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-emerald-900/30">
        <div className="text-sm">
          <div className="font-medium text-emerald-200">Theme</div>
          <div className="text-xs text-emerald-200/70">{dark ? 'Dark' : 'Light'}</div>
        </div>
        <button
          onClick={() => setDark(!dark)}
          className="px-3 py-2 rounded-md bg-emerald-600/30 hover:bg-emerald-600/50 transition text-sm text-emerald-100"
        >
          Toggle
        </button>
      </div>
    </aside>
  )
}
