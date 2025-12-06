import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { toast } from 'react-hot-toast'

interface AuthContextType {
  user: User | null
  loading: boolean
  signInWithGitHub: () => Promise<void>
  signInWithGitLab: () => Promise<void>
  signInWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string, name: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    async function getInitialSession() {
      setLoading(true)
      try {
        // Check for demo mode first
        const demoMode = localStorage.getItem('demoMode')
        if (demoMode === 'true') {
          const demoUser = localStorage.getItem('demoUser')
          if (demoUser) {
            console.log('Demo mode detected, setting demo user')
            setUser(JSON.parse(demoUser) as User)
            setLoading(false)
            return
          }
        }
        
        // Get actual authenticated user
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)
      } catch (error) {
        console.error('Error getting user:', error)
      } finally {
        setLoading(false)
      }
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        // Clear demo mode when real auth happens
        if (session?.user) {
          localStorage.removeItem('demoMode')
          localStorage.removeItem('demoUser')
        }
        setUser(session?.user || null)
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signInWithGitHub = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          scopes: 'repo read:user user:email'
        }
      })
      if (error) {
        toast.error(error.message)
        throw error
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign in with GitHub')
      throw error
    }
  }

  const signInWithGitLab = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'gitlab',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          scopes: 'read_user read_repository api'
        }
      })
      if (error) {
        toast.error(error.message)
        throw error
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign in with GitLab')
      throw error
    }
  }

  const signInWithEmail = async (email: string, password: string) => {
    try {
      console.log('Attempting to sign in with email:', email)
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (error) {
        console.error('Sign in error:', error)
        toast.error(error.message || 'Failed to sign in')
        throw error
      }
      
      if (data.user) {
        console.log('Sign in successful:', data.user)
        toast.success('Welcome back!')
      } else {
        console.error('No user returned from sign in')
        toast.error('Sign in failed - no user data returned')
        throw new Error('No user data returned')
      }
    } catch (error: any) {
      console.error('Sign in catch block:', error)
      toast.error(error.message || 'Failed to sign in')
      throw error
    }
  }

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name
          }
        }
      })
      if (error) {
        toast.error(error.message)
        throw error
      }
      toast.success('Account created! Please check your email to verify your account.')
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign up')
      throw error
    }
  }

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        toast.error(error.message)
        throw error
      }
      toast.success('Signed out successfully')
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign out')
      throw error
    }
  }

  const value = {
    user,
    loading,
    signInWithGitHub,
    signInWithGitLab,
    signInWithEmail,
    signUpWithEmail,
    signOut
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}