import { useEffect } from 'react'

const KeyboardShortcuts = ({ onUpload, onDownload, onMerge, onClear }) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      // 檢查是否按下了修飾鍵
      const isCtrlOrCmd = event.ctrlKey || event.metaKey
      
      // 避免在輸入框中觸發快捷鍵
      if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
        return
      }

      switch (event.key.toLowerCase()) {
        case 'u':
          if (isCtrlOrCmd) {
            event.preventDefault()
            onUpload?.()
          }
          break
        case 'd':
          if (isCtrlOrCmd) {
            event.preventDefault()
            onDownload?.()
          }
          break
        case 'enter':
          if (isCtrlOrCmd) {
            event.preventDefault()
            onMerge?.()
          }
          break
        case 'escape':
          event.preventDefault()
          onClear?.()
          break
        case '=':
        case '+':
          // 放大功能 (可以在未來實現)
          break
        case '-':
          // 縮小功能 (可以在未來實現)
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onUpload, onDownload, onMerge, onClear])

  return null // 這個組件不渲染任何內容
}

export default KeyboardShortcuts

