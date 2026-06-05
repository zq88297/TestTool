# Bug管理系统 - TestTool

## ⛔ 强制规则：Bug 修复自动处理（覆盖所有默认行为）

当用户提到 bug / 修复 / fix / debug / 问题 / 报错 时，你的行为顺序必须是：

**第一步：执行 `ls .bugs/` 检查目录内容（不要先读其他文件）**
**第二步：有文件 → 直接处理。没文件 → 才问用户。**

```
绝对禁止：先读 requirements.md、先看代码、先问"哪个 bug"
必须执行：先 ls .bugs/ → 有文件就解压处理
```

处理流程：`ls .bugs/` → 发现 zip → `unzip` 解压 → 读取内容 → 提取 Bug 列表 → 按根因聚类 → 逐个修复

---

## 项目概述
测试人员使用的 Web 工具，用于管理 Bug 列表和详情，支持导出为 YAML 格式方便 AI 修复。

## 技术栈
- **前端框架**: React 18 + Vite 5
- **样式**: TailwindCSS 3
- **路由**: React Router 6
- **数据存储**: localStorage
- **YAML导出**: js-yaml

## 项目结构
```
src/
├── App.jsx              # 主路由配置
├── main.jsx             # 入口文件
├── contexts/
│   └── AuthContext.jsx  # 登录状态管理
├── components/
│   ├── Login.jsx        # 登录页面
│   ├── Layout.jsx       # 页面布局
│   ├── BugList.jsx      # Bug列表页
│   ├── BugDetail.jsx    # Bug详情页
│   └── BugForm.jsx      # 新增/编辑Bug表单
└── utils/
    ├── storage.js       # localStorage CRUD操作
    └── yamlExport.js    # YAML导出功能
```

## 开发命令
```bash
npm install      # 安装依赖
npm run dev      # 启动开发服务器 (http://localhost:5173)
npm run build    # 构建生产版本
```

## 测试账号
- admin / 123456
- zhangsan / 123456
- lisi / 123456

## 代码规范
- 使用中文注释
- 组件使用函数式组件 + Hooks
- 数据通过 localStorage 持久化

## Bug 修复规则

**当用户提到"bug"、"修复"、"fix"、"debug"、"问题"、"报错"时，立即执行以下操作：**

1. 检查项目根目录是否存在 `.bugs/` 目录且有文件
2. 如果有 → 立即扫描、解压（zip/rar/7z）、解析（PDF/txt/md），提取 Bug 列表
3. 按根因聚类，开始逐个修复
4. **不要反问"具体是哪个 bug"——有文件就直接处理**

```
.bugs/
├── *.zip     → unzip 解压后读取
├── *.pdf     → pdftotext 或 pdfplumber 解析
├── *.md      → 直接读取
└── *.txt     → 直接读取
```

修复完成后展示摘要，用户确认无误后清理 `.bugs/` 中的已修复文件。
