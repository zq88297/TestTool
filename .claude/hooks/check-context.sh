#!/bin/bash
# 检查上下文文件是否存在
CONTEXT_DIR="docs/ai-context"
if [ ! -d "$CONTEXT_DIR" ]; then
  echo "⚠️ 警告：docs/ai-context 目录不存在，建议运行 /session-load 初始化上下文"
fi
