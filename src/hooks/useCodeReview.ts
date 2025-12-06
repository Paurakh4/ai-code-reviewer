import { useState, useEffect } from 'react'
import { supabase, CodeReview } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'react-hot-toast'

export function useCodeReview() {
  const { user } = useAuth()
  const [reviews, setReviews] = useState<CodeReview[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const fetchReviews = async () => {
    if (!user) return
    
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('code_reviews')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) throw error
      
      const reviewsWithParsedIssues = data?.map(review => ({
        ...review,
        issues: typeof review.issues === 'string' 
          ? JSON.parse(review.issues) 
          : review.issues
      })) || []
      
      setReviews(reviewsWithParsedIssues)
    } catch (error: any) {
      console.error('Error fetching reviews:', error)
      toast.error('Failed to load reviews')
    } finally {
      setIsLoading(false)
    }
  }

  const analyzeCode = async ({
    code,
    language = 'javascript',
    filePath = '',
    repositoryId
  }: {
    code: string
    language?: string
    filePath?: string
    repositoryId?: string
  }): Promise<CodeReview | null> => {
    if (!user || !code.trim()) {
      toast.error('Code content is required')
      return null
    }

    setIsAnalyzing(true)
    try {
      const { data, error } = await supabase.functions.invoke('ai-code-review', {
        body: {
          code,
          language,
          file_path: filePath,
          repository_id: repositoryId,
          review_type: repositoryId ? 'repository' : 'paste'
        }
      })

      if (error) throw error

      const reviewData = data.data
      const newReview: CodeReview = {
        id: reviewData.review_id,
        user_id: reviewData.user_id,
        repository_id: reviewData.repository_id || null,
        review_type: reviewData.review_type,
        original_code: reviewData.original_code,
        fixed_code: reviewData.fixed_code,
        quality_score: reviewData.quality_score,
        issues: reviewData.issues,
        analysis_summary: reviewData.analysis_summary,
        language: reviewData.language,
        file_path: reviewData.file_path,
        status: reviewData.status,
        created_at: reviewData.created_at
      }

      // Add to local state
      setReviews(prev => [newReview, ...prev])
      
      toast.success(`Code analyzed! Quality score: ${reviewData.quality_score}/100`)
      return newReview
    } catch (error: any) {
      console.error('Error analyzing code:', error)
      toast.error(error.message || 'Failed to analyze code')
      return null
    } finally {
      setIsAnalyzing(false)
    }
  }

  const deleteReview = async (reviewId: string) => {
    if (!user) return
    
    try {
      const { error } = await supabase
        .from('code_reviews')
        .delete()
        .eq('id', reviewId)
        .eq('user_id', user.id)

      if (error) throw error
      
      setReviews(prev => prev.filter(review => review.id !== reviewId))
      toast.success('Review deleted successfully')
    } catch (error: any) {
      console.error('Error deleting review:', error)
      toast.error('Failed to delete review')
    }
  }

  useEffect(() => {
    fetchReviews()
  }, [user])

  return {
    reviews,
    isLoading,
    isAnalyzing,
    analyzeCode,
    deleteReview,
    refreshReviews: fetchReviews
  }
}