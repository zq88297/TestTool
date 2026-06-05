import { describe, it, expect } from 'vitest'
import yaml from 'js-yaml'
import { exportBugsToYaml } from './yamlExport'

describe('yamlExport.js', () => {
  const sampleBugs = [
    {
      id: 1,
      title: '商品价格显示不正常',
      module: '商品管理',
      severity: 'P1',
      steps: '打开商品列表',
      expected: '显示正确价格',
      screenshots: ['price.png'],
      logs: 'GET /api/products → 200',
    },
    {
      id: 2,
      title: '订单列表白屏',
      module: '订单管理',
      severity: 'P0',
      steps: '打开订单列表',
      expected: '显示列表',
      screenshots: [],
      logs: '',
    },
  ]

  describe('exportBugsToYaml', () => {
    it('输出合法 YAML', () => {
      const result = exportBugsToYaml(sampleBugs, '张三')
      const parsed = yaml.load(result)
      expect(parsed).toBeDefined()
      expect(parsed.batch).toBeDefined()
    })

    it('包含批次信息', () => {
      const result = exportBugsToYaml(sampleBugs, '张三')
      const parsed = yaml.load(result)
      expect(parsed.batch.tester).toBe('张三')
      expect(parsed.batch.date).toBeDefined()
      expect(parsed.batch.build).toBeDefined()
    })

    it('Bug 数量正确', () => {
      const result = exportBugsToYaml(sampleBugs, '张三')
      const parsed = yaml.load(result)
      expect(parsed.batch.bugs.length).toBe(2)
    })

    it('Bug 字段映射正确', () => {
      const result = exportBugsToYaml(sampleBugs, '张三')
      const parsed = yaml.load(result)
      const bug1 = parsed.batch.bugs[0]
      expect(bug1.id).toBe('bug_1')
      expect(bug1.title).toBe('商品价格显示不正常')
      expect(bug1.module).toBe('商品管理')
      expect(bug1.severity).toBe('P1')
      expect(bug1.steps).toBe('打开商品列表')
      expect(bug1.expected).toBe('显示正确价格')
    })

    it('截图路径映射（普通文件名保留）', () => {
      const result = exportBugsToYaml(sampleBugs, '张三')
      const parsed = yaml.load(result)
      expect(parsed.batch.bugs[0].screenshots).toEqual(['price.png'])
    })

    it('截图路径映射（dataUrl 转为路径）', () => {
      const bugs = [{
        id: 1,
        title: 'test',
        module: 'm',
        severity: 'P2',
        steps: '',
        expected: '',
        screenshots: ['data:image/png;base64,abc123'],
        logs: '',
      }]
      const result = exportBugsToYaml(bugs, 'test')
      const parsed = yaml.load(result)
      expect(parsed.batch.bugs[0].screenshots[0]).toMatch(/^screenshots\/bug_1_screenshot1\.png$/)
    })

    it('空截图列表', () => {
      const result = exportBugsToYaml(sampleBugs, '张三')
      const parsed = yaml.load(result)
      expect(parsed.batch.bugs[1].screenshots).toEqual([])
    })

    it('日志字段映射', () => {
      const result = exportBugsToYaml(sampleBugs, '张三')
      const parsed = yaml.load(result)
      expect(parsed.batch.bugs[0].network_logs).toBe('GET /api/products → 200')
      expect(parsed.batch.bugs[1].network_logs).toBe('')
    })

    it('tester 为空时默认 unknown', () => {
      const result = exportBugsToYaml(sampleBugs, null)
      const parsed = yaml.load(result)
      expect(parsed.batch.tester).toBe('unknown')
    })
  })
})
