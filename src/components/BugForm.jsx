import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getBugById, addBug, updateBug } from '../utils/storage'
import { useAuth } from '../contexts/AuthContext'

export default function BugForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const isEditing = id && id !== 'new'

  const [formData, setFormData] = useState({
    title: '',
    module: '',
    severity: 'P1',
    assignee: user?.name || user?.username || '',
    status: '待解决',
    steps: '',
    expected: '',
    screenshots: '',
    logs: '',
    solution: '',
  })

  const [screenshots, setScreenshots] = useState([]) // {name, dataUrl}
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (isEditing) {
      const bug = getBugById(id)
      if (bug) {
        setFormData({
          ...bug,
          screenshots: '',
        })
        if (bug.screenshots && Array.isArray(bug.screenshots)) {
          setScreenshots(bug.screenshots.map(s =>
            typeof s === 'string' && s.startsWith('data:') ? { name: '截图', dataUrl: s } : { name: s, dataUrl: null }
          ))
        }
      }
    }
  }, [id, isEditing])

  const processFiles = useCallback((files) => {
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return
      const reader = new FileReader()
      reader.onload = (e) => {
        setScreenshots(prev => [...prev, { name: file.name, dataUrl: e.target.result }])
      }
      reader.readAsDataURL(file)
    })
  }, [])

  const handlePaste = useCallback((e) => {
    const items = e.clipboardData?.items
    if (!items) return
    const imageFiles = []
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile()
        if (file) imageFiles.push(file)
      }
    }
    if (imageFiles.length > 0) {
      e.preventDefault()
      processFiles(imageFiles)
    }
  }, [processFiles])

  const removeScreenshot = (index) => {
    setScreenshots(prev => prev.filter((_, i) => i !== index))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const bugData = {
      ...formData,
      screenshots: screenshots.map(s => s.dataUrl || s.name),
    }

    if (isEditing) {
      updateBug(id, bugData)
    } else {
      addBug(bugData)
    }

    navigate('/')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 页面标题 */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/')}
          className="btn btn-ghost"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          返回
        </button>
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">
            {isEditing ? '编辑 Bug' : '新增 Bug'}
          </h1>
          <p className="text-[var(--text-muted)] text-sm mt-1">
            {isEditing ? `修改 Bug #${id}` : '创建新的 Bug 记录'}
          </p>
        </div>
      </div>

      {/* 表单 */}
      <form onSubmit={handleSubmit} onPaste={handlePaste} className="space-y-6">
        {/* Bug 标题 */}
        <div className="card p-6">
          <label className="block text-[var(--text-secondary)] text-sm font-medium mb-2">
            Bug 标题 <span className="text-[var(--accent-red)]">*</span>
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="input text-lg"
            placeholder="简要描述 Bug..."
          />
        </div>

        {/* 基本信息 */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
            基本信息
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[var(--text-secondary)] text-sm font-medium mb-2">
                模块 <span className="text-[var(--accent-red)]">*</span>
              </label>
              <input
                type="text"
                name="module"
                value={formData.module}
                onChange={handleChange}
                required
                className="input"
                placeholder="例如：商品管理"
              />
            </div>

            <div>
              <label className="block text-[var(--text-secondary)] text-sm font-medium mb-2">
                等级 <span className="text-[var(--accent-red)]">*</span>
              </label>
              <select
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                required
                className="input"
              >
                <option value="P0">P0 - 致命</option>
                <option value="P1">P1 - 严重</option>
                <option value="P2">P2 - 一般</option>
                <option value="P3">P3 - 轻微</option>
              </select>
            </div>

            <div>
              <label className="block text-[var(--text-secondary)] text-sm font-medium mb-2">
                指派人员 <span className="text-[var(--accent-red)]">*</span>
              </label>
              <input
                type="text"
                name="assignee"
                value={formData.assignee}
                onChange={handleChange}
                required
                className="input"
                placeholder="输入指派人员"
              />
            </div>

            <div>
              <label className="block text-[var(--text-secondary)] text-sm font-medium mb-2">
                状态
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="input"
              >
                <option value="待解决">待解决</option>
                <option value="处理中">处理中</option>
                <option value="已解决">已解决</option>
              </select>
            </div>
          </div>
        </div>

        {/* 复现步骤 */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
            复现步骤 <span className="text-[var(--accent-red)]">*</span>
          </h2>
          <textarea
            name="steps"
            value={formData.steps}
            onChange={handleChange}
            required
            rows={5}
            className="input font-mono text-sm"
            placeholder="详细描述复现步骤...&#10;1. 打开页面&#10;2. 点击按钮&#10;3. 查看结果"
          />
        </div>

        {/* 期望结果 */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-[var(--accent-green)] mb-4">
            期望结果 <span className="text-[var(--accent-red)]">*</span>
          </h2>
          <textarea
            name="expected"
            value={formData.expected}
            onChange={handleChange}
            required
            rows={4}
            className="input"
            placeholder="期望的正确行为..."
          />
        </div>

        {/* 截图 */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
            截图
          </h2>

          {/* 上传区域 */}
          <div
            onPaste={handlePaste}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[var(--border)] hover:border-[var(--primary)] rounded-xl p-8 text-center cursor-pointer transition-colors bg-[var(--bg-tertiary)]"
          >
            <svg className="w-10 h-10 mx-auto mb-3 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-[var(--text-secondary)] font-medium">
              点击上传 或 直接粘贴截图
            </p>
            <p className="text-[var(--text-muted)] text-sm mt-1">
              支持 Ctrl+V 粘贴、拖拽、点击选择图片
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => processFiles(e.target.files)}
            />
          </div>

          {/* 已上传截图预览 */}
          {screenshots.length > 0 && (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
              {screenshots.map((s, index) => (
                <div key={index} className="relative group">
                  {s.dataUrl ? (
                    <img
                      src={s.dataUrl}
                      alt={s.name}
                      className="w-full aspect-video object-cover rounded-lg border border-[var(--border)]"
                    />
                  ) : (
                    <div className="w-full aspect-video bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border)] flex items-center justify-center">
                      <span className="text-[var(--text-muted)] text-xs">{s.name}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); removeScreenshot(index) }}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-[var(--accent-red)] text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
                  >
                    ✕
                  </button>
                  <p className="text-[var(--text-muted)] text-xs mt-1 truncate">{s.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 日志信息 */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
            日志信息
          </h2>
          <textarea
            name="logs"
            value={formData.logs}
            onChange={handleChange}
            rows={8}
            className="input font-mono text-sm"
            placeholder="粘贴相关日志...&#10;GET /api/products → 200&#10;TypeError: Cannot read property..."
          />
        </div>

        {/* 解决方式 */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-[var(--primary)] mb-4">
            解决方式
          </h2>
          <textarea
            name="solution"
            value={formData.solution}
            onChange={handleChange}
            rows={5}
            className="input"
            placeholder="描述如何修复这个 Bug..."
          />
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center justify-end gap-4 pb-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn btn-secondary"
          >
            取消
          </button>
          <button type="submit" className="btn btn-primary">
            {isEditing ? '保存修改' : '创建 Bug'}
          </button>
        </div>
      </form>
    </div>
  )
}
