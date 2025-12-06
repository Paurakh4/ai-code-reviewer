import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CodeReview, CodeIssue } from '@/lib/supabase'
import { 
  Bug, 
  Shield, 
  Zap, 
  Palette, 
  ChevronDown, 
  ChevronRight, 
  Download, 
  Copy, 
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  TrendingUp,
  Clock,
  FileText
} from 'lucide-react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { parseDiff, Diff, Hunk } from 'react-diff-view'
import { toast } from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

interface CodeResultsPanelProps {
  review: CodeReview
  onBackToInput: () => void
}

const ISSUE_CONFIG = {
  Bug: { icon: Bug, color: 'red', bgColor: 'bg-red-500/10', textColor: 'text-red-400', borderColor: 'border-red-500/30' },
  Security: { icon: Shield, color: 'orange', bgColor: 'bg-orange-500/10', textColor: 'text-orange-400', borderColor: 'border-orange-500/30' },
  Performance: { icon: Zap, color: 'blue', bgColor: 'bg-blue-500/10', textColor: 'text-blue-400', borderColor: 'border-blue-500/30' },
  Style: { icon: Palette, color: 'purple', bgColor: 'bg-purple-500/10', textColor: 'text-purple-400', borderColor: 'border-purple-500/30' }
}

const SEVERITY_CONFIG = {
  high: { label: 'High', color: 'text-red-400', bgColor: 'bg-red-500/20' },
  medium: { label: 'Medium', color: 'text-yellow-400', bgColor: 'bg-yellow-500/20' },
  low: { label: 'Low', color: 'text-green-400', bgColor: 'bg-green-500/20' }
}

