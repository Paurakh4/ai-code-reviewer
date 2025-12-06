import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'react-hot-toast'

interface Plan {
  id: string
  price_id: string
  plan_type: string
  price: number
  monthly_limit: number
  created_at: string
}

interface Subscription {
  id: string
  user_id: string
  stripe_subscription_id: string
  stripe_customer_id: string
  price_id: string
  status: string
  created_at: string
  updated_at: string
  plan?: Plan
}

interface PlanFeatures {
  repositories: number
  reviews_per_month: number
  advanced_features: boolean
  priority_support: boolean
}

const PLAN_FEATURES: Record<string, PlanFeatures> = {
  free: {
    repositories: 3,
    reviews_per_month: 10,
    advanced_features: false,
    priority_support: false
  },
  pro: {
    repositories: -1, // unlimited
    reviews_per_month: -1, // unlimited
    advanced_features: true,
    priority_support: true
  },
  enterprise: {
    repositories: -1, // unlimited
    reviews_per_month: -1, // unlimited
    advanced_features: true,
    priority_support: true
  }
}

export function useSubscription() {
  const { user } = useAuth()
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [plans, setPlans] = useState<Plan[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isUpgrading, setIsUpgrading] = useState(false)
  const [usage, setUsage] = useState({ repositories: 0, reviews_this_month: 0 })

  const fetchPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('final_prod_plans')
        .select('*')
        .order('price', { ascending: true })

      if (error) throw error
      setPlans(data || [])
    } catch (error: any) {
      console.error('Error fetching plans:', error)
    }
  }

  const fetchSubscription = async () => {
    if (!user) return
    
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('final_prod_subscriptions')
        .select(`
          *,
          final_prod_plans!price_id(
            id,
            price_id,
            plan_type,
            price,
            monthly_limit
          )
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .maybeSingle()

      if (error) throw error
      
      setSubscription(data)
    } catch (error: any) {
      console.error('Error fetching subscription:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchUsage = async () => {
    if (!user) return
    
    try {
      // Get repository count
      const { data: repoData, error: repoError } = await supabase
        .from('repositories')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_active', true)

      if (repoError && repoError.code !== 'PGRST116') {
        throw repoError
      }

      // Get reviews this month
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)

      const { data: reviewData, error: reviewError } = await supabase
        .from('code_reviews')
        .select('id')
        .eq('user_id', user.id)
        .gte('created_at', startOfMonth.toISOString())

      if (reviewError && reviewError.code !== 'PGRST116') {
        throw reviewError
      }

      setUsage({
        repositories: repoData?.length || 0,
        reviews_this_month: reviewData?.length || 0
      })
    } catch (error: any) {
      console.error('Error fetching usage:', error)
    }
  }

  const upgradeToplan = async (planType: 'pro' | 'enterprise') => {
    if (!user) {
      toast.error('Please sign in to upgrade')
      return false
    }

    setIsUpgrading(true)
    try {
      toast.loading('Creating payment session...', { id: 'upgrade' })

      const { data, error } = await supabase.functions.invoke('create-subscription', {
        body: {
          planType,
          customerEmail: user.email
        }
      })

      toast.dismiss('upgrade')

      if (error) throw error
      
      const result = data.data
      
      if (result.checkoutUrl) {
        toast.success('Redirecting to payment...', { duration: 2000 })
        // Redirect to Stripe checkout
        window.location.href = result.checkoutUrl
        return true
      } else if (result.plan === 'enterprise') {
        toast.success('Enterprise inquiry submitted! Our team will contact you within 24 hours.')
        return true
      }
    } catch (error: any) {
      console.error('Error upgrading plan:', error)
      toast.error(error.message || 'Failed to process upgrade')
    } finally {
      setIsUpgrading(false)
    }
    return false
  }

  const getCurrentPlan = (): string => {
    if (!subscription || !subscription.plan) {
      return 'free'
    }
    return subscription.plan.plan_type
  }

  const getPlanFeatures = (planType?: string): PlanFeatures => {
    const plan = planType || getCurrentPlan()
    return PLAN_FEATURES[plan] || PLAN_FEATURES.free
  }

  const canAccessFeature = (featureUsage: number, planLimit: number): boolean => {
    if (planLimit === -1) return true // unlimited
    return featureUsage < planLimit
  }

  const isWithinLimits = () => {
    const features = getPlanFeatures()
    return {
      repositories: canAccessFeature(usage.repositories, features.repositories),
      reviews: canAccessFeature(usage.reviews_this_month, features.reviews_per_month)
    }
  }

  useEffect(() => {
    if (user) {
      fetchPlans()
      fetchSubscription()
      fetchUsage()
    } else {
      setSubscription(null)
      setUsage({ repositories: 0, reviews_this_month: 0 })
    }
  }, [user])

  return {
    subscription,
    plans,
    usage,
    isLoading,
    isUpgrading,
    getCurrentPlan,
    getPlanFeatures,
    isWithinLimits,
    upgradeToplan,
    refetch: () => {
      fetchSubscription()
      fetchUsage()
    }
  }
}