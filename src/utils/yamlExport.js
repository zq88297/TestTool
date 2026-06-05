import yaml from 'js-yaml'
import JSZip from 'jszip'

export function exportBugsToYaml(bugs, username) {
  const today = new Date().toISOString().split('T')[0]

  const yamlData = {
    batch: {
      date: today,
      tester: username || 'unknown',
      build: 'v1.0.0',
      bugs: bugs.map((bug, bugIndex) => {
        const bugId = `bug_${bugIndex + 1}`
        const screenshotFiles = (bug.screenshots || []).map((s, i) => {
          if (typeof s === 'string' && s.startsWith('data:')) {
            return `screenshots/${bugId}_screenshot${i + 1}.png`
          }
          return s
        })

        return {
          id: bugId,
          title: bug.title,
          module: bug.module,
          severity: bug.severity,
          steps: bug.steps,
          expected: bug.expected,
          screenshots: screenshotFiles,
          network_logs: bug.logs || '',
        }
      }),
    },
  }

  return yaml.dump(yamlData, {
    lineWidth: -1,
    quotingType: '"',
    forceQuotes: false,
  })
}

// 将 dataUrl 转换为 Blob
function dataUrlToBlob(dataUrl) {
  const arr = dataUrl.split(',')
  const mime = arr[0].match(/:(.*?);/)[1]
  const bstr = atob(arr[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }
  return new Blob([u8arr], { type: mime })
}

// 导出为 ZIP（YAML + 截图）
export async function exportAsZip(bugs, username) {
  const zip = new JSZip()

  // 1. 添加 YAML 文件
  const yamlContent = exportBugsToYaml(bugs, username)
  zip.file('bug_batch.yaml', yamlContent)

  // 2. 添加截图文件
  const screenshotsFolder = zip.folder('screenshots')
  let screenshotCount = 0

  bugs.forEach((bug, bugIndex) => {
    const bugId = `bug_${bugIndex + 1}`
    ;(bug.screenshots || []).forEach((s, i) => {
      if (typeof s === 'string' && s.startsWith('data:')) {
        screenshotCount++
        const blob = dataUrlToBlob(s)
        screenshotsFolder.file(`${bugId}_screenshot${i + 1}.png`, blob)
      }
    })
  })

  // 3. 生成 ZIP 并下载
  const content = await zip.generateAsync({ type: 'blob' })
  const url = URL.createObjectURL(content)
  const link = document.createElement('a')
  link.href = url
  link.download = `bug_batch_${username || 'export'}_${new Date().toISOString().split('T')[0]}.zip`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  return { bugCount: bugs.length, screenshotCount }
}

export function downloadYaml(content, filename = 'bug_batch.yaml') {
  const blob = new Blob([content], { type: 'text/yaml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
