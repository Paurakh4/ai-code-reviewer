import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { useSubscription } from '@/hooks/useSubscription'
import { 
  Home,
  Bot,
  Upload,
  Settings,
  BarChart3,
  CreditCard,
  TrendingUp,
  ChevronDown,
  LogOut,
  History
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CodeReview } from '@/lib/supabase'

interface SidebarProps {
  user: any
  reviews: CodeReview[]
  selectedReview: CodeReview | null
  activeSection: string
  onSelectReview: (review: CodeReview) => void
  onSectionChange: (section: string) => void
  isLoading: boolean
  isMobile?: boolean
  isTablet?: boolean
}

interface NavigationItem {
  id: string
  name: string
  icon: any
  section?: string
}

const navigationItems: NavigationItem[] = [
  { id: 'home', name: 'Home', icon: Home },
]

const featureItems: NavigationItem[] = [
  { id: 'code-upload', name: 'Code Upload', icon: Upload },
  { id: 'analytics', name: 'Analytics', icon: BarChart3 },
  { id: 'history', name: 'History', icon: History },
  { id: 'ai-review', name: 'AI Code Review', icon: Bot },
  { id: 'settings', name: 'Settings', icon: Settings },
]

const billingItems: NavigationItem[] = [
  { id: 'billing', name: 'Billing', icon: CreditCard },
  { id: 'usage', name: 'Usage', icon: TrendingUp },
]

export default function Sidebar({ 
  user, 
  reviews, 
  selectedReview, 
  activeSection,
  onSelectReview, 
  onSectionChange,
  isLoading,
  isMobile = false,
  isTablet = false
}: SidebarProps) {
  const { signOut } = useAuth()
  const { getCurrentPlan } = useSubscription()

  const renderNavItem = (item: NavigationItem, isActive: boolean = false) => {
    const Icon = item.icon
    const touchTargetHeight = isMobile ? 'h-12' : isTablet ? 'h-10' : 'h-8'
    
    return (
      <motion.button
        key={item.id}
        onClick={() => onSectionChange(item.id)}
        className={`w-full flex items-center space-x-3 px-4 py-3 text-left text-sm transition-all duration-200 rounded-lg touch-manipulation ${
          isActive 
            ? 'bg-[#107A4D]/10 text-[#107A4D] font-medium shadow-sm border border-[#107A4D]/20'
            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 active:bg-gray-100'
        } ${touchTargetHeight}`}
        whileHover={{ scale: isActive ? 1 : 1.02, x: isActive ? 0 : 2 }}
        whileTap={{ scale: 0.98 }}
        style={{ minHeight: isMobile ? '48px' : '40px' }}
      >
        <Icon className={`flex-shrink-0 ${
          isMobile ? 'h-5 w-5' : 'h-4 w-4'
        } ${
          isActive ? 'text-[#107A4D]' : 'text-gray-400'
        }`} />
        <span className={`truncate ${
          isMobile ? 'text-base' : 'text-sm'
        } font-medium`}>{item.name}</span>
      </motion.button>
    )
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header with Company Branding - Enhanced for mobile */}
      <div className={`border-b border-gray-100 ${
        isMobile ? 'p-6' : 'p-4'
      }`}>
        <motion.div 
          className={`flex items-center justify-between rounded-xl hover:bg-gray-50 cursor-pointer group transition-all duration-200 ${
            isMobile ? 'p-3' : 'p-2'
          }`}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          <div className="flex items-center space-x-3">
            <div className={`rounded-lg flex items-center justify-center ${
              isMobile ? 'w-10 h-10' : 'w-8 h-8'
            }`} style={{ backgroundColor: '#107A4D' }}>
              <Bot className={`text-white ${
                isMobile ? 'h-5 w-5' : 'h-4 w-4'
              }`} />
            </div>
            <span className={`font-bold text-gray-900 font-mono ${
              isMobile ? 'text-lg' : 'text-base'
            }`}>Codora</span>
          </div>
          <ChevronDown className={`text-gray-400 group-hover:text-gray-600 transition-colors ${
            isMobile ? 'h-5 w-5' : 'h-4 w-4'
          }`} />
        </motion.div>
      </div>

      {/* Main Navigation - Enhanced mobile spacing */}
      <div className={`flex-1 overflow-y-auto ${
        isMobile ? 'px-6 py-6 space-y-8' : 'px-4 py-4 space-y-6'
      }`}>
        {/* Primary Navigation */}
        <div className="space-y-2">
          {navigationItems.map((item) => 
            renderNavItem(item, activeSection === item.id)
          )}
        </div>

        {/* Features Section */}
        <div className="space-y-3">
          <h3 className={`px-3 font-semibold text-gray-500 uppercase tracking-wider ${
            isMobile ? 'text-sm' : 'text-xs'
          }`}>
            FEATURES
          </h3>
          <div className="space-y-2">
            {featureItems.map((item) => 
              renderNavItem(item, activeSection === item.id)
            )}
          </div>
        </div>

        {/* Billing & Usage Section */}
        <div className="space-y-3">
          <h3 className={`px-3 font-semibold text-gray-500 uppercase tracking-wider ${
            isMobile ? 'text-sm' : 'text-xs'
          }`}>
            BILLING & USAGE
          </h3>
          <div className="space-y-2">
            {billingItems.map((item) => 
              renderNavItem(item, activeSection === item.id)
            )}
          </div>
        </div>
      </div>

      {/* User Section - Enhanced mobile layout */}
      <div className={`border-t border-gray-100 ${
        isMobile ? 'p-6' : 'p-4'
      }`}>
        <div className="mb-4">
          <motion.div 
            className={`flex items-center space-x-3 rounded-xl hover:bg-gray-50 transition-all duration-200 ${
              isMobile ? 'p-3' : 'p-2'
            }`}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <div className={`rounded-full bg-[#107A4D]/10 flex items-center justify-center ${
              isMobile ? 'w-10 h-10' : 'w-8 h-8'
            }`}>
              {user?.user_metadata?.avatar_url ? (
                <img 
                  src={user.user_metadata.avatar_url} 
                  alt="Avatar" 
                  className={`rounded-full ${
                    isMobile ? 'w-10 h-10' : 'w-8 h-8'
                  }`}
                />
              ) : (
                <span className={`text-[#107A4D] font-bold ${
                  isMobile ? 'text-base' : 'text-sm'
                }`}>
                  {(user?.user_metadata?.full_name || user?.email || 'User').charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`font-medium text-gray-900 truncate ${
                isMobile ? 'text-base' : 'text-sm'
              }`}>
                {user?.user_metadata?.full_name || user?.email || 'User'}
              </p>
              <p className={`text-gray-500 truncate capitalize ${
                isMobile ? 'text-sm' : 'text-xs'
              }`}>
                {getCurrentPlan()} Plan
              </p>
            </div>
          </motion.div>
        </div>
        
        <Button 
          variant="ghost" 
          className={`w-full justify-start text-gray-600 hover:text-gray-900 hover:bg-gray-50 active:bg-gray-100 rounded-xl transition-all duration-200 ${
            isMobile ? 'p-3 h-12 text-base' : 'p-2 h-auto text-sm'
          }`}
          onClick={signOut}
        >
          <LogOut className={`mr-3 ${
            isMobile ? 'h-5 w-5' : 'h-4 w-4'
          }`} />
          <span>Sign Out</span>
        </Button>
      </div>
    </div>
  )
}