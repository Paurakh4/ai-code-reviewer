import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

export interface UserAnalytics {
  total_files_analyzed: number
  total_bugs_found: number
  total_fixes_applied: number
  success_rate: number
  last_activity: string
}

export const useAnalytics = () => {
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  const fetchAnalytics = async () => {
    if (!user) {
      return
    }

    setIsLoading(true)
    setError(null)
    
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      const { data, error } = await supabase.functions.invoke('get-user-analytics', {
        headers: {
          'Authorization': `Bearer ${session?.access_token}`
        }
      })

      if (error) {
        throw new Error(error.message)
      }

      if (data.error) {
        throw new Error(data.error.message)
      }

      setAnalytics(data.data)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch analytics')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchAnalytics()
    }
  }, [user])

  const refreshAnalytics = () => {
    fetchAnalytics()
  }

  return {
    analytics,
    isLoading,
    error,
    refreshAnalytics
  }
}