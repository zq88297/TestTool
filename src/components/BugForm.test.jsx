import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../contexts/AuthContext'
import { saveBugs, addBug } from '../utils/storage'
import BugForm from './BugForm'

function renderForm(route = '/bug/new') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <Routes>
          <Route path="/bug/new" element={<BugForm />} />
          <Route path="/bug/:id/edit" element={<BugForm />} />
          <Route path="/" element={<div>首页</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('BugForm 组件', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('新增模式', () => {
    it('渲染新增表单', () => {
      renderForm()
      expect(screen.getByText('新增 Bug')).toBeInTheDocument()
      expect(screen.getByText('创建 Bug')).toBeInTheDocument()
    })

    it('必填字段为空时提交失败', async () => {
      const user = userEvent.setup()
      renderForm()
      // 标题是 required，尝试提交空表单
      await user.click(screen.getByText('创建 Bug'))
      // 应该停留在表单页面
      expect(screen.getByText('新增 Bug')).toBeInTheDocument()
    })

    it('填写完整表单并提交', async () => {
      const user = userEvent.setup()
      renderForm()

      await user.type(screen.getByPlaceholderText('简要描述 Bug...'), '新发现的Bug')
      await user.type(screen.getByPlaceholderText('例如：商品管理'), '用户管理')
      await user.type(screen.getByPlaceholderText('输入指派人员'), '王五')
      await user.type(screen.getByPlaceholderText(/详细描述复现步骤/), '1. 打开页面\n2. 点击按钮')
      await user.type(screen.getByPlaceholderText('期望的正确行为...'), '正确显示')
      await user.click(screen.getByText('创建 Bug'))

      // 提交后应跳转到首页
      expect(await screen.findByText('首页')).toBeInTheDocument()
    })

    it('默认等级为 P1，状态为待解决', () => {
      renderForm()
      expect(screen.getByDisplayValue('P1 - 严重')).toBeInTheDocument()
      expect(screen.getByDisplayValue('待解决')).toBeInTheDocument()
    })

    it('显示返回按钮', () => {
      renderForm()
      expect(screen.getByText('返回')).toBeInTheDocument()
    })
  })

  describe('编辑模式', () => {
    it('渲染编辑表单并回显数据', async () => {
      addBug({
        title: '测试Bug',
        module: '测试模块',
        severity: 'P0',
        assignee: '张三',
        status: '处理中',
        steps: '复现步骤',
        expected: '期望结果',
      })

      renderForm('/bug/1/edit')
      expect(screen.getByText('编辑 Bug')).toBeInTheDocument()
      expect(screen.getByDisplayValue('测试Bug')).toBeInTheDocument()
      expect(screen.getByDisplayValue('测试模块')).toBeInTheDocument()
      expect(screen.getByDisplayValue('P0 - 致命')).toBeInTheDocument()
    })

    it('保存修改后跳转', async () => {
      const user = userEvent.setup()
      addBug({
        title: '原始标题',
        module: '模块',
        severity: 'P1',
        assignee: '张三',
        steps: '步骤',
        expected: '期望',
      })

      renderForm('/bug/1/edit')
      const titleInput = screen.getByDisplayValue('原始标题')
      await user.clear(titleInput)
      await user.type(titleInput, '修改后的标题')
      await user.click(screen.getByText('保存修改'))

      expect(await screen.findByText('首页')).toBeInTheDocument()
    })
  })
})
