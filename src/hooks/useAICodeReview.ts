import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useAnalytics } from '@/hooks/useAnalytics'

export interface CodeAnalysisResult {
  bugCount: number
  feedback: string
  severity: 'Critical' | 'High' | 'Medium' | 'Low'
  issues: {
    type: 'Security' | 'Performance' | 'Logic' | 'Style'
    line: number
    description: string
    severity: 'Critical' | 'High' | 'Medium' | 'Low'
  }[]
  summary: string
}

export interface CodeFixResult {
  fixedCode: string
  improvements: {
    type: 'Security' | 'Performance' | 'Logic' | 'Style'
    description: string
    linesBefore: number[]
    linesAfter: number[]
  }[]
  fixesApplied: number
  summary: string
  newBugCount: number
}

export const useAICodeReview = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isFixing, setIsFixing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<CodeAnalysisResult | null>(null)
  const [fixResult, setFixResult] = useState<CodeFixResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()
  const { refreshAnalytics } = useAnalytics()

  const analyzeCode = async (fileContent: string, fileName: string, fileType: string) => {
    setIsAnalyzing(true)
    setError(null)
    setAnalysisResult(null)
    
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      const { data, error } = await supabase.functions.invoke('ai-code-analysis', {
        body: {
          fileContent,
          fileName,
          fileType
        },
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

      // Handle the response structure from ai-code-analysis function
      const analysisData = data.success ? data.data : data
      
      // Ensure proper data structure
      const processedResult: CodeAnalysisResult = {
        bugCount: analysisData.bugCount || 0,
        feedback: analysisData.feedback || 'Analysis completed',
        severity: analysisData.severity || 'Medium',
        issues: Array.isArray(analysisData.issues) ? analysisData.issues : [],
        summary: analysisData.summary || 'Code analysis completed successfully'
      }
      
      setAnalysisResult(processedResult)
      
      // Refresh analytics after successful analysis
      refreshAnalytics()
      
      return processedResult
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to analyze code'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const fixCode = async (originalCode: string, analysisData: CodeAnalysisResult, fileName: string, fileType: string) => {
    setIsFixing(true)
    setError(null)
    setFixResult(null)
    
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      const { data, error } = await supabase.functions.invoke('ai-code-autofix', {
        body: {
          originalCode,
          analysisData,
          fileName,
          fileType
        },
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

      // Handle the response structure from ai-code-autofix function
      const fixData = data.success ? data.data : data
      
      // Ensure proper data structure
      const processedResult: CodeFixResult = {
        fixedCode: fixData.fixedCode || originalCode,
        improvements: Array.isArray(fixData.improvements) ? fixData.improvements : [],
        fixesApplied: fixData.fixesApplied || 0,
        summary: fixData.summary || 'Code fixes applied successfully',
        newBugCount: fixData.newBugCount || 0
      }
      
      setFixResult(processedResult)
      
      // Refresh analytics after successful fix
      refreshAnalytics()
      
      return processedResult
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fix code'
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setIsFixing(false)
    }
  }

  const reset = () => {
    setAnalysisResult(null)
    setFixResult(null)
    setError(null)
  }

  return {
    analyzeCode,
    fixCode,
    reset,
    isAnalyzing,
    isFixing,
    analysisResult,
    fixResult,
    error
  }
}