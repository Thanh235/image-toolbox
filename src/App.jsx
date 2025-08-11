import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { 
  Images, 
  Layers, 
  Settings, 
  Download, 
  Upload,
  Zap,
  Sparkles,
  ArrowRight,
  Github,
  Heart,
  HelpCircle
} from 'lucide-react'
import ImageMerger from './components/ImageMerger.jsx'
import BatchProcessor from './components/BatchProcessor.jsx'
import KeyboardShortcuts from './components/KeyboardShortcuts.jsx'
import HelpDialog from './components/HelpDialog.jsx'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('single')
  const [showHelp, setShowHelp] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <Images className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  圖片工具箱
                </h1>
                <p className="text-sm text-muted-foreground">專業圖片合併工具</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="hidden sm:flex">
                <Sparkles className="h-3 w-3 mr-1" />
                免費使用
              </Badge>
              <Button variant="outline" size="sm" onClick={() => setShowHelp(true)}>
                <HelpCircle className="h-4 w-4 mr-2" />
                說明
              </Button>
              <Button variant="outline" size="sm">
                <Github className="h-4 w-4 mr-2" />
                GitHub
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-slate-900 to-slate-600 bg-clip-text text-transparent">
            強大的圖片合併工具
          </h2>
          <p className="text-xl text-muted-foreground mb-6 max-w-2xl mx-auto">
            支援單次合併與批次處理，提供專業級的圖片處理功能，完全在瀏覽器中運行，保護您的隱私
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <Badge variant="outline" className="px-4 py-2">
              <Zap className="h-4 w-4 mr-2" />
              即時預覽
            </Badge>
            <Badge variant="outline" className="px-4 py-2">
              <Layers className="h-4 w-4 mr-2" />
              批次處理
            </Badge>
            <Badge variant="outline" className="px-4 py-2">
              <Settings className="h-4 w-4 mr-2" />
              多種格式
            </Badge>
          </div>
        </div>

        {/* Main Tool Interface */}
        <div className="max-w-6xl mx-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="single" className="flex items-center space-x-2">
                <Images className="h-4 w-4" />
                <span>單次合併</span>
              </TabsTrigger>
              <TabsTrigger value="batch" className="flex items-center space-x-2">
                <Layers className="h-4 w-4" />
                <span>批次處理</span>
              </TabsTrigger>
              <TabsTrigger value="advanced" className="flex items-center space-x-2">
                <Settings className="h-4 w-4" />
                <span>進階工具</span>
              </TabsTrigger>
            </TabsList>

            {/* Single Merge Tab */}
            <TabsContent value="single" className="space-y-6">
              <ImageMerger />
            </TabsContent>

            {/* Batch Processing Tab */}
            <TabsContent value="batch" className="space-y-6">
              <BatchProcessor />
            </TabsContent>

            {/* Advanced Tools Tab */}
            <TabsContent value="advanced" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">水印功能</CardTitle>
                    <CardDescription>為圖片添加文字或圖片水印</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full" disabled>
                      即將推出
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">尺寸調整</CardTitle>
                    <CardDescription>調整圖片尺寸和比例</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full" disabled>
                      即將推出
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">配方管理</CardTitle>
                    <CardDescription>儲存和管理常用設定</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="outline" className="w-full" disabled>
                      即將推出
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-muted-foreground mb-2">
              Made with <Heart className="h-4 w-4 inline text-red-500" /> by Manus Team
            </p>
            <p className="text-sm text-muted-foreground">
              完全在瀏覽器中運行，保護您的隱私安全
            </p>
          </div>
        </div>
      </footer>

      {/* Keyboard Shortcuts */}
      <KeyboardShortcuts />

      {/* Help Dialog */}
      <HelpDialog isOpen={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  )
}

export default App

