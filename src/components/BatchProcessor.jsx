import { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Progress } from '@/components/ui/progress.jsx'
import { 
  Upload, 
  Download, 
  Layers, 
  ArrowRight,
  FolderOpen,
  Settings,
  Play,
  Pause,
  RotateCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText
} from 'lucide-react'

const BatchProcessor = () => {
  const [folders, setFolders] = useState({ folderA: null, folderB: null })
  const [pairingStrategy, setPairingStrategy] = useState('one-to-one') // one-to-one, all-combinations, name-sorted
  const [mergeSettings, setMergeSettings] = useState({
    direction: 'horizontal',
    alignment: 'center',
    format: 'png',
    quality: 0.9
  })
  const [isProcessing, setIsProcessing] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0, percentage: 0 })
  const [results, setResults] = useState({ success: [], failed: [], skipped: [] })
  const [previewPairs, setPreviewPairs] = useState([])
  const [showPreview, setShowPreview] = useState(false)
  
  const folderInputRefs = {
    folderA: useRef(null),
    folderB: useRef(null)
  }

  const handleFolderSelect = useCallback((folderKey, files) => {
    const imageFiles = Array.from(files).filter(file => 
      file.type.startsWith('image/')
    )
    
    if (imageFiles.length === 0) {
      alert('所選資料夾中沒有找到圖片檔案')
      return
    }

    setFolders(prev => ({
      ...prev,
      [folderKey]: {
        files: imageFiles,
        count: imageFiles.length,
        name: imageFiles[0].webkitRelativePath.split('/')[0]
      }
    }))
  }, [])

  const generatePairs = useCallback(() => {
    if (!folders.folderA || !folders.folderB) {
      alert('請先選擇兩個資料夾')
      return
    }

    const filesA = folders.folderA.files
    const filesB = folders.folderB.files
    let pairs = []

    switch (pairingStrategy) {
      case 'one-to-one':
        // 以較少的檔案數為準，一對一配對
        const minLength = Math.min(filesA.length, filesB.length)
        for (let i = 0; i < minLength; i++) {
          pairs.push({
            fileA: filesA[i],
            fileB: filesB[i],
            outputName: `merged_${i + 1}.${mergeSettings.format}`
          })
        }
        break
        
      case 'all-combinations':
        // 全組合配對 (N×M)
        filesA.forEach((fileA, i) => {
          filesB.forEach((fileB, j) => {
            pairs.push({
              fileA,
              fileB,
              outputName: `merged_${i + 1}_${j + 1}.${mergeSettings.format}`
            })
          })
        })
        break
        
      case 'name-sorted':
        // 依檔名排序後一對一配對
        const sortedA = [...filesA].sort((a, b) => a.name.localeCompare(b.name))
        const sortedB = [...filesB].sort((a, b) => a.name.localeCompare(b.name))
        const sortedMinLength = Math.min(sortedA.length, sortedB.length)
        for (let i = 0; i < sortedMinLength; i++) {
          pairs.push({
            fileA: sortedA[i],
            fileB: sortedB[i],
            outputName: `merged_${sortedA[i].name.split('.')[0]}_${sortedB[i].name.split('.')[0]}.${mergeSettings.format}`
          })
        }
        break
    }

    return pairs
  }, [folders, pairingStrategy, mergeSettings.format])

  const showPreviewPairs = useCallback(() => {
    const pairs = generatePairs()
    if (pairs.length === 0) return
    
    // 只顯示前10組預覽
    setPreviewPairs(pairs.slice(0, 10))
    setShowPreview(true)
  }, [generatePairs])

  const mergeImagePair = useCallback(async (fileA, fileB, settings) => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      
      const img1 = new Image()
      const img2 = new Image()
      let loadedCount = 0
      
      const onImageLoad = () => {
        loadedCount++
        if (loadedCount === 2) {
          try {
            // 合併邏輯 (與單次合併相同)
            let canvasWidth, canvasHeight
            let img1X = 0, img1Y = 0, img2X = 0, img2Y = 0
            let img1Width = img1.width, img1Height = img1.height
            let img2Width = img2.width, img2Height = img2.height

            if (settings.direction === 'horizontal') {
              const maxHeight = Math.max(img1.height, img2.height)
              const scale1 = maxHeight / img1.height
              const scale2 = maxHeight / img2.height
              
              img1Width = img1.width * scale1
              img1Height = maxHeight
              img2Width = img2.width * scale2
              img2Height = maxHeight
              
              canvasWidth = img1Width + img2Width
              canvasHeight = maxHeight
              
              img1X = 0
              img2X = img1Width
              
              if (settings.alignment === 'top') {
                img1Y = 0
                img2Y = 0
              } else if (settings.alignment === 'bottom') {
                img1Y = canvasHeight - img1Height
                img2Y = canvasHeight - img2Height
              } else {
                img1Y = (canvasHeight - img1Height) / 2
                img2Y = (canvasHeight - img2Height) / 2
              }
            } else {
              const maxWidth = Math.max(img1.width, img2.width)
              const scale1 = maxWidth / img1.width
              const scale2 = maxWidth / img2.width
              
              img1Width = maxWidth
              img1Height = img1.height * scale1
              img2Width = maxWidth
              img2Height = img2.height * scale2
              
              canvasWidth = maxWidth
              canvasHeight = img1Height + img2Height
              
              img1Y = 0
              img2Y = img1Height
              
              if (settings.alignment === 'left') {
                img1X = 0
                img2X = 0
              } else if (settings.alignment === 'right') {
                img1X = canvasWidth - img1Width
                img2X = canvasWidth - img2Width
              } else {
                img1X = (canvasWidth - img1Width) / 2
                img2X = (canvasWidth - img2Width) / 2
              }
            }

            canvas.width = canvasWidth
            canvas.height = canvasHeight
            
            ctx.drawImage(img1, img1X, img1Y, img1Width, img1Height)
            ctx.drawImage(img2, img2X, img2Y, img2Width, img2Height)
            
            const mimeType = `image/${settings.format}`
            canvas.toBlob(resolve, mimeType, settings.quality)
          } catch (error) {
            reject(error)
          }
        }
      }
      
      img1.onload = onImageLoad
      img2.onload = onImageLoad
      img1.onerror = () => reject(new Error('無法載入第一張圖片'))
      img2.onerror = () => reject(new Error('無法載入第二張圖片'))
      
      const reader1 = new FileReader()
      const reader2 = new FileReader()
      
      reader1.onload = (e) => { img1.src = e.target.result }
      reader2.onload = (e) => { img2.src = e.target.result }
      
      reader1.readAsDataURL(fileA)
      reader2.readAsDataURL(fileB)
    })
  }, [])

  const startBatchProcessing = useCallback(async () => {
    const pairs = generatePairs()
    if (pairs.length === 0) return
    
    setIsProcessing(true)
    setIsPaused(false)
    setProgress({ current: 0, total: pairs.length, percentage: 0 })
    setResults({ success: [], failed: [], skipped: [] })
    
    const processedBlobs = []
    const newResults = { success: [], failed: [], skipped: [] }
    
    for (let i = 0; i < pairs.length; i++) {
      if (isPaused) {
        // 如果暫停，等待恢復
        await new Promise(resolve => {
          const checkPause = () => {
            if (!isPaused) {
              resolve()
            } else {
              setTimeout(checkPause, 100)
            }
          }
          checkPause()
        })
      }
      
      try {
        const pair = pairs[i]
        const blob = await mergeImagePair(pair.fileA, pair.fileB, mergeSettings)
        
        processedBlobs.push({
          blob,
          name: pair.outputName
        })
        
        newResults.success.push({
          name: pair.outputName,
          fileA: pair.fileA.name,
          fileB: pair.fileB.name
        })
      } catch (error) {
        newResults.failed.push({
          name: pairs[i].outputName,
          fileA: pairs[i].fileA.name,
          fileB: pairs[i].fileB.name,
          error: error.message
        })
      }
      
      const current = i + 1
      const percentage = Math.round((current / pairs.length) * 100)
      setProgress({ current, total: pairs.length, percentage })
      setResults({ ...newResults })
    }
    
    // 創建ZIP檔案
    if (processedBlobs.length > 0) {
      await createZipDownload(processedBlobs)
    }
    
    setIsProcessing(false)
  }, [generatePairs, mergeSettings, isPaused, mergeImagePair])

  const createZipDownload = useCallback(async (blobs) => {
    // 簡化版ZIP創建 - 在實際應用中應使用JSZip庫
    // 這裡我們創建一個簡單的下載連結
    if (blobs.length === 1) {
      // 如果只有一個檔案，直接下載
      const url = URL.createObjectURL(blobs[0].blob)
      const link = document.createElement('a')
      link.href = url
      link.download = blobs[0].name
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } else {
      // 多個檔案時，逐一下載 (在實際應用中應該打包成ZIP)
      blobs.forEach((item, index) => {
        setTimeout(() => {
          const url = URL.createObjectURL(item.blob)
          const link = document.createElement('a')
          link.href = url
          link.download = item.name
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
          URL.revokeObjectURL(url)
        }, index * 500) // 延遲下載避免瀏覽器阻擋
      })
    }
  }, [])

  const pauseProcessing = useCallback(() => {
    setIsPaused(true)
  }, [])

  const resumeProcessing = useCallback(() => {
    setIsPaused(false)
  }, [])

  const FolderSelector = ({ folderKey, title }) => {
    const folder = folders[folderKey]
    
    return (
      <div className="space-y-4">
        <h3 className="font-medium">{title}</h3>
        <div
          className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer"
          onClick={() => folderInputRefs[folderKey].current?.click()}
        >
          <input
            ref={folderInputRefs[folderKey]}
            type="file"
            webkitdirectory=""
            multiple
            className="hidden"
            onChange={(e) => {
              const files = e.target.files
              if (files.length > 0) {
                handleFolderSelect(folderKey, files)
              }
            }}
          />
          
          {folder ? (
            <div className="space-y-3">
              <FolderOpen className="h-12 w-12 mx-auto text-primary" />
              <div>
                <p className="font-medium">{folder.name}</p>
                <p className="text-sm text-muted-foreground">{folder.count} 張圖片</p>
              </div>
            </div>
          ) : (
            <>
              <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm font-medium mb-2">{title}</p>
              <p className="text-xs text-muted-foreground">點擊選擇包含圖片的資料夾</p>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Folder Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Layers className="h-5 w-5" />
            <span>批次處理</span>
          </CardTitle>
          <CardDescription>
            選擇兩個資料夾進行批次合併處理
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FolderSelector folderKey="folderA" title="資料夾 A" />
            <FolderSelector folderKey="folderB" title="資料夾 B" />
          </div>
        </CardContent>
      </Card>

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>批次設定</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Pairing Strategy */}
          <div>
            <h4 className="font-medium mb-3">配對策略</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <Button
                variant={pairingStrategy === 'one-to-one' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPairingStrategy('one-to-one')}
              >
                一對一配對
              </Button>
              <Button
                variant={pairingStrategy === 'all-combinations' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPairingStrategy('all-combinations')}
              >
                全組合配對
              </Button>
              <Button
                variant={pairingStrategy === 'name-sorted' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPairingStrategy('name-sorted')}
              >
                檔名排序
              </Button>
            </div>
          </div>

          {/* Merge Settings */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">合併方向</label>
              <div className="grid grid-cols-2 gap-1">
                <Button
                  variant={mergeSettings.direction === 'horizontal' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setMergeSettings(prev => ({ ...prev, direction: 'horizontal' }))}
                >
                  水平
                </Button>
                <Button
                  variant={mergeSettings.direction === 'vertical' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setMergeSettings(prev => ({ ...prev, direction: 'vertical' }))}
                >
                  垂直
                </Button>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">對齊方式</label>
              <div className="grid grid-cols-3 gap-1">
                {mergeSettings.direction === 'horizontal' ? (
                  <>
                    <Button
                      variant={mergeSettings.alignment === 'top' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setMergeSettings(prev => ({ ...prev, alignment: 'top' }))}
                    >
                      上
                    </Button>
                    <Button
                      variant={mergeSettings.alignment === 'center' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setMergeSettings(prev => ({ ...prev, alignment: 'center' }))}
                    >
                      中
                    </Button>
                    <Button
                      variant={mergeSettings.alignment === 'bottom' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setMergeSettings(prev => ({ ...prev, alignment: 'bottom' }))}
                    >
                      下
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant={mergeSettings.alignment === 'left' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setMergeSettings(prev => ({ ...prev, alignment: 'left' }))}
                    >
                      左
                    </Button>
                    <Button
                      variant={mergeSettings.alignment === 'center' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setMergeSettings(prev => ({ ...prev, alignment: 'center' }))}
                    >
                      中
                    </Button>
                    <Button
                      variant={mergeSettings.alignment === 'right' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setMergeSettings(prev => ({ ...prev, alignment: 'right' }))}
                    >
                      右
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">輸出格式</label>
              <div className="grid grid-cols-3 gap-1">
                <Button
                  variant={mergeSettings.format === 'png' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setMergeSettings(prev => ({ ...prev, format: 'png' }))}
                >
                  PNG
                </Button>
                <Button
                  variant={mergeSettings.format === 'jpeg' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setMergeSettings(prev => ({ ...prev, format: 'jpeg' }))}
                >
                  JPEG
                </Button>
                <Button
                  variant={mergeSettings.format === 'webp' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setMergeSettings(prev => ({ ...prev, format: 'webp' }))}
                >
                  WebP
                </Button>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={showPreviewPairs}
              disabled={!folders.folderA || !folders.folderB}
            >
              <FileText className="h-4 w-4 mr-2" />
              預覽配對 (前10組)
            </Button>
            
            {!isProcessing ? (
              <Button
                onClick={startBatchProcessing}
                disabled={!folders.folderA || !folders.folderB}
              >
                <Play className="h-4 w-4 mr-2" />
                開始批次處理
              </Button>
            ) : (
              <div className="flex gap-2">
                {!isPaused ? (
                  <Button variant="outline" onClick={pauseProcessing}>
                    <Pause className="h-4 w-4 mr-2" />
                    暫停
                  </Button>
                ) : (
                  <Button onClick={resumeProcessing}>
                    <Play className="h-4 w-4 mr-2" />
                    繼續
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Preview Pairs */}
      {showPreview && previewPairs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>配對預覽 (前10組)</CardTitle>
            <CardDescription>
              確認配對結果後再開始批次處理
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {previewPairs.map((pair, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Badge variant="outline">{index + 1}</Badge>
                    <span className="text-sm">{pair.fileA.name}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{pair.fileB.name}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{pair.outputName}</span>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              className="w-full mt-4"
              onClick={() => setShowPreview(false)}
            >
              關閉預覽
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Progress */}
      {isProcessing && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <RotateCw className="h-5 w-5 animate-spin" />
              <span>處理進度</span>
              {isPaused && <Badge variant="outline">已暫停</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={progress.percentage} className="w-full" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{progress.current} / {progress.total}</span>
              <span>{progress.percentage}%</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {(results.success.length > 0 || results.failed.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>處理結果</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-sm">成功: {results.success.length}</span>
              </div>
              <div className="flex items-center space-x-2">
                <XCircle className="h-5 w-5 text-red-500" />
                <span className="text-sm">失敗: {results.failed.length}</span>
              </div>
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-yellow-500" />
                <span className="text-sm">跳過: {results.skipped.length}</span>
              </div>
            </div>
            
            {results.failed.length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium mb-2">失敗項目:</h4>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {results.failed.map((item, index) => (
                    <div key={index} className="text-sm text-red-600 bg-red-50 p-2 rounded">
                      {item.name}: {item.error}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default BatchProcessor

