import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { 
  HelpCircle, 
  X, 
  Keyboard,
  Mouse,
  Upload,
  Download,
  Zap,
  Info
} from 'lucide-react'

const HelpDialog = ({ isOpen, onClose }) => {
  if (!isOpen) return null

  const shortcuts = [
    { key: 'Ctrl/Cmd + U', description: '上傳圖片', icon: Upload },
    { key: 'Ctrl/Cmd + D', description: '下載結果', icon: Download },
    { key: 'Ctrl/Cmd + Enter', description: '開始合併', icon: Zap },
    { key: 'Esc', description: '清除/取消', icon: X },
  ]

  const tips = [
    '支援拖拽上傳圖片檔案',
    '可以同時處理多種圖片格式 (PNG, JPEG, WebP)',
    '所有處理都在瀏覽器中進行，保護您的隱私',
    '批次處理支援暫停和繼續功能',
    '可以儲存常用的合併設定為配方'
  ]

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <HelpCircle className="h-5 w-5" />
              <span>使用說明</span>
            </CardTitle>
            <CardDescription>
              快捷鍵和使用技巧
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* 鍵盤快捷鍵 */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center space-x-2">
              <Keyboard className="h-4 w-4" />
              <span>鍵盤快捷鍵</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {shortcuts.map((shortcut, index) => {
                const IconComponent = shortcut.icon
                return (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <IconComponent className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{shortcut.description}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {shortcut.key}
                    </Badge>
                  </div>
                )
              })}
            </div>
          </div>

          {/* 使用技巧 */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center space-x-2">
              <Info className="h-4 w-4" />
              <span>使用技巧</span>
            </h3>
            <div className="space-y-2">
              {tips.map((tip, index) => (
                <div key={index} className="flex items-start space-x-2 p-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{tip}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 操作說明 */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center space-x-2">
              <Mouse className="h-4 w-4" />
              <span>操作說明</span>
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">單次合併</h4>
                <p className="text-sm text-blue-700">
                  1. 上傳兩張圖片<br/>
                  2. 選擇合併方向和對齊方式<br/>
                  3. 點擊「合併圖片」按鈕<br/>
                  4. 預覽結果並下載
                </p>
              </div>
              
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-medium text-green-900 mb-2">批次處理</h4>
                <p className="text-sm text-green-700">
                  1. 選擇兩個包含圖片的資料夾<br/>
                  2. 選擇配對策略<br/>
                  3. 設定合併參數<br/>
                  4. 點擊「預覽配對」確認<br/>
                  5. 開始批次處理
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={onClose}>
              知道了
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default HelpDialog

