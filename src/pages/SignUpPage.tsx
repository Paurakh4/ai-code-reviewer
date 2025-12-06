import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Github, ArrowLeft, Mail, Lock, User, Zap } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

export default function SignUpPage() {
  const { signInWithGitHub, signInWithEmail, signUpWithEmail } = useAuth()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [isSignIn, setIsSignIn] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  })

  const handleGitHubSignUp = async () => {
    setIsLoading(true)
    try {
      await signInWithGitHub()
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign up with GitHub')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDemoLogin = () => {
    toast.success('Demo mode activated! Exploring Codora dashboard...', {
      duration: 2000,
      icon: '🎯'
    })
    // Set a demo user in localStorage for demo mode
    localStorage.setItem('demoMode', 'true')
    localStorage.setItem('demoUser', JSON.stringify({
      id: 'demo-user',
      email: 'demo@codora.ai',
      user_metadata: {
        full_name: 'Demo User',
        avatar_url: null
      }
    }))
    setTimeout(() => {
      navigate('/dashboard')
    }, 500)
  }

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    
    console.log('Form submitted:', { email: formData.email, password: '***', name: formData.name, isSignIn })
    
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all required fields')
      return
    }

    if (!isSignIn && !formData.name) {
      toast.error('Please enter your name')
      return
    }

    setIsLoading(true)
    try {
      if (isSignIn) {
        console.log('Calling signInWithEmail...')
        await signInWithEmail(formData.email, formData.password)
        console.log('signInWithEmail completed, navigating to dashboard...')
        navigate('/dashboard')
      } else {
        console.log('Calling signUpWithEmail...')
        await signUpWithEmail(formData.email, formData.password, formData.name)
        console.log('signUpWithEmail completed')
      }
    } catch (error: any) {
      console.error('Email auth error:', error)
      // Error handling is done in AuthContext, but let's log it here too
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50" style={{ 
      fontFamily: '"Geist Mono", monospace'
    }}>
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <img src="/codora-logo.png" alt="Codora" className="h-10 w-auto" />
            </div>
            
            {/* Back to Home */}
            <a href="/" className="flex items-center text-gray-700 hover:text-[#0f6b42] transition-colors font-mono">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex items-center justify-center min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
        <motion.div 
          className="max-w-md w-full"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Sign Up Card */}
          <div className="bg-white shadow-lg border border-gray-200 rounded-lg p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <img src="/codora-logo.png" alt="Codora" className="h-12 w-auto mx-auto mb-6" />
              <h1 className="text-4xl font-bold mb-2 font-mono" style={{ color: '#107A4D' }}>
                {isSignIn ? 'Welcome back?' : 'Impossible?'}
              </h1>
              <h2 className="text-4xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                {isSignIn ? 'Sign in.' : 'Possible.'}
              </h2>
              <p className="text-gray-600 font-mono text-lg">
                {isSignIn ? 'Sign in to your account' : 'The AI for code reviewers'}
              </p>
            </div>

            {/* GitHub Button */}
            <div className="mb-6">
              <Button 
                onClick={handleGitHubSignUp}
                disabled={isLoading}
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 bg-white text-gray-700 font-mono hover:bg-gray-50 rounded-lg transition-all duration-300"
              >
                <Github className="mr-3 h-5 w-5" />
                Continue with GitHub
              </Button>
            </div>

            {/* Demo Access Button */}
            <div className="mb-6">
              <Button 
                onClick={handleDemoLogin}
                variant="outline"
                className="w-full flex items-center justify-center px-4 py-3 border-2 border-[#107A4D] bg-[#107A4D]/5 text-[#107A4D] font-mono hover:bg-[#107A4D]/10 rounded-lg transition-all duration-300 transform hover:scale-105"
              >
                <Zap className="mr-3 h-5 w-5" />
                Try Demo - Test Navigation
              </Button>
              <p className="text-xs text-gray-500 text-center mt-2 font-mono">
                Explore the mobile-responsive sidebar without signing up
              </p>
            </div>

            {/* Divider */}
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500 font-mono">OR</span>
              </div>
            </div>

            {/* Email Form */}
            <form onSubmit={handleEmailAuth} className="space-y-4">
              {!isSignIn && (
                <div>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#107A4D] focus:border-transparent font-mono"
                      required={!isSignIn}
                    />
                  </div>
                </div>
              )}
              
              <div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="email"
                    placeholder="Enter your personal or work email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#107A4D] focus:border-transparent font-mono"
                    required
                  />
                </div>
              </div>
              
              <div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#107A4D] focus:border-transparent font-mono"
                    required
                    minLength={6}
                  />
                </div>
              </div>
              
              <Button 
                type="submit"
                disabled={isLoading}
                className="w-full py-3 text-white font-mono rounded-lg hover:bg-[#0f6b42] transition-all duration-300"
                style={{ backgroundColor: '#107A4D' }}
              >
                {isLoading ? 'Please wait...' : `Continue with email`}
              </Button>
            </form>

            {/* Footer */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600 font-mono mb-4">
                By continuing, you acknowledge our{' '}
                <a href="/privacy" className="text-[#107A4D] hover:underline">
                  Privacy Policy
                </a>
                .
              </p>
              
              <button
                onClick={() => setIsSignIn(!isSignIn)}
                className="text-[#107A4D] hover:text-[#0f6b42] font-mono text-sm transition-colors"
              >
                {isSignIn ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
              </button>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  )
}