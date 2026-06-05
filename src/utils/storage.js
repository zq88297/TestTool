const BUGS_KEY = 'bug_list'
const INIT_KEY = 'bug_initialized'

// 获取所有 Bug
export function getBugs() {
  const data = localStorage.getItem(BUGS_KEY)
  return data ? JSON.parse(data) : []
}

// 保存所有 Bug
export function saveBugs(bugs) {
  localStorage.setItem(BUGS_KEY, JSON.stringify(bugs))
}

// 获取下一个顺序编号（根据当前Bug数量）
function getNextBugNumber() {
  const bugs = getBugs()
  return bugs.length + 1
}

// 获取单个 Bug
export function getBugById(id) {
  const bugs = getBugs()
  const numId = Number(id)
  return bugs.find(bug => bug.id === numId || bug.id === id)
}

// 添加 Bug
export function addBug(bug) {
  const bugs = getBugs()
  const newBug = {
    ...bug,
    id: getNextBugNumber(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  bugs.push(newBug)
  saveBugs(bugs)
  return newBug
}

// 更新 Bug
export function updateBug(id, updates) {
  const bugs = getBugs()
  const numId = Number(id)
  const index = bugs.findIndex(bug => bug.id === numId || bug.id === id)
  if (index !== -1) {
    bugs[index] = {
      ...bugs[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    saveBugs(bugs)
    return bugs[index]
  }
  return null
}

// 删除 Bug 并重新编号
export function deleteBug(id) {
  const bugs = getBugs()
  const filteredBugs = bugs.filter(bug => bug.id !== id)
  // 重新编号
  const renumbered = filteredBugs.map((bug, index) => ({ ...bug, id: index + 1 }))
  saveBugs(renumbered)
}

// 初始化示例数据
export function initSampleData() {
  // 数据迁移：移除 actual 字段 + 修复编号
  const bugs = getBugs()
  let migrated = bugs.map(({ actual, ...rest }) => rest)

  // 如果编号是时间戳格式（大于1000000000000），重新编号
  const hasTimestampId = migrated.some(b => typeof b.id === 'string' && parseInt(b.id) > 1000000000000)
  if (hasTimestampId) {
    migrated = migrated.map((bug, index) => ({ ...bug, id: index + 1 }))
  }

  if (JSON.stringify(migrated) !== JSON.stringify(bugs)) {
    saveBugs(migrated)
  }

  if (migrated.length === 0 && !localStorage.getItem(INIT_KEY)) {
    localStorage.setItem(INIT_KEY, 'true')
    const sampleBugs = [
      {
        id: 1,
        title: '商品价格显示不正常',
        module: '商品管理',
        severity: 'P1',
        assignee: '张三',
        status: '待解决',
        steps: '打开商品列表，查看价格列',
        expected: '¥1,299.00',
        screenshots: ['price_001.png', 'price_002.png'],
        logs: 'GET /api/products → 200\n{"price": 1299}',
        createdAt: '2026-06-04T10:00:00.000Z',
        updatedAt: '2026-06-04T10:00:00.000Z',
      },
      {
        id: 2,
        title: '订单列表为空时页面白屏',
        module: '订单管理',
        severity: 'P0',
        assignee: '李四',
        status: '待解决',
        steps: '用新账号登录，打开订单列表',
        expected: "显示'暂无订单'提示",
        screenshots: ['order_blank.png'],
        logs: "TypeError: Cannot read property 'map' of undefined\n  at OrderList.vue:32",
        createdAt: '2026-06-04T11:00:00.000Z',
        updatedAt: '2026-06-04T11:00:00.000Z',
      },
      {
        id: 3,
        title: '搜索商品后分页器不更新',
        module: '商品管理',
        severity: 'P2',
        assignee: '张三',
        status: '已解决',
        steps: "搜索'手机'，查看分页",
        expected: '分页器显示搜索结果的页数',
        screenshots: ['pagination_bug.png'],
        logs: 'GET /api/products?keyword=手机 → 200\n{"data":[...],"total":3,"pages":1}',
        createdAt: '2026-06-04T12:00:00.000Z',
        updatedAt: '2026-06-04T12:00:00.000Z',
      },
    ]
    saveBugs(sampleBugs)
  }
}
