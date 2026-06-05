import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import DynamicBackground from './DynamicBackground'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!username || !password) {
      setError('请输入用户名和密码')
      return
    }

    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 400))

    const success = login(username, password)
    if (!success) {
      setError('用户名或密码错误')
    }
    setIsLoading(false)
  }

  const fillAccount = (user, pass) => {
    setUsername(user)
    setPassword(pass)
    setError('')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* 动态粒子背景 */}
      <DynamicBackground />

      {/* 登录卡片 */}
      <div className="w-full max-w-md relative z-10">
        <div className="card p-8 shadow-xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl mb-4 shadow-lg animate-glow">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Bug<span className="text-[var(--neon-cyan)]">Tracker</span>
            </h1>
            <p className="text-[var(--text-muted)] text-sm mt-2 font-mono">测试人员工作台 // TESTER WORKSTATION</p>
          </div>

          {/* 登录表单 */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[var(--text-secondary)] text-sm font-medium mb-2">
                用户名
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="input"
                placeholder="请输入用户名"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-[var(--text-secondary)] text-sm font-medium mb-2">
                密码
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                placeholder="请输入密码"
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="p-3 bg-[var(--accent-red-bg)] border border-[rgba(239,68,68,0.2)] rounded-lg text-[var(--accent-red)] text-sm animate-fade-in">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary w-full justify-center"
            >
              {isLoading ? (
                <>
                  <span className="animate-spin">⟳</span>
                  登录中...
                </>
              ) : '登 录'}
            </button>
          </form>

          {/* 测试账号 */}
          <div className="mt-6 pt-6 border-t border-[var(--border)]">
            <p className="text-[var(--text-muted)] text-xs text-center mb-3">
              测试账号（点击自动填入）
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => fillAccount('admin', '123456')}
                className="px-4 py-2 bg-[var(--bg-tertiary)] hover:bg-[var(--primary-bg)] text-[var(--text-secondary)] hover:text-[var(--primary)] rounded-lg text-sm transition-colors"
              >
                管理员
              </button>
              <button
                onClick={() => fillAccount('zhangsan', '123456')}
                className="px-4 py-2 bg-[var(--bg-tertiary)] hover:bg-[var(--primary-bg)] text-[var(--text-secondary)] hover:text-[var(--primary)] rounded-lg text-sm transition-colors"
              >
                张三
              </button>
              <button
                onClick={() => fillAccount('lisi', '123456')}
                className="px-4 py-2 bg-[var(--bg-tertiary)] hover:bg-[var(--primary-bg)] text-[var(--text-secondary)] hover:text-[var(--primary)] rounded-lg text-sm transition-colors"
              >
                李四
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
