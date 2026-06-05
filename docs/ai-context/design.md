# 实现方案设计
> 创建时间: 2026-06-05

## 技术选型

| 类别 | 选择 | 备选 | 原因 |
|------|------|------|------|
| 前端框架 | React 18 | Vue.js | 生态丰富，Hooks 简洁 |
| 构建工具 | Vite 5 | Webpack | 启动快，HMR 热更新 |
| 样式方案 | TailwindCSS 3 | CSS Modules | 快速开发，原子化 |
| 路由 | React Router 6 | - | React 官方推荐 |
| 数据存储 | localStorage | IndexedDB | 简单易用，满足需求 |
| YAML导出 | js-yaml | - | 成熟稳定 |

## 架构设计

```
┌─────────────────────────────────────────────────┐
│                    App.jsx                       │
│              (路由配置 + 认证守卫)                │
├─────────────────────────────────────────────────┤
│  AuthContext          │         Router           │
│  (登录状态管理)        │    (页面路由分发)         │
└──────────┬───────────┴────────────┬────────────┘
           │                        │
     ┌─────▼─────┐           ┌──────▼──────┐
     │   Login   │           │   Layout    │
     │  (登录页)  │           │ (页面布局)   │
     └───────────┘           └──────┬──────┘
                                    │
               ┌────────────────────┼────────────────────┐
               │                    │                    │
        ┌──────▼──────┐     ┌──────▼──────┐     ┌──────▼──────┐
        │   BugList   │     │  BugDetail  │     │   BugForm   │
        │  (Bug列表)   │     │  (Bug详情)   │     │ (新增/编辑)  │
        └──────┬──────┘     └─────────────┘     └─────────────┘
               │
        ┌──────▼──────┐
        │ yamlExport  │
        │ (YAML导出)   │
        └─────────────┘
```

## 模块说明

### 1. 认证模块 (AuthContext)
- 提供 `user`、`login`、`logout` 方法
- 预设用户：admin/zhangsan/lisi (密码: 123456)
- 登录状态持久化到 localStorage

### 2. 存储模块 (storage.js)
- `getBugs()` - 获取所有 Bug
- `addBug(bug)` - 新增 Bug
- `updateBug(id, updates)` - 更新 Bug
- `deleteBug(id)` - 删除 Bug
- `initSampleData()` - 初始化示例数据

### 3. 导出模块 (yamlExport.js)
- `exportBugsToYaml(bugs, username)` - 生成 YAML 字符串
- `downloadYaml(content)` - 触发文件下载

## 接口定义

### Bug 数据结构
```javascript
{
  id: string,           // 唯一标识 (时间戳)
  title: string,        // Bug 标题
  module: string,       // 所属模块
  severity: 'P0'|'P1'|'P2'|'P3',  // 严重等级
  assignee: string,     // 指派人员
  status: '待解决'|'处理中'|'已解决',  // 解决状态
  steps: string,        // 复现步骤
  expected: string,     // 期望结果
  actual: string,       // 实际结果
  screenshots: string[], // 截图文件名
  logs: string,         // 日志信息
  createdAt: string,    // 创建时间 (ISO)
  updatedAt: string     // 更新时间 (ISO)
}
```

### YAML 导出格式
```yaml
batch:
  date: "YYYY-MM-DD"
  tester: "用户名"
  build: "版本号"
  bugs:
    - title: "Bug标题"
      module: "模块"
      severity: "P0"
      steps: "复现步骤"
      expected: "期望结果"
      actual: "实际结果"
      screenshots: ["file.png"]
      network_logs: "日志内容"
```

## 功能流程

### 登录流程
```
用户输入账号密码
    │
    ▼
验证账号密码
    │
    ├─ 成功 → 保存用户信息到 localStorage → 跳转首页
    │
    └─ 失败 → 显示错误提示
```

### Bug 操作流程
```
Bug 列表页
    │
    ├─ 点击 "新增" → 表单页 → 填写信息 → 保存 → 返回列表
    │
    ├─ 点击标题 → 详情页 → 查看信息
    │
    ├─ 点击 "编辑" → 表单页 → 修改信息 → 保存 → 返回列表
    │
    ├─ 点击 "删除" → 确认弹窗 → 确认 → 删除 → 刷新列表
    │
    └─ 点击 "导出" → 生成 YAML → 下载文件
```

## 风险评估

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| localStorage 容量限制 | 大量数据无法存储 | 提示用户，考虑 IndexedDB |
| 浏览器清空缓存 | 数据丢失 | 导出功能备份 |
| 无后端支持 | 数据不跨设备 | 后续可扩展 |
