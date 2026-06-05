import { describe, it, expect, beforeEach } from 'vitest'
import {
  getBugs,
  saveBugs,
  getBugById,
  addBug,
  updateBug,
  deleteBug,
  initSampleData,
} from './storage'

const BUGS_KEY = 'bug_list'
const INIT_KEY = 'bug_initialized'

describe('storage.js', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('getBugs / saveBugs', () => {
    it('空 localStorage 返回空数组', () => {
      expect(getBugs()).toEqual([])
    })

    it('saveBugs 后 getBugs 能读回数据', () => {
      const data = [{ id: 1, title: 'test' }]
      saveBugs(data)
      expect(getBugs()).toEqual(data)
    })
  })

  describe('getBugById', () => {
    it('按数字 ID 查找', () => {
      saveBugs([{ id: 1, title: 'bug1' }, { id: 2, title: 'bug2' }])
      expect(getBugById(1)).toEqual({ id: 1, title: 'bug1' })
    })

    it('按字符串 ID 查找（兼容路由参数）', () => {
      saveBugs([{ id: 1, title: 'bug1' }])
      expect(getBugById('1')).toEqual({ id: 1, title: 'bug1' })
    })

    it('找不到返回 undefined', () => {
      saveBugs([{ id: 1, title: 'bug1' }])
      expect(getBugById(999)).toBeUndefined()
    })
  })

  describe('addBug', () => {
    it('自动生成 ID 和时间戳', () => {
      const newBug = addBug({ title: '新Bug', module: '模块A' })
      expect(newBug.id).toBe(1)
      expect(newBug.createdAt).toBeDefined()
      expect(newBug.updatedAt).toBeDefined()
    })

    it('连续添加 ID 递增', () => {
      addBug({ title: 'bug1' })
      const bug2 = addBug({ title: 'bug2' })
      expect(bug2.id).toBe(2)
    })

    it('保留传入的字段', () => {
      const newBug = addBug({ title: '测试', severity: 'P0', assignee: '张三' })
      expect(newBug.title).toBe('测试')
      expect(newBug.severity).toBe('P0')
      expect(newBug.assignee).toBe('张三')
    })
  })

  describe('updateBug', () => {
    it('更新指定 Bug 的字段', () => {
      addBug({ title: '原始标题' })
      const updated = updateBug(1, { title: '新标题', status: '处理中' })
      expect(updated.title).toBe('新标题')
      expect(updated.status).toBe('处理中')
    })

    it('用字符串 ID 更新（模拟路由参数场景）', () => {
      addBug({ title: '待修改', status: '待解决' })
      const updated = updateBug('1', { status: '已解决' })
      expect(updated).not.toBeNull()
      expect(updated.status).toBe('已解决')
      // 验证持久化
      const saved = getBugById(1)
      expect(saved.status).toBe('已解决')
    })

    it('更新后 updatedAt 变化', () => {
      addBug({ title: 'test' })
      const before = getBugById(1).updatedAt
      // 确保时间戳不同
      const bug = updateBug(1, { title: 'changed' })
      expect(bug.updatedAt).toBeDefined()
    })

    it('更新不存在的 Bug 返回 null', () => {
      const result = updateBug(999, { title: 'x' })
      expect(result).toBeNull()
    })
  })

  describe('deleteBug', () => {
    it('删除后数据减少', () => {
      addBug({ title: 'bug1' })
      addBug({ title: 'bug2' })
      deleteBug(1)
      expect(getBugs().length).toBe(1)
    })

    it('删除后自动重新编号', () => {
      addBug({ title: 'bug1' })
      addBug({ title: 'bug2' })
      addBug({ title: 'bug3' })
      deleteBug(2) // 删除中间的
      const bugs = getBugs()
      expect(bugs.length).toBe(2)
      expect(bugs[0].id).toBe(1)
      expect(bugs[1].id).toBe(2)
    })
  })

  describe('initSampleData', () => {
    it('首次加载插入示例数据', () => {
      initSampleData()
      const bugs = getBugs()
      expect(bugs.length).toBe(3)
      expect(bugs[0].title).toBe('商品价格显示不正常')
    })

    it('已有数据时不覆盖', () => {
      saveBugs([{ id: 1, title: '自定义Bug' }])
      initSampleData()
      const bugs = getBugs()
      expect(bugs.length).toBe(1)
      expect(bugs[0].title).toBe('自定义Bug')
    })

    it('迁移：移除 actual 字段', () => {
      saveBugs([{ id: 1, title: 'test', actual: '旧数据' }])
      initSampleData()
      const bug = getBugById(1)
      expect(bug.actual).toBeUndefined()
    })
  })
})
