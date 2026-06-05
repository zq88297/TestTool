import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../contexts/AuthContext'
import Login from './Login'

function renderLogin() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('Login 组件', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('渲染登录表单', () => {
    renderLogin()
    expect(screen.getByPlaceholderText('请输入用户名')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('请输入密码')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '登 录' })).toBeInTheDocument()
  })

  it('空表单提交显示错误', async () => {
    const user = userEvent.setup()
    renderLogin()
    await user.click(screen.getByRole('button', { name: '登 录' }))
    expect(screen.getByText('请输入用户名和密码')).toBeInTheDocument()
  })

  it('错误账号显示错误提示', async () => {
    const user = userEvent.setup()
    renderLogin()
    await user.type(screen.getByPlaceholderText('请输入用户名'), 'wrong')
    await user.type(screen.getByPlaceholderText('请输入密码'), 'wrong')
    await user.click(screen.getByRole('button', { name: '登 录' }))
    expect(await screen.findByText('用户名或密码错误')).toBeInTheDocument()
  })

  it('正确账号登录成功', async () => {
    const user = userEvent.setup()
    renderLogin()
    await user.type(screen.getByPlaceholderText('请输入用户名'), 'admin')
    await user.type(screen.getByPlaceholderText('请输入密码'), '123456')
    await user.click(screen.getByRole('button', { name: '登 录' }))
    // 登录成功后不应显示错误提示
    await new Promise(r => setTimeout(r, 500))
    expect(screen.queryByText('用户名或密码错误')).not.toBeInTheDocument()
    expect(screen.queryByText('请输入用户名和密码')).not.toBeInTheDocument()
  })

  it('测试账号按钮自动填入', async () => {
    const user = userEvent.setup()
    renderLogin()
    await user.click(screen.getByText('管理员'))
    expect(screen.getByPlaceholderText('请输入用户名')).toHaveValue('admin')
    expect(screen.getByPlaceholderText('请输入密码')).toHaveValue('123456')
  })

  it('显示三个测试账号按钮', () => {
    renderLogin()
    expect(screen.getByText('管理员')).toBeInTheDocument()
    expect(screen.getByText('张三')).toBeInTheDocument()
    expect(screen.getByText('李四')).toBeInTheDocument()
  })
})
