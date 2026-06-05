import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider, useAuth } from './AuthContext'

// 测试用内部组件
function TestComponent() {
  const { user, login, logout } = useAuth()

  return (
    <div>
      {user ? (
        <>
          <span data-testid="username">{user.username}</span>
          <span data-testid="name">{user.name}</span>
          <button onClick={logout}>退出</button>
        </>
      ) : (
        <span data-testid="not-logged-in">未登录</span>
      )}
      <button onClick={() => login('admin', '123456')}>登录admin</button>
      <button onClick={() => login('wrong', 'wrong')}>登录错误账号</button>
    </div>
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('初始状态未登录', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )
    expect(screen.getByTestId('not-logged-in')).toBeInTheDocument()
  })

  it('正确账号登录成功', async () => {
    const user = userEvent.setup()
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    await user.click(screen.getByText('登录admin'))
    expect(screen.getByTestId('username')).toHaveTextContent('admin')
    expect(screen.getByTestId('name')).toHaveTextContent('管理员')
  })

  it('错误账号登录失败', async () => {
    const user = userEvent.setup()
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    await user.click(screen.getByText('登录错误账号'))
    expect(screen.getByTestId('not-logged-in')).toBeInTheDocument()
  })

  it('退出登录', async () => {
    const user = userEvent.setup()
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    await user.click(screen.getByText('登录admin'))
    expect(screen.getByTestId('username')).toHaveTextContent('admin')

    await user.click(screen.getByText('退出'))
    expect(screen.getByTestId('not-logged-in')).toBeInTheDocument()
  })

  it('登录状态持久化到 localStorage', async () => {
    const user = userEvent.setup()
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    await user.click(screen.getByText('登录admin'))
    const saved = JSON.parse(localStorage.getItem('currentUser'))
    expect(saved.username).toBe('admin')
    expect(saved.name).toBe('管理员')
  })

  it('页面刷新后恢复登录状态', () => {
    localStorage.setItem('currentUser', JSON.stringify({ username: 'admin', name: '管理员' }))

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    expect(screen.getByTestId('username')).toHaveTextContent('admin')
  })
})
