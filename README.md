# BugTracker

> 测试人员轻量级 Bug 管理工具

一个纯前端的 Web 工具，用于管理 Bug 列表和详情，支持导出为 YAML + 截图的 ZIP 包，方便将 Bug 信息导入 AI 进行自动修复。

## 功能特性

- **用户登录** — 预设测试账号，支持快速填入
- **Bug 管理** — 新增、编辑、删除 Bug，支持复现步骤、期望结果、截图、日志
- **搜索筛选** — 按标题/模块搜索，按等级/状态多条件筛选
- **YAML 导出** — 导出为 ZIP 包（YAML + 截图），可直接对接 AI 修复流程
- **数据持久化** — localStorage 存储，刷新不丢失
- **动态背景** — Canvas 粒子星空 + 极光波浪视觉效果

## 技术栈

| 类别 | 技术 |
|------|------|
| 前端框架 | React 18 |
| 构建工具 | Vite 5 |
| 样式 | TailwindCSS 3 |
| 路由 | React Router 6 |
| 数据存储 | localStorage |
| YAML 导出 | js-yaml + JSZip |
| 单元测试 | Vitest + React Testing Library |

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 运行测试
npm test
```

启动后访问 http://localhost:5173

## 测试账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | 123456 | 管理员 |
| zhangsan | 123456 | 张三 |
| lisi | 123456 | 李四 |

## 项目结构

```
src/
├── App.jsx                  # 路由配置
├── main.jsx                 # 入口文件
├── index.css                # 全局样式
├── contexts/
│   └── AuthContext.jsx       # 登录状态管理
├── components/
│   ├── Login.jsx            # 登录页面
│   ├── Layout.jsx           # 页面布局（导航栏 + 底栏）
│   ├── BugList.jsx          # Bug 列表页
│   ├── BugDetail.jsx        # Bug 详情页
│   ├── BugForm.jsx          # 新增/编辑 Bug 表单
│   └── DynamicBackground.jsx # 动态粒子背景
└── utils/
    ├── storage.js           # localStorage CRUD 操作
    └── yamlExport.js        # YAML + ZIP 导出
```

## Bug 导出格式

导出的 ZIP 包结构：

```
bug_batch_admin_2026-06-05.zip
├── bug_batch.yaml           # Bug 数据（YAML 格式）
└── screenshots/             # 截图文件
    ├── bug_1_screenshot1.png
    └── bug_2_screenshot1.png
```

YAML 格式示例：

```yaml
batch:
  date: "2026-06-05"
  tester: admin
  build: v1.0.0
  bugs:
    - id: bug_1
      title: 商品价格显示不正常
      module: 商品管理
      severity: P1
      steps: 打开商品列表，查看价格列
      expected: 显示正确价格
      screenshots:
        - screenshots/bug_1_screenshot1.png
      network_logs: "GET /api/products → 200"
```

## 开发规范

- 使用中文注释
- 组件使用函数式组件 + Hooks
- 数据通过 localStorage 持久化
- 提交测试前运行 `npm test` 确保全部通过
