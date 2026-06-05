#!/bin/bash
# 解压 bugs/ 目录下所有 ZIP 文件

BUGS_DIR="f:/AICode/TestTool/bugs"

echo "=== 解压 Bug 压缩包 ==="

# 查找所有 ZIP 文件
zip_files=("$BUGS_DIR"/*.zip)

if [ ${#zip_files[@]} -eq 0 ] || [ ! -f "${zip_files[0]}" ]; then
  echo "未找到 ZIP 文件"
  exit 0
fi

for zip_file in "${zip_files[@]}"; do
  filename=$(basename "$zip_file" .zip)
  extract_dir="$BUGS_DIR/$filename"

  if [ -d "$extract_dir" ]; then
    echo "跳过已解压: $filename"
  else
    echo "解压: $filename"
    mkdir -p "$extract_dir"
    unzip -o "$zip_file" -d "$extract_dir"
  fi
done

echo ""
echo "=== 解压完成 ==="
echo "已解压目录:"
ls -d "$BUGS_DIR"/*/  2>/dev/null | grep -v scripts
