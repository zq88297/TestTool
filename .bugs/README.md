# Bug 目录

## 工作流程

```
测试人员导出 ZIP → 解压到此目录 → AI 自动读取并修复
```

## 使用方式

### 1. 测试人员导出

在 Bug 管理系统中点击「导出 ZIP」，将下载的文件解压到此目录。

### 2. 研发/AI 解决 Bug

在 Claude Code 中说：**「解决bug」**

AI 会自动：

1. 扫描 `bugs/` 目录下的解压文件夹
2. 读取 `bug_batch.yaml` 获取 Bug 信息
3. 查看截图了解问题现象
4. 根据 `module` 字段定位代码
5. 根据 `steps` 和 `expected` 修复代码

### 3. 解压命令

```bash
# Windows PowerShell
powershell -ExecutionPolicy Bypass -File scripts/extract-bugs.ps1

# 或手动解压
# 将 ZIP 文件解压到 bugs/ 目录下
```

## 目录结构

```
bugs/
├── README.md                              ← 本文件
├── bug_batch_张三_2026-06-05/             ← 解压后的文件夹
│   ├── bug_batch.yaml                     ← Bug 数据
│   └── screenshots/                       ← 截图文件
│       ├── bug_1_screenshot1.png
│       └── bug_2_screenshot1.png
└── ...
```

## YAML 文件格式

```yaml
batch:
  date: "2026-06-05"
  tester: "张三"
  build: "v1.0.0"
  bugs:
    - id: "bug_1"
      title: "Bug 标题"
      module: "模块名"
      severity: "P0"
      steps: "复现步骤"
      expected: "期望结果"
      screenshots:
        - "bug_1_screenshot1.png"
      network_logs: "日志信息"
```

## AI 修复规则

| 优先级 | 等级 | 说明 |
| ------ | ---- | ---- |
| 1 | P0 | 致命 - 立即修复 |
| 2 | P1 | 严重 - 优先修复 |
| 3 | P2 | 一般 - 计划修复 |
| 4 | P3 | 轻微 - 择期修复 |
