import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../contexts/AuthContext'
import { saveBugs } from '../utils/storage'
import BugList from './BugList'

const sampleBugs = [
  {
    id: 1,
    title: '商品价格显示不正常',
    module: '商品管理',
    severity: 'P1',
    assignee: '张三',
    status: '待解决',
    steps: '打开商品列表',
    expected: '显示正确价格',
    screenshots: [],
    logs: '',
    createdAt: '2026-06-04T10:00:00.000Z',
    updatedAt: '2026-06-04T10:00:00.000Z',
  },
  {
    id: 2,
    title: '订单列表白屏',
    module: '订单管理',
    severity: 'P0',
    assignee: '李四',
    status: '处理中',
    steps: '打开订单列表',
    expected: '显示列表',
    screenshots: [],
    logs: '',
    createdAt: '2026-06-04T11:00:00.000Z',
    updatedAt: '2026-06-04T11:00:00.000Z',
  },
  {
    id: 3,
    title: '搜索分页器不更新',
    module: '商品管理',
    severity: 'P2',
    assignee: '张三',
    status: '已解决',
    steps: '搜索商品',
    expected: '分页器更新',
    screenshots: [],
    logs: '',
    createdAt: '2026-06-04T12:00:00.000Z',
    updatedAt: '2026-06-04T12:00:00.000Z',
  },
]

function renderBugList() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <BugList />
      </AuthProvider>
    </MemoryRouter>
  )
}

describe('BugList 组件', () => {
  beforeEach(() => {
    localStorage.clear()
    saveBugs(sampleBugs)
  })

  it('渲染 Bug 列表', () => {
    renderBugList()
    expect(screen.getByText('商品价格显示不正常')).toBeInTheDocument()
    expect(screen.getByText('订单列表白屏')).toBeInTheDocument()
    expect(screen.getByText('搜索分页器不更新')).toBeInTheDocument()
  })

  it('显示统计信息', () => {
    renderBugList()
    expect(screen.getByText('全部')).toBeInTheDocument()
    // '待解决' 在统计卡片、筛选下拉框、表格 badge 中都会出现
    expect(screen.getAllByText('待解决').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('处理中').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('已解决').length).toBeGreaterThanOrEqual(1)
  })

  it('按标题搜索', async () => {
    const user = userEvent.setup()
    renderBugList()
    const searchInput = screen.getByPlaceholderText('搜索标题或模块...')
    await user.type(searchInput, '价格')
    expect(screen.getByText('商品价格显示不正常')).toBeInTheDocument()
    expect(screen.queryByText('订单列表白屏')).not.toBeInTheDocument()
  })

  it('按模块搜索', async () => {
    const user = userEvent.setup()
    renderBugList()
    const searchInput = screen.getByPlaceholderText('搜索标题或模块...')
    await user.type(searchInput, '订单')
    expect(screen.getByText('订单列表白屏')).toBeInTheDocument()
    expect(screen.queryByText('商品价格显示不正常')).not.toBeInTheDocument()
  })

  it('按等级筛选', async () => {
    const user = userEvent.setup()
    renderBugList()
    const severitySelect = screen.getByDisplayValue('所有等级')
    await user.selectOptions(severitySelect, 'P0')
    expect(screen.getByText('订单列表白屏')).toBeInTheDocument()
    expect(screen.queryByText('商品价格显示不正常')).not.toBeInTheDocument()
  })

  it('按状态筛选', async () => {
    const user = userEvent.setup()
    renderBugList()
    const statusSelect = screen.getByDisplayValue('所有状态')
    await user.selectOptions(statusSelect, '已解决')
    expect(screen.getByText('搜索分页器不更新')).toBeInTheDocument()
    expect(screen.queryByText('订单列表白屏')).not.toBeInTheDocument()
  })

  it('组合筛选', async () => {
    const user = userEvent.setup()
    renderBugList()
    await user.selectOptions(screen.getByDisplayValue('所有等级'), 'P1')
    await user.selectOptions(screen.getByDisplayValue('所有状态'), '待解决')
    expect(screen.getByText('商品价格显示不正常')).toBeInTheDocument()
    expect(screen.queryByText('订单列表白屏')).not.toBeInTheDocument()
  })

  it('空结果显示提示', async () => {
    const user = userEvent.setup()
    renderBugList()
    const searchInput = screen.getByPlaceholderText('搜索标题或模块...')
    await user.type(searchInput, '不存在的内容')
    expect(screen.getByText('暂无数据')).toBeInTheDocument()
  })

  it('显示新增 Bug 和导出按钮', () => {
    renderBugList()
    expect(screen.getByText('新增 Bug')).toBeInTheDocument()
    expect(screen.getByText('导出 ZIP')).toBeInTheDocument()
  })
})
