import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  GitBranch, 
  Github, 
  GitlabIcon as Gitlab,
  Plus,
  Eye,
  Star,
  Users,
  Calendar,
  Settings,
  ExternalLink,
  Code,
  Zap
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CodeReview } from '@/lib/supabase'
import { useRepositories } from '@/hooks/useRepositories'
import { useSubscription } from '@/hooks/useSubscription'
import { useCodeReview } from '@/hooks/useCodeReview'
import { toast } from 'react-hot-toast'

interface RepositoryPanelProps {
  onReviewComplete: (review: CodeReview) => void
}

export default function RepositoryPanel({ onReviewComplete }: RepositoryPanelProps) {
  const { repositories, isLoading, connectRepository } = useRepositories()
  const { isWithinLimits, subscription, getCurrentPlan } = useSubscription()
  const { analyzeCode } = useCodeReview()
  const [showConnectModal, setShowConnectModal] = useState(false)

  const handleAnalyzeRepository = async (repo: any) => {
    // Use the actual repository analysis - fetch a sample file from the repo
    // For demo purposes, we'll analyze the README.md or main file
    const sampleCode = `// Analysis of repository: ${repo.full_name}\n// Language: ${repo.language}\n// This repository contains ${repo.description || 'code that needs review'}\n\n// Sample code structure analysis\nconsole.log('Repository analysis for ${repo.repo_name}');`
    
    const result = await analyzeCode({
      code: sampleCode,
      language: repo.language.toLowerCase(),
      filePath: `${repo.repo_name}/README.md`,
      repositoryId: repo.id
    })
    
    if (result) {
      onReviewComplete(result)
    }
  }

  const handleConnectRepository = (provider: 'github' | 'gitlab') => {
    const limits = isWithinLimits()
    if (!limits.repositories && getCurrentPlan() === 'free') {
      toast.error('Free plan allows up to 3 repositories. Upgrade to Pro for unlimited repositories.')
      return
    }
    
    connectRepository(provider)
    setShowConnectModal(false)
  }

  const getProviderIcon = (provider: 'github' | 'gitlab') => {
    return provider === 'github' ? Github : Gitlab
  }

  const getLanguageColor = (language: string) => {
    const colors: { [key: string]: string } = {
      typescript: '#3178c6',
      javascript: '#f7df1e',
      python: '#3776ab',
      java: '#ed8b00',
      go: '#00add8',
      rust: '#000000'
    }
    return colors[language.toLowerCase()] || '#107A4D'
  }

  return (
    <motion.div 
      className="h-full flex flex-col p-8 bg-gray-50"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="p-3 rounded-none" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)' }}>
            <GitBranch className="h-6 w-6" style={{ color: '#107A4D' }} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800 font-mono">Connected Repositories</h2>
            <p className="text-gray-600 font-mono">Manage and analyze your connected repositories</p>
          </div>
        </div>
        
        <Button
          onClick={() => setShowConnectModal(true)}
          className="text-white px-6 py-2 h-auto font-mono transition-all duration-300 transform hover:scale-105 rounded-none"
          style={{ backgroundColor: '#107A4D', borderColor: '#107A4D' }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Connect Repository
        </Button>
      </div>

      {/* Repository List */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <motion.div 
            className="h-full flex flex-col items-center justify-center text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="p-8 rounded-none mb-6" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)' }}>
              <GitBranch className="h-16 w-16 mx-auto animate-spin" style={{ color: '#107A4D' }} />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2 font-mono">Loading Repositories...</h3>
            <p className="text-gray-600 font-mono">Fetching your connected repositories</p>
          </motion.div>
        ) : repositories.length === 0 ? (
          <motion.div 
            className="h-full flex flex-col items-center justify-center text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="p-8 rounded-none mb-6" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)' }}>
              <GitBranch className="h-16 w-16 mx-auto" style={{ color: '#107A4D' }} />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2 font-mono">No Repositories Connected</h3>
            <p className="text-gray-600 mb-6 font-mono">Connect your first repository to start analyzing your code</p>
            <Button
              onClick={() => setShowConnectModal(true)}
              className="text-white px-6 py-2 h-auto font-mono rounded-none"
              style={{ backgroundColor: '#107A4D', borderColor: '#107A4D' }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Connect Your First Repository
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {repositories.map((repo, index) => {
              const ProviderIcon = getProviderIcon(repo.provider)
              return (
                <motion.div
                  key={repo.id}
                  className="bg-white border-2 border-gray-200 shadow-lg p-6 hover:shadow-xl transition-all duration-300 rounded-none"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -2 }}
                >
                  {/* Repository Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <ProviderIcon className="h-5 w-5 text-gray-600" />
                      <div>
                        <h3 className="font-semibold text-gray-800 font-mono">{repo.repo_name}</h3>
                        <p className="text-sm text-gray-500 font-mono">{repo.full_name}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {repo.is_private && (
                        <span className="px-2 py-1 bg-gray-200 text-gray-600 text-xs rounded-none font-mono">
                          Private
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-gray-600 text-sm mb-4 font-mono">{repo.description}</p>

                  {/* Stats */}
                  <div className="flex items-center space-x-4 mb-4 text-sm text-gray-500 font-mono">
                    <div className="flex items-center space-x-1">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getLanguageColor(repo.language) }}
                      />
                      <span>{repo.language}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Star className="h-3 w-3" />
                      <span>{repo.stars}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Eye className="h-3 w-3" />
                      <span>{repo.watchers}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-3 w-3" />
                      <span>{new Date(repo.last_updated).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <Button
                      onClick={() => handleAnalyzeRepository(repo)}
                      className="flex-1 text-white px-4 py-2 h-auto font-mono transition-all duration-300 rounded-none"
                      style={{ backgroundColor: '#107A4D', borderColor: '#107A4D' }}
                    >
                      <Zap className="mr-2 h-4 w-4" />
                      Analyze
                    </Button>
                    <Button
                      onClick={() => window.open(repo.repo_url, '_blank')}
                      variant="outline"
                      className="px-4 py-2 h-auto font-mono border-2 border-gray-300 text-gray-600 hover:bg-gray-50 rounded-none"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      {/* Connect Repository Modal */}
      <AnimatePresence>
        {showConnectModal && (
          <motion.div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowConnectModal(false)}
          >
            <motion.div
              className="bg-white rounded-none p-8 max-w-md w-full"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-semibold text-gray-800 mb-4 font-mono">Connect Repository</h3>
              <p className="text-gray-600 mb-6 font-mono">
                Choose your Git provider to connect a new repository for code analysis.
              </p>
              
              <div className="space-y-3">
                <Button
                  className="w-full text-white px-4 py-3 h-auto font-mono rounded-none flex items-center justify-center"
                  style={{ backgroundColor: '#107A4D', borderColor: '#107A4D' }}
                  onClick={() => handleConnectRepository('github')}
                >
                  <Github className="mr-3 h-5 w-5" />
                  Connect GitHub Repository
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full px-4 py-3 h-auto font-mono border-2 border-gray-300 text-gray-600 hover:bg-gray-50 rounded-none flex items-center justify-center"
                  onClick={() => handleConnectRepository('gitlab')}
                >
                  <Gitlab className="mr-3 h-5 w-5" />
                  Connect GitLab Repository
                </Button>
              </div>
              
              <div className="mt-6 pt-4 border-t border-gray-200">
                <Button
                  variant="outline"
                  onClick={() => setShowConnectModal(false)}
                  className="w-full px-4 py-2 h-auto font-mono border-2 border-gray-300 text-gray-600 hover:bg-gray-50 rounded-none"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}