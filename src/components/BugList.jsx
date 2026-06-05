import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getBugs, deleteBug, initSampleData } from '../utils/storage'
import { exportAsZip } from '../utils/yamlExport'
import { useAuth } from '../contexts/AuthContext'

const SEVERITY_BADGE = {
  P0: 'badge-p0',
  P1: 'badge-p1',
  P2: 'badge-p2',
  P3: 'badge-p3',
}

const STATUS_BADGE = {
  '待解决': 'badge-pending',
  '处理中': 'badge-processing',
  '已解决': 'badge-resolved',
}

export default function BugList() {
  const [bugs, setBugs] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterSeverity, setFilterSeverity] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const navigate = useNavigate()
  const { user } = useAuth()

  useEffect(() => {
    initSampleData()
    setBugs(getBugs())
  }, [])

  const handleDelete = (id, title) => {
    if (confirm(`确定要删除「${title}」吗？此操作不可恢复。`)) {
      deleteBug(id)
      setBugs(getBugs())
    }
  }

  const handleExport = async () => {
    await exportAsZip(filteredBugs, user?.name || user?.username)
  }

  const filteredBugs = bugs.filter(bug => {
    const matchesSearch = bug.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         bug.module.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSeverity = !filterSeverity || bug.severity === filterSeverity
    const matchesStatus = !filterStatus || bug.status === filterStatus
    return matchesSearch && matchesSeverity && matchesStatus
  })

  const stats = {
    total: bugs.length,
    pending: bugs.filter(b => b.status === '待解决').length,
    processing: bugs.filter(b => b.status === '处理中').length,
    resolved: bugs.filter(b => b.status === '已解决').length,
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Bug 列表
          </h1>
          <p className="text-[var(--text-muted)] text-sm mt-1">
            共 {filteredBugs.length} 条记录
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button onClick={handleExport} className="btn btn-primary">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            导出 ZIP
          </button>
          <button onClick={() => navigate('/bug/new')} className="btn btn-primary">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            新增 Bug
          </button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="text-[var(--text-muted)] text-sm">全部</div>
          <div className="text-2xl font-bold text-[var(--text-primary)] mt-1">{stats.total}</div>
        </div>
        <div className="card p-4">
          <div className="text-[var(--text-muted)] text-sm">待解决</div>
          <div className="text-2xl font-bold text-[var(--accent-orange)] mt-1">{stats.pending}</div>
        </div>
        <div className="card p-4">
          <div className="text-[var(--text-muted)] text-sm">处理中</div>
          <div className="text-2xl font-bold text-[var(--primary)] mt-1">{stats.processing}</div>
        </div>
        <div className="card p-4">
          <div className="text-[var(--text-muted)] text-sm">已解决</div>
          <div className="text-2xl font-bold text-[var(--accent-green)] mt-1">{stats.resolved}</div>
        </div>
      </div>

      {/* 搜索和筛选 */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 min-w-0">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="搜索标题或模块..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input w-full"
              style={{ paddingLeft: '36px' }}
            />
          </div>

          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="input w-full sm:w-36 shrink-0"
          >
            <option value="">所有等级</option>
            <option value="P0">P0 - 致命</option>
            <option value="P1">P1 - 严重</option>
            <option value="P2">P2 - 一般</option>
            <option value="P3">P3 - 轻微</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input w-full sm:w-36 shrink-0"
          >
            <option value="">所有状态</option>
            <option value="待解决">待解决</option>
            <option value="处理中">处理中</option>
            <option value="已解决">已解决</option>
          </select>
        </div>
      </div>

      {/* Bug 表格 */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th className="w-20">编号</th>
                <th>标题</th>
                <th className="w-28">模块</th>
                <th className="w-20">等级</th>
                <th className="w-28">指派人员</th>
                <th className="w-24">状态</th>
                <th className="w-28">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredBugs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-16">
                    <div className="text-[var(--text-muted)]">
                      <svg className="w-12 h-12 mx-auto mb-3 text-[var(--border)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p>暂无数据</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredBugs.map((bug, index) => (
                  <tr
                    key={bug.id}
                    className="animate-slide-in"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <td className="font-mono text-[var(--text-muted)] text-sm">
                      #{bug.id}
                    </td>
                    <td>
                      <button
                        onClick={() => navigate(`/bug/${bug.id}`)}
                        className="text-[var(--primary)] hover:text-[var(--primary-dark)] hover:underline text-left font-medium"
                      >
                        {bug.title}
                      </button>
                    </td>
                    <td className="text-[var(--text-secondary)]">
                      {bug.module}
                    </td>
                    <td>
                      <span className={`badge ${SEVERITY_BADGE[bug.severity]}`}>
                        {bug.severity}
                      </span>
                    </td>
                    <td className="text-[var(--text-secondary)]">
                      {bug.assignee}
                    </td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[bug.status]}`}>
                        {bug.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/bug/${bug.id}/edit`)}
                          className="btn btn-ghost text-sm px-2 py-1"
                        >
                          编辑
                        </button>
                        <button
                          onClick={() => handleDelete(bug.id, bug.title)}
                          className="btn btn-ghost text-sm px-2 py-1 text-[var(--accent-red)] hover:bg-[var(--accent-red-bg)]"
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
