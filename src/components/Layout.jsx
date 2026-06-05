import { useAuth } from '../contexts/AuthContext'
import DynamicBackground from './DynamicBackground'

export default function Layout({ children }) {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen relative">
      {/* 动态粒子背景 */}
      <DynamicBackground />
      {/* 顶部导航 */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-[var(--border)] sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg animate-glow">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="flex items-center gap-2">
                <span className="sci-fi-title text-lg font-bold text-[var(--text-primary)]">
                  Bug<span className="text-[var(--neon-cyan)]">Tracker</span>
                </span>
                <span className="text-[10px] font-mono text-[var(--neon-cyan)] bg-[rgba(6,182,212,0.1)] px-1.5 py-0.5 rounded border border-[rgba(6,182,212,0.2)]">
                  v1.0
                </span>
              </div>
            </div>

            {/* 右侧信息 */}
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border)]">
                <div className="status-dot status-dot-active" />
                <span className="text-xs font-mono text-[var(--neon-green)]">ONLINE</span>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 bg-[var(--bg-tertiary)] rounded-lg">
                <div className="w-2 h-2 rounded-full bg-[var(--neon-cyan)]" />
                <span className="text-sm text-[var(--text-secondary)]">
                  {user?.name || user?.username}
                </span>
              </div>

              <button
                onClick={logout}
                className="btn btn-ghost text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                退出
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 主内容区域 */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 pb-20 relative z-10">
        {children}
      </main>

      {/* 底部状态栏 */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-[var(--border)] py-2 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center text-xs">
          <span className="font-mono text-[var(--text-muted)]">
            <span className="text-[var(--neon-cyan)]">BugTracker</span> Terminal v1.0.0
          </span>
          <span className="flex items-center gap-1.5">
            <span className="status-dot status-dot-active" />
            <span className="font-mono text-[var(--neon-green)]">系统运行中</span>
          </span>
        </div>
      </footer>
    </div>
  )
}
