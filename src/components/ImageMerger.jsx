import { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { 
  Upload, 
  Download, 
  Settings, 
  X,
  RotateCw,
  Image as ImageIcon
} from 'lucide-react'

const ImageMerger = () => {
  const [images, setImages] = useState({ first: null, second: null })
  const [imageFiles, setImageFiles] = useState({ first: null, second: null })
  const [mergedImage, setMergedImage] = useState(null)
  const [settings, setSettings] = useState({
    direction: 'horizontal', // horizontal, vertical
    alignment: 'center', // left, center, right (for horizontal) or top, center, bottom (for vertical)
    format: 'png', // png, jpeg, webp
    quality: 0.9
  })
  const [isProcessing, setIsProcessing] = useState(false)
  
  const fileInputRefs = {
    first: useRef(null),
    second: useRef(null)
  }

  const handleImageUpload = useCallback((position, file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('請選擇有效的圖片檔案')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        setImages(prev => ({
          ...prev,
          [position]: {
            src: e.target.result,
            width: img.width,
            height: img.height,
            name: file.name
          }
        }))
        setImageFiles(prev => ({
          ...prev,
          [position]: file
        }))
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
  }, [])

  const handleDrop = useCallback((position, e) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleImageUpload(position, files[0])
    }
  }, [handleImageUpload])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
  }, [])

  const removeImage = useCallback((position) => {
    setImages(prev => ({
      ...prev,
      [position]: null
    }))
    setImageFiles(prev => ({
      ...prev,
      [position]: null
    }))
    if (fileInputRefs[position].current) {
      fileInputRefs[position].current.value = ''
    }
  }, [])

  const mergeImages = useCallback(async () => {
    if (!images.first || !images.second) {
      alert('請先上傳兩張圖片')
      return
    }

    setIsProcessing(true)
    
    try {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      
      // 載入圖片
      const img1 = new Image()
      const img2 = new Image()
      
      await Promise.all([
        new Promise((resolve) => {
          img1.onload = resolve
          img1.src = images.first.src
        }),
        new Promise((resolve) => {
          img2.onload = resolve
          img2.src = images.second.src
        })
      ])

      let canvasWidth, canvasHeight
      let img1X = 0, img1Y = 0, img2X = 0, img2Y = 0
      
      // 保持原始圖片尺寸，計算畫布大小
      if (settings.direction === 'horizontal') {
        canvasWidth = img1.width + img2.width
        canvasHeight = Math.max(img1.height, img2.height)

        img1X = 0
        img2X = img1.width

        // 垂直對齊
        if (settings.alignment === 'top') {
          img1Y = 0
          img2Y = 0
        } else if (settings.alignment === 'bottom') {
          img1Y = canvasHeight - img1.height
          img2Y = canvasHeight - img2.height
        } else { // center
          img1Y = (canvasHeight - img1.height) / 2
          img2Y = (canvasHeight - img2.height) / 2
        }
      } else { // vertical
        canvasWidth = Math.max(img1.width, img2.width)
        canvasHeight = img1.height + img2.height

        img1Y = 0
        img2Y = img1.height

        // 水平對齊
        if (settings.alignment === 'left') {
          img1X = 0
          img2X = 0
        } else if (settings.alignment === 'right') {
          img1X = canvasWidth - img1.width
          img2X = canvasWidth - img2.width
        } else { // center
          img1X = (canvasWidth - img1.width) / 2
          img2X = (canvasWidth - img2.width) / 2
        }
      }

      canvas.width = canvasWidth
      canvas.height = canvasHeight
      
      // 填充黑色背景
      ctx.fillStyle = 'black'
      ctx.fillRect(0, 0, canvasWidth, canvasHeight)
      
      // 繪製圖片
      ctx.drawImage(img1, img1X, img1Y, img1.width, img1.height)
      ctx.drawImage(img2, img2X, img2Y, img2.width, img2.height)
      // 轉換為指定格式
      const mimeType = `image/${settings.format}`
      const dataUrl = canvas.toDataURL(mimeType, settings.quality)
      
      setMergedImage({
        src: dataUrl,
        width: canvasWidth,
        height: canvasHeight
      })
    } catch (error) {
      console.error('合併圖片時發生錯誤:', error)
      alert('合併圖片時發生錯誤，請重試')
    } finally {
      setIsProcessing(false)
    }
  }, [images, settings])

  const downloadMergedImage = useCallback(() => {
    if (!mergedImage) return
    
    const link = document.createElement('a')
    link.download = `merged_image.${settings.format}`
    link.href = mergedImage.src
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [mergedImage, settings.format])

  const ImageUploadArea = ({ position, title }) => {
    const image = images[position]
    
    return (
      <div className="space-y-4">
        <h3 className="font-medium">{title}</h3>
        <div
          className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer relative"
          onDrop={(e) => handleDrop(position, e)}
          onDragOver={handleDragOver}
          onClick={() => fileInputRefs[position].current?.click()}
        >
          <input
            ref={fileInputRefs[position]}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleImageUpload(position, file)
            }}
          />
          
          {image ? (
            <div className="space-y-3">
              <div className="relative inline-block">
                <img
                  src={image.src}
                  alt={image.name}
                  className="max-w-full max-h-32 object-contain rounded"
                />
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                  onClick={(e) => {
                    e.stopPropagation()
                    removeImage(position)
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
              <div className="text-xs text-muted-foreground">
                <p className="font-medium truncate">{image.name}</p>
                <p>{image.width} × {image.height}</p>
              </div>
            </div>
          ) : (
            <>
              <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm font-medium mb-2">{title}</p>
              <p className="text-xs text-muted-foreground">點擊或拖拽上傳</p>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upload Area */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Upload className="h-5 w-5" />
                <span>上傳圖片</span>
              </CardTitle>
              <CardDescription>
                選擇兩張圖片進行合併，支援 PNG、JPEG、WebP 格式
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ImageUploadArea position="first" title="第一張圖片" />
                <ImageUploadArea position="second" title="第二張圖片" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Settings Panel */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>合併設定</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">合併方向</label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={settings.direction === 'horizontal' ? 'default' : 'outline'}
                    size="sm"
                    className="justify-start"
                    onClick={() => setSettings(prev => ({ ...prev, direction: 'horizontal' }))}
                  >
                    水平合併
                  </Button>
                  <Button
                    variant={settings.direction === 'vertical' ? 'default' : 'outline'}
                    size="sm"
                    className="justify-start"
                    onClick={() => setSettings(prev => ({ ...prev, direction: 'vertical' }))}
                  >
                    垂直合併
                  </Button>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">對齊方式</label>
                <div className="grid grid-cols-3 gap-1">
                  {settings.direction === 'horizontal' ? (
                    <>
                      <Button
                        variant={settings.alignment === 'top' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSettings(prev => ({ ...prev, alignment: 'top' }))}
                      >
                        上
                      </Button>
                      <Button
                        variant={settings.alignment === 'center' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSettings(prev => ({ ...prev, alignment: 'center' }))}
                      >
                        中
                      </Button>
                      <Button
                        variant={settings.alignment === 'bottom' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSettings(prev => ({ ...prev, alignment: 'bottom' }))}
                      >
                        下
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        variant={settings.alignment === 'left' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSettings(prev => ({ ...prev, alignment: 'left' }))}
                      >
                        左
                      </Button>
                      <Button
                        variant={settings.alignment === 'center' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSettings(prev => ({ ...prev, alignment: 'center' }))}
                      >
                        中
                      </Button>
                      <Button
                        variant={settings.alignment === 'right' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSettings(prev => ({ ...prev, alignment: 'right' }))}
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
                    variant={settings.format === 'png' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSettings(prev => ({ ...prev, format: 'png' }))}
                  >
                    PNG
                  </Button>
                  <Button
                    variant={settings.format === 'jpeg' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSettings(prev => ({ ...prev, format: 'jpeg' }))}
                  >
                    JPEG
                  </Button>
                  <Button
                    variant={settings.format === 'webp' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSettings(prev => ({ ...prev, format: 'webp' }))}
                  >
                    WebP
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Button
                  className="w-full"
                  onClick={mergeImages}
                  disabled={!images.first || !images.second || isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <RotateCw className="h-4 w-4 mr-2 animate-spin" />
                      處理中...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-4 w-4 mr-2" />
                      合併圖片
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={downloadMergedImage}
                  disabled={!mergedImage}
                >
                  <Download className="h-4 w-4 mr-2" />
                  下載合併圖片
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Preview Area */}
      <Card>
        <CardHeader>
          <CardTitle>即時預覽</CardTitle>
          <CardDescription>
            合併後的圖片預覽將在這裡顯示
          </CardDescription>
        </CardHeader>
        <CardContent>
          {mergedImage ? (
            <div className="text-center space-y-4">
              <div className="inline-block border rounded-lg overflow-hidden">
                <img
                  src={mergedImage.src}
                  alt="合併後的圖片"
                  className="max-w-full max-h-96 object-contain"
                />
              </div>
              <div className="flex justify-center space-x-4 text-sm text-muted-foreground">
                <Badge variant="outline">
                  尺寸: {mergedImage.width} × {mergedImage.height}
                </Badge>
                <Badge variant="outline">
                  格式: {settings.format.toUpperCase()}
                </Badge>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-16 text-center">
              <ImageIcon className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">上傳圖片並點擊合併後即可看到預覽</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ImageMerger

