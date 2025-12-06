import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://xdqnbjqjcwkzxqgiizho.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhkcW5ianFqY3drenhxZ2lpemhvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU3Nzc3NjAsImV4cCI6MjA3MTM1Mzc2MH0.4fItkgRRqmCyB-40JnDP_Cb0QQQRjBW5JZ7VLWDFiD4'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Database Types
export interface UserProfile {
  id: string
  username?: string
  avatar_url?: string
  github_username?: string
  gitlab_username?: string
  provider_metadata?: any
  created_at: string
  updated_at: string
}

export interface Repository {
  id: string
  user_id: string
  provider: 'github' | 'gitlab'
  repo_name: string
  repo_url: string
  repo_id?: string
  default_branch?: string
  last_analyzed?: string
  is_active: boolean
  created_at: string
}

export interface CodeIssue {
  type: 'Bug' | 'Security' | 'Performance' | 'Style'
  severity: 'high' | 'medium' | 'low'
  line: number
  description: string
  fix: string
}

export interface CodeReview {
  id: string
  user_id: string
  repository_id?: string
  review_type: 'paste' | 'repository'
  original_code: string
  fixed_code?: string
  quality_score: number
  issues: CodeIssue[]
  analysis_summary: string
  language: string
  file_path?: string
  status: string
  created_at: string
}

export interface ReviewHistory {
  id: string
  user_id: string
  review_id: string
  action: string
  action_metadata?: any
  created_at: string
}