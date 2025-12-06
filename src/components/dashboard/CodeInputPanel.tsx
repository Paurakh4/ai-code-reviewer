import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCodeReview } from '@/hooks/useCodeReview'
import { CodeReview } from '@/lib/supabase'
import { 
  Code, 
  GitBranch, 
  Upload, 
  Zap, 
  FileText,
  AlertCircle,
  Loader2
} from 'lucide-react'
import Editor from '@monaco-editor/react'
import RepositoryPanel from './RepositoryPanel'
import { toast } from 'react-hot-toast'

interface CodeInputPanelProps {
  activeTab: 'paste' | 'repository'
  onReviewComplete: (review: CodeReview) => void
}

const LANGUAGE_OPTIONS = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' }
]

export default function CodeInputPanel({ activeTab, onReviewComplete }: CodeInputPanelProps) {
  const [code, setCode] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState('javascript')
  const [fileName, setFileName] = useState('')
  const { analyzeCode, isAnalyzing } = useCodeReview()

  const handleAnalyzeCode = async () => {
    if (!code.trim()) {
      toast.error('Please enter some code to analyze')
      return
    }

    const result = await analyzeCode({
      code,
      language: selectedLanguage,
      filePath: fileName || `untitled.${selectedLanguage === 'javascript' ? 'js' : selectedLanguage === 'typescript' ? 'ts' : selectedLanguage}`
    })

    if (result) {
      onReviewComplete(result)
      // Clear the input after successful analysis
      setCode('')
      setFileName('')
    }
  }

  const handleEditorMount = (editor: any) => {
    // Configure editor theme for dark mode
    editor.updateOptions({
      theme: 'vs-dark',
      fontSize: 14,
      wordWrap: 'on',
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      renderWhitespace: 'selection',
      bracketPairColorization: { enabled: true }
    })
  }

  return (
    <div className="h-full p-8 bg-gray-50">
      <Tabs value={activeTab} className="h-full flex flex-col">
        {/* Paste Code Tab */}
        <TabsContent value="paste" className="flex-1 flex flex-col mt-0 space-y-6">
          <motion.div 
            className="flex-1 flex flex-col min-h-0"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Code Input Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="p-3 rounded-xl" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)' }}>
                  <Code className="h-6 w-6" style={{ color: '#107A4D' }} />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-800 font-mono">Paste Your Code</h2>
                  <p className="text-gray-600 font-mono">Enter code below for AI-powered analysis</p>
                </div>
              </div>
            </div>

            {/* Language and File Name */}
            <div className="flex space-x-4 mb-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2 font-mono">
                  Programming Language
                </label>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full bg-white border-2 border-gray-300 rounded-none px-3 py-2 text-gray-800 font-mono focus:outline-none focus:border-[#107A4D] transition-colors"
                >
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2 font-mono">
                  File Name (Optional)
                </label>
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder={`example.${selectedLanguage === 'javascript' ? 'js' : selectedLanguage === 'typescript' ? 'ts' : selectedLanguage}`}
                  className="w-full bg-white border-2 border-gray-300 rounded-none px-3 py-2 text-gray-800 placeholder-gray-500 font-mono focus:outline-none focus:border-[#107A4D] transition-colors"
                />
              </div>
            </div>

            {/* Code Editor */}
            <div className="flex-1 min-h-0">
              <label className="block text-sm font-medium text-gray-700 mb-2 font-mono">
                Code
              </label>
              <div className="h-full bg-white rounded-none border-2 border-gray-300 overflow-hidden">
                <Editor
                  height="100%"
                  language={selectedLanguage}
                  value={code}
                  onChange={(value) => setCode(value || '')}
                  onMount={handleEditorMount}
                  theme="vs"
                  options={{
                    fontSize: 14,
                    wordWrap: 'on',
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    renderWhitespace: 'selection',
                    bracketPairColorization: { enabled: true },
                    tabSize: 2,
                    insertSpaces: true,
                    automaticLayout: true
                  }}
                />
              </div>
            </div>

            {/* Analyze Button */}
            <div className="mt-6">
              <Button
                onClick={handleAnalyzeCode}
                disabled={isAnalyzing || !code.trim()}
                size="lg"
                className="text-white px-8 py-3 h-auto font-mono transition-all duration-300 transform hover:scale-105 disabled:transform-none disabled:opacity-50 rounded-none"
                style={{ backgroundColor: '#107A4D', borderColor: '#107A4D' }}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing Code...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-5 w-5" />
                    Analyze Code
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        </TabsContent>

        {/* Repository Tab */}
        <TabsContent value="repository" className="flex-1 flex flex-col mt-0">
          <RepositoryPanel onReviewComplete={onReviewComplete} />
        </TabsContent>
      </Tabs>
    </div>
  )
}