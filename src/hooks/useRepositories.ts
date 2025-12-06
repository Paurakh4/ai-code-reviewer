import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'react-hot-toast'

interface Repository {
  id: string
  user_id: string
  provider: 'github' | 'gitlab'
  provider_repo_id: string
  repo_name: string
  repo_url: string
  full_name: string
  description: string
  language: string
  stars: number
  watchers: number
  is_private: boolean
  default_branch: string
  last_updated: string
  is_active: boolean
  created_at: string
}

export function useRepositories() {
  const { user } = useAuth()
  const [repositories, setRepositories] = useState<Repository[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)

  const fetchRepositories = async () => {
    if (!user) return
    
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('repositories')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('last_updated', { ascending: false })

      if (error) throw error
      
      setRepositories(data || [])
    } catch (error: any) {
      console.error('Error fetching repositories:', error)
      toast.error('Failed to load repositories')
    } finally {
      setIsLoading(false)
    }
  }

  const connectRepository = async (provider: 'github' | 'gitlab') => {
    if (!user) {
      toast.error('Please sign in to connect repositories')
      return
    }

    setIsConnecting(true)
    try {
      // Generate OAuth URL
      const redirectUri = `${window.location.origin}/auth/oauth-callback`
      const state = `${provider}-${Date.now()}`
      
      let oauthUrl: string
      
      if (provider === 'github') {
        const githubClientId = 'your_github_client_id' // This would come from env in real app
        oauthUrl = `https://github.com/login/oauth/authorize?client_id=${githubClientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=repo&state=${state}`
      } else {
        const gitlabClientId = 'your_gitlab_client_id' // This would come from env in real app
        oauthUrl = `https://gitlab.com/oauth/authorize?client_id=${gitlabClientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=read_user+read_repository&state=${state}`
      }
      
      // Store state for verification
      localStorage.setItem('oauth_state', state)
      
      // Redirect to OAuth provider
      window.location.href = oauthUrl
    } catch (error: any) {
      console.error('Error initiating OAuth:', error)
      toast.error('Failed to initiate repository connection')
      setIsConnecting(false)
    }
  }

  const handleOAuthCallback = async (code: string, state: string, provider: 'github' | 'gitlab') => {
    try {
      // Verify state
      const storedState = localStorage.getItem('oauth_state')
      if (state !== storedState) {
        throw new Error('Invalid OAuth state')
      }
      
      localStorage.removeItem('oauth_state')
      
      const redirectUri = `${window.location.origin}/auth/oauth-callback`
      
      const { data, error } = await supabase.functions.invoke('repository-oauth', {
        body: {
          provider,
          code,
          redirect_uri: redirectUri
        }
      })

      if (error) throw error
      
      toast.success(`Successfully connected ${data.data.repositories_count} repositories from ${provider}!`)
      
      // Refresh repositories list
      await fetchRepositories()
      
      return data.data
    } catch (error: any) {
      console.error('OAuth callback error:', error)
      toast.error(`Failed to connect ${provider} repositories: ${error.message}`)
      throw error
    }
  }

  const disconnectRepository = async (repositoryId: string) => {
    if (!user) return
    
    try {
      const { error } = await supabase
        .from('repositories')
        .update({ is_active: false })
        .eq('id', repositoryId)
        .eq('user_id', user.id)

      if (error) throw error
      
      setRepositories(prev => prev.filter(repo => repo.id !== repositoryId))
      toast.success('Repository disconnected successfully')
    } catch (error: any) {
      console.error('Error disconnecting repository:', error)
      toast.error('Failed to disconnect repository')
    }
  }

  useEffect(() => {
    fetchRepositories()
  }, [user])

  return {
    repositories,
    isLoading,
    isConnecting,
    connectRepository,
    handleOAuthCallback,
    disconnectRepository,
    refreshRepositories: fetchRepositories
  }
}
