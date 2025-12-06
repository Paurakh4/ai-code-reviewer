import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useRepositories } from '@/hooks/useRepositories'
import { GitBranch, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

type CallbackStatus = 'processing' | 'success' | 'error'

export default function OAuthCallback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { handleOAuthCallback } = useRepositories()
  const [status, setStatus] = useState<CallbackStatus>('processing')
  const [message, setMessage] = useState('Processing OAuth callback...')
  const [repositoryCount, setRepositoryCount] = useState(0)

  useEffect(() => {
    const processCallback = async () => {
      try {
        const code = searchParams.get('code')
        const state = searchParams.get('state')
        const error = searchParams.get('error')

        if (error) {
          throw new Error(`OAuth error: ${error}`)
        }

        if (!code || !state) {
          throw new Error('Missing OAuth parameters')
        }

        // Extract provider from state
        const provider = state.startsWith('github') ? 'github' : 'gitlab'
        
        setMessage(`Connecting to ${provider}...`)
        
        const result = await handleOAuthCallback(code, state, provider)
        
        setRepositoryCount(result.repositories_count)
        setStatus('success')
        setMessage(`Successfully connected ${result.repositories_count} repositories!`)
        
        // Redirect to dashboard after 3 seconds
        setTimeout(() => {
          navigate('/dashboard')
        }, 3000)
        
      } catch (error: any) {
        console.error('OAuth callback error:', error)
        setStatus('error')
        setMessage(error.message || 'Failed to connect repositories')
      }
    }

    processCallback()
  }, [searchParams, handleOAuthCallback, navigate])

  const getStatusIcon = () => {
    switch (status) {
      case 'processing':
        return <Loader2 className="h-16 w-16 animate-spin" style={{ color: '#107A4D' }} />
      case 'success':
        return <CheckCircle className="h-16 w-16" style={{ color: '#107A4D' }} />
      case 'error':
        return <AlertCircle className="h-16 w-16 text-red-500" />
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'processing':
        return '#107A4D'
      case 'success':
        return '#107A4D'
      case 'error':
        return '#ef4444'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4" style={{ 
      fontFamily: '"Geist Mono", monospace'
    }}>
      <motion.div
        className="bg-white rounded-none p-12 shadow-lg border-2 border-gray-200 text-center max-w-md w-full"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          className="mb-8"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {getStatusIcon()}
        </motion.div>
        
        <motion.h1 
          className="text-2xl font-bold mb-4 font-mono"
          style={{ color: getStatusColor() }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {status === 'processing' && 'Connecting Repository'}
          {status === 'success' && 'Connection Successful!'}
          {status === 'error' && 'Connection Failed'}
        </motion.h1>
        
        <motion.p 
          className="text-gray-600 mb-8 font-mono"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          {message}
        </motion.p>
        
        {status === 'success' && (
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <div className="bg-gray-100 rounded-none p-4 mb-4">
              <div className="flex items-center justify-center space-x-2 text-sm font-mono text-gray-600">
                <GitBranch className="h-4 w-4" />
                <span>{repositoryCount} repositories connected</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 font-mono">
              Redirecting to dashboard in a few seconds...
            </p>
          </motion.div>
        )}
        
        {status === 'error' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Button
              onClick={() => navigate('/dashboard')}
              className="text-white px-6 py-2 h-auto font-mono rounded-none"
              style={{ backgroundColor: '#107A4D', borderColor: '#107A4D' }}
            >
              Return to Dashboard
            </Button>
          </motion.div>
        )}
        
        {status === 'processing' && (
          <motion.div
            className="text-sm text-gray-500 font-mono"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            Please wait while we connect your repositories...
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}