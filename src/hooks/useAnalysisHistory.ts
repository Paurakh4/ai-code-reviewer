import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

export interface AnalysisHistoryItem {
  id: string
  file_name: string
  file_type: string
  analysis_result: {
    bugCount: number
    feedback: string
    severity: 'Critical' | 'High' | 'Medium' | 'Low'
    issues: Array<{
      type: 'Security' | 'Performance' | 'Logic' | 'Style'
      line: number
      description: string
      severity: 'Critical' | 'High' | 'Medium' | 'Low'
    }>
    summary: string
  }
  bug_count: number
  severity: string
  created_at: string
  fix_applied?: boolean
}

export const useAnalysisHistory = () => {
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  const fetchHistory = async () => {
    if (!user) {
      setHistory([])
      return
    }

    setIsLoading(true)
    setError(null)
    
    try {
      const { data, error } = await supabase
        .from('code_analyses')
        .select(`
          id,
          file_name,
          file_type,
          analysis_result,
          bug_count,
          severity,
          created_at,
          code_fixes!inner(
            id
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) {
        throw new Error(error.message)
      }

      const processedHistory = (data || []).map(item => ({
        ...item,
        fix_applied: item.code_fixes && item.code_fixes.length > 0
      }))

      setHistory(processedHistory)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch analysis history')
    } finally {
      setIsLoading(false)
    }
  }

  const deleteAnalysis = async (analysisId: string) => {
    if (!user) return
    
    try {
      const { error } = await supabase
        .from('code_analyses')
        .delete()
        .eq('id', analysisId)
        .eq('user_id', user.id)

      if (error) {
        throw new Error(error.message)
      }
      
      setHistory(prev => prev.filter(item => item.id !== analysisId))
    } catch (err: any) {
      setError(err.message || 'Failed to delete analysis')
      throw err
    }
  }

  const searchHistory = (query: string) => {
    if (!query.trim()) {
      return history
    }
    
    return history.filter(item => 
      item.file_name.toLowerCase().includes(query.toLowerCase()) ||
      item.file_type.toLowerCase().includes(query.toLowerCase()) ||
      item.severity.toLowerCase().includes(query.toLowerCase())
    )
  }

  const filterBySeverity = (severity?: string) => {
    if (!severity || severity === 'All') {
      return history
    }
    
    return history.filter(item => 
      item.severity.toLowerCase() === severity.toLowerCase()
    )
  }

  useEffect(() => {
    fetchHistory()
  }, [user])

  return {
    history,
    isLoading,
    error,
    fetchHistory,
    deleteAnalysis,
    searchHistory,
    filterBySeverity,
    refreshHistory: fetchHistory
  }
}