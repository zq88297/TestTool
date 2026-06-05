import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getBugById } from '../utils/storage'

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

export default function BugDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [bug, setBug] = useState(null)

  useEffect(() => {
    const foundBug = getBugById(id)
    if (foundBug) {
      setBug(foundBug)
    } else {
      navigate('/')
    }
  }, [id, navigate])

  if (!bug) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-[var(--text-muted)] animate-pulse">加载中...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 顶部操作栏 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="btn btn-ghost"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            返回列表
          </button>
        </div>

        <button
          onClick={() => navigate(`/bug/${bug.id}/edit`)}
          className="btn btn-primary"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          编辑 Bug
        </button>
      </div>

      {/* 标题区域 */}
      <div className="card p-6">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="text-[var(--text-muted)] font-mono text-sm">#{bug.id}</span>
          <span className={`badge ${SEVERITY_BADGE[bug.severity]}`}>{bug.severity}</span>
          <span className={`badge ${STATUS_BADGE[bug.status]}`}>{bug.status}</span>
        </div>
        <h1 className="text-xl font-bold text-[var(--text-primary)]">
          {bug.title}
        </h1>
      </div>

      {/* 基本信息 */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
          基本信息
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <label className="block text-[var(--text-muted)] text-sm mb-1">模块</label>
            <p className="text-[var(--primary)] font-medium">{bug.module}</p>
          </div>
          <div>
            <label className="block text-[var(--text-muted)] text-sm mb-1">指派人员</label>
            <p className="text-[var(--text-primary)]">{bug.assignee}</p>
          </div>
          <div>
            <label className="block text-[var(--text-muted)] text-sm mb-1">创建时间</label>
            <p className="text-[var(--text-secondary)] text-sm">
              {new Date(bug.createdAt).toLocaleString('zh-CN')}
            </p>
          </div>
          <div>
            <label className="block text-[var(--text-muted)] text-sm mb-1">更新时间</label>
            <p className="text-[var(--text-secondary)] text-sm">
              {new Date(bug.updatedAt).toLocaleString('zh-CN')}
            </p>
          </div>
        </div>
      </div>

      {/* 复现步骤 */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
          复现步骤
        </h2>
        <div className="bg-[var(--bg-tertiary)] rounded-lg p-4">
          <p className="text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">
            {bug.steps}
          </p>
        </div>
      </div>

      {/* 期望结果 */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 bg-[var(--accent-green-bg)] rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-[var(--accent-green)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-[var(--accent-green)]">期望结果</h2>
        </div>
        <div className="bg-[var(--accent-green-bg)] rounded-lg p-4">
          <p className="text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">
            {bug.expected}
          </p>
        </div>
      </div>

      {/* 截图 */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
          截图
        </h2>

        {bug.screenshots && bug.screenshots.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {bug.screenshots.map((screenshot, index) => (
              <div
                key={index}
                className="rounded-lg border border-[var(--border)] overflow-hidden hover:border-[var(--primary)] transition-colors"
              >
                {typeof screenshot === 'string' && screenshot.startsWith('data:') ? (
                  <img
                    src={screenshot}
                    alt={`截图 ${index + 1}`}
                    className="w-full aspect-video object-cover"
                  />
                ) : (
                  <div className="aspect-video bg-[var(--bg-tertiary)] flex flex-col items-center justify-center p-4">
                    <svg className="w-8 h-8 text-[var(--text-muted)] mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-[var(--text-muted)] text-xs text-center break-all">
                      {screenshot}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[var(--bg-tertiary)] rounded-lg p-8 text-center">
            <p className="text-[var(--text-muted)]">暂无截图</p>
          </div>
        )}
      </div>

      {/* 日志信息 */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
          日志信息
        </h2>

        {bug.logs ? (
          <pre className="code-block rounded-lg">
            {bug.logs}
          </pre>
        ) : (
          <div className="bg-[var(--bg-tertiary)] rounded-lg p-8 text-center">
            <p className="text-[var(--text-muted)]">暂无日志</p>
          </div>
        )}
      </div>

      {/* 解决方式 */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-[var(--primary)] mb-4">
          解决方式
        </h2>

        {bug.solution ? (
          <div className="bg-[var(--primary-bg)] rounded-lg p-4">
            <p className="text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">
              {bug.solution}
            </p>
          </div>
        ) : bug.status === '已解决' ? (
          <div className="bg-[var(--bg-tertiary)] rounded-lg p-8 text-center">
            <p className="text-[var(--text-muted)]">暂未填写解决方式</p>
            <button
              onClick={() => navigate(`/bug/${bug.id}/edit`)}
              className="btn btn-primary mt-3 text-sm"
            >
              去填写
            </button>
          </div>
        ) : (
          <div className="bg-[var(--bg-tertiary)] rounded-lg p-8 text-center">
            <p className="text-[var(--text-muted)]">暂无解决方式</p>
          </div>
        )}
      </div>
    </div>
  )
}
