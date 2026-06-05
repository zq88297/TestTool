import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

// 预设用户
const PRESET_USERS = [
  { username: 'admin', password: '123456', name: '管理员' },
  { username: 'zhangsan', password: '123456', name: '张三' },
  { username: 'lisi', password: '123456', name: '李四' },
]

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    // 从 localStorage 恢复登录状态
    const savedUser = localStorage.getItem('currentUser')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
  }, [])

  const login = (username, password) => {
    const foundUser = PRESET_USERS.find(
      u => u.username === username && u.password === password
    )
    if (foundUser) {
      const userData = { username: foundUser.username, name: foundUser.name }
      setUser(userData)
      localStorage.setItem('currentUser', JSON.stringify(userData))
      return true
    }
    return false
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('currentUser')
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