export default function CodeResultsPanel({ review, onBackToInput }: CodeResultsPanelProps) {
  const [expandedIssues, setExpandedIssues] = useState<Set<number>>(new Set())
  const [selectedTab, setSelectedTab] = useState('overview')
  const [showFixedCode, setShowFixedCode] = useState(false)

  const toggleIssue = (index: number) => {
    const newExpanded = new Set(expandedIssues)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
    } else {
      newExpanded.add(index)
    }
    setExpandedIssues(newExpanded)
  }

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`${type} copied to clipboard`)
    } catch (error) {
      toast.error('Failed to copy to clipboard')
    }
  }

  const downloadCode = (code: string, filename: string) => {
    const blob = new Blob([code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Code downloaded successfully')
  }

  const getQualityColor = (score: number) => {
    if (score >= 90) return 'text-green-500'
    if (score >= 70) return 'text-yellow-500'
    return 'text-red-500'
  }

  const getQualityGradient = (score: number) => {
    if (score >= 90) return 'from-green-500 to-emerald-500'
    if (score >= 70) return 'from-yellow-500 to-orange-500'
    return 'from-red-500 to-rose-500'
  }

  const issuesByType = review.issues.reduce((acc, issue, index) => {
    if (!acc[issue.type]) acc[issue.type] = []
    acc[issue.type].push({ ...issue, index })
    return acc
  }, {} as Record<string, (CodeIssue & { index: number })[]>)

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-slate-800/50 bg-slate-900/50 px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm"
              className="text-slate-400 hover:text-white"
              onClick={onBackToInput}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Input
            </Button>
            <div className="w-px h-6 bg-slate-700" />
            <div>
              <h2 className="text-xl font-semibold text-white">
                {review.file_path || `${review.language} Analysis`}
              </h2>
              <p className="text-sm text-slate-400 flex items-center">
                <Clock className="mr-1 h-3 w-3" />
                {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
              </p>
            </div>
          </div>

          {/* Quality Score */}
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <div className={`text-3xl font-bold ${getQualityColor(review.quality_score)}`}>
                {review.quality_score}/100
              </div>
              <div className="text-sm text-slate-400">Quality Score</div>
            </div>
            
            <div className="w-24 h-24 relative">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                  className="text-slate-700"
                />
                <motion.circle
                  cx="48"
                  cy="48"
                  r="40"
                  stroke="url(#gradient)"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - review.quality_score / 100)}`}
                  strokeLinecap="round"
                  initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 40 * (1 - review.quality_score / 100) }}
                  transition={{ duration: 1.5, ease: 'easeOut' }}
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" className={`stop-color-${review.quality_score >= 90 ? 'green' : review.quality_score >= 70 ? 'yellow' : 'red'}-500`} />
                    <stop offset="100%" className={`stop-color-${review.quality_score >= 90 ? 'emerald' : review.quality_score >= 70 ? 'orange' : 'rose'}-500`} />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="h-full flex flex-col">
          <div className="border-b border-slate-800/50 px-8 py-4">
            <TabsList className="bg-slate-900/50">
              <TabsTrigger value="overview" className="data-[state=active]:bg-green-500/20 data-[state=active]:text-green-400">
                <TrendingUp className="mr-2 h-4 w-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="issues" className="data-[state=active]:bg-green-500/20 data-[state=active]:text-green-400">
                <AlertTriangle className="mr-2 h-4 w-4" />
                Issues ({review.issues.length})
              </TabsTrigger>
              <TabsTrigger value="diff" className="data-[state=active]:bg-green-500/20 data-[state=active]:text-green-400" disabled={!review.fixed_code}>
                <FileText className="mr-2 h-4 w-4" />
                Before/After
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-hidden">
            {/* Overview Tab */}
            <TabsContent value="overview" className="h-full overflow-y-auto p-8 mt-0">
              <div className="space-y-8">
                {/* Summary */}
                <motion.div 
                  className="bg-slate-900/50 rounded-2xl p-6 border border-slate-800/50"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <h3 className="text-lg font-semibold text-white mb-3">Analysis Summary</h3>
                  <p className="text-slate-300 leading-relaxed">{review.analysis_summary}</p>
                </motion.div>

                {/* Issue Categories */}
                <motion.div 
                  className="grid grid-cols-2 lg:grid-cols-4 gap-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  {Object.entries(ISSUE_CONFIG).map(([type, config]) => {
                    const count = review.issues.filter(issue => issue.type === type).length
                    const Icon = config.icon
                    
                    return (
                      <div 
                        key={type}
                        className={`${config.bgColor} rounded-xl p-4 border ${config.borderColor}`}
                      >
                        <div className="flex items-center space-x-3 mb-2">
                          <Icon className={`h-5 w-5 ${config.textColor}`} />
                          <span className="font-medium text-white">{type}</span>
                        </div>
                        <div className={`text-2xl font-bold ${config.textColor}`}>{count}</div>
                        <div className="text-sm text-slate-400">
                          {count === 1 ? 'issue' : 'issues'} found
                        </div>
                      </div>
                    )
                  })}
                </motion.div>

                {/* Actions */}
                <motion.div 
                  className="flex space-x-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <Button
                    onClick={() => copyToClipboard(review.original_code, 'Original code')}
                    variant="outline"
                    className="border-slate-700 text-white hover:bg-slate-800"
                  >
                    <Copy className="mr-2 h-4 w-4" />
                    Copy Original
                  </Button>
                  
                  {review.fixed_code && (
                    <>
                      <Button
                        onClick={() => copyToClipboard(review.fixed_code!, 'Fixed code')}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Copy Fixed Code
                      </Button>
                      
                      <Button
                        onClick={() => downloadCode(review.fixed_code!, `fixed-${review.file_path || 'code.txt'}`)}
                        variant="outline"
                        className="border-green-600 text-green-400 hover:bg-green-600 hover:text-white"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        Download Fixed
                      </Button>
                    </>
                  )}
                </motion.div>
              </div>
            </TabsContent>

            {/* Issues Tab */}
            <TabsContent value="issues" className="h-full overflow-y-auto p-8 mt-0">
              <div className="space-y-6">
                {Object.entries(issuesByType).map(([type, issues]) => {
                  const config = ISSUE_CONFIG[type as keyof typeof ISSUE_CONFIG]
                  const Icon = config.icon
                  
                  return (
                    <motion.div 
                      key={type}
                      className={`${config.bgColor} rounded-2xl border ${config.borderColor}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      <div className="p-6 border-b border-slate-800/30">
                        <div className="flex items-center space-x-3">
                          <Icon className={`h-6 w-6 ${config.textColor}`} />
                          <h3 className="text-lg font-semibold text-white">
                            {type} Issues ({issues.length})
                          </h3>
                        </div>
                      </div>
                      
                      <div className="p-6 space-y-4">
                        {issues.map((issue, idx) => {
                          const isExpanded = expandedIssues.has(issue.index)
                          const severityConfig = SEVERITY_CONFIG[issue.severity]
                          
                          return (
                            <div 
                              key={idx}
                              className="bg-slate-900/50 rounded-lg border border-slate-800/50 overflow-hidden"
                            >
                              <div 
                                className="p-4 cursor-pointer hover:bg-slate-800/30 transition-colors"
                                onClick={() => toggleIssue(issue.index)}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-3 mb-2">
                                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${severityConfig.bgColor} ${severityConfig.color}`}>
                                        {severityConfig.label}
                                      </span>
                                      <span className="text-sm text-slate-400">Line {issue.line}</span>
                                    </div>
                                    <p className="text-white font-medium mb-1">{issue.description}</p>
                                    <p className="text-sm text-slate-300">{issue.fix}</p>
                                  </div>
                                  
                                  <div className="ml-4">
                                    {isExpanded ? (
                                      <ChevronDown className="h-5 w-5 text-slate-400" />
                                    ) : (
                                      <ChevronRight className="h-5 w-5 text-slate-400" />
                                    )}
                                  </div>
                                </div>
                              </div>
                              
                              {isExpanded && (
                                <motion.div 
                                  className="border-t border-slate-800/30 p-4 bg-slate-950/50"
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  transition={{ duration: 0.3 }}
                                >
                                  <h4 className="text-sm font-medium text-white mb-2">Suggested Fix:</h4>
                                  <div className="bg-slate-900 rounded-lg p-3 border border-slate-700">
                                    <code className="text-sm text-green-400">{issue.fix}</code>
                                  </div>
                                </motion.div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </TabsContent>

            {/* Diff Tab */}
            <TabsContent value="diff" className="h-full overflow-y-auto p-8 mt-0">
              {review.fixed_code ? (
                <motion.div 
                  className="space-y-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">Before/After Comparison</h3>
                    <div className="flex space-x-4">
                      <Button
                        variant={showFixedCode ? "outline" : "default"}
                        onClick={() => setShowFixedCode(false)}
                        className="bg-red-600 hover:bg-red-700 text-white"
                      >
                        Original Code
                      </Button>
                      <Button
                        variant={showFixedCode ? "default" : "outline"}
                        onClick={() => setShowFixedCode(true)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        Fixed Code
                      </Button>
                    </div>
                  </div>
                  
                  <div className="bg-slate-900 rounded-lg border border-slate-700 overflow-hidden">
                    <SyntaxHighlighter
                      language={review.language}
                      style={oneDark}
                      showLineNumbers
                      customStyle={{
                        margin: 0,
                        background: 'transparent',
                        fontSize: '14px'
                      }}
                    >
                      {showFixedCode ? review.fixed_code : review.original_code}
                    </SyntaxHighlighter>
                  </div>
                </motion.div>
              ) : (
                <div className="flex items-center justify-center h-full text-center">
                  <div>
                    <FileText className="h-16 w-16 text-slate-600 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">No Fixed Code Available</h3>
                    <p className="text-slate-400">This analysis didn't generate fixed code.</p>
                  </div>
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}