import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import Sidebar from '@/components/dashboard/Sidebar'
import MainContent from '@/components/dashboard/MainContent'
import { useCodeReview } from '@/hooks/useCodeReview'
import { CodeReview } from '@/lib/supabase'
import { useIsMobile, useScreenSize } from '@/hooks/use-mobile'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function Dashboard() {
  const { user } = useAuth()
  const { isMobile, isTablet } = useScreenSize()
  const [selectedReview, setSelectedReview] = useState<CodeReview | null>(null)
  const [activeSection, setActiveSection] = useState('code-upload')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { reviews, isLoading: reviewsLoading } = useCodeReview()

  const handleReviewComplete = (review: CodeReview) => {
    setSelectedReview(review)
  }

  const handleSelectReview = (review: CodeReview) => {
    setSelectedReview(review)
  }

  const handleBackToInput = () => {
    setSelectedReview(null)
  }

  const handleSectionChange = (section: string) => {
    setActiveSection(section)
    if (isMobile) {
      setIsMobileMenuOpen(false)
    }
  }

  // Close mobile menu when clicking outside or pressing escape
  const handleOverlayClick = () => {
    setIsMobileMenuOpen(false)
  }

  // Handle escape key to close mobile menu
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false)
      }
    }

    if (isMobileMenuOpen) {
      document.addEventListener('keydown', handleEscape)
      // Prevent body scroll when menu is open
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'auto'
    }
  }, [isMobileMenuOpen])

  const sidebarWidth = isMobile ? 280 : isTablet ? 256 : 264

  return (
    <div className="min-h-screen bg-gray-50 flex relative overflow-hidden">
      {/* Mobile Menu Button - Enhanced with better positioning and touch targets */}
      {(isMobile || isTablet) && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed top-4 left-4 z-50"
        >
          <Button
            variant="outline"
            size="lg"
            className={`
              bg-white shadow-lg border-2 hover:shadow-xl transition-all duration-200
              ${isMobileMenuOpen ? 'border-[#107A4D] bg-[#107A4D]/5' : 'border-gray-300'}
              w-12 h-12 p-0 rounded-xl
            `}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <AnimatePresence mode="wait">
              {isMobileMenuOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <X className="h-5 w-5 text-[#107A4D]" />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Menu className="h-5 w-5 text-gray-700" />
                </motion.div>
              )}
            </AnimatePresence>
          </Button>
        </motion.div>
      )}

      {/* Sidebar - Enhanced mobile responsiveness */}
      <AnimatePresence>
        {(!isMobile && !isTablet) || isMobileMenuOpen ? (
          <motion.div
            initial={isMobile || isTablet ? { x: -sidebarWidth, opacity: 0 } : { x: 0, opacity: 1 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -sidebarWidth, opacity: 0 }}
            transition={{ 
              type: 'spring', 
              stiffness: 300, 
              damping: 30,
              mass: 0.8
            }}
            className={`${
              isMobile || isTablet
                ? `fixed inset-y-0 left-0 z-40 shadow-2xl`
                : 'flex-shrink-0 shadow-sm'
            } bg-white border-r border-gray-200`}
            style={{ width: sidebarWidth }}
          >
            <Sidebar 
              user={user}
              reviews={reviews}
              selectedReview={selectedReview}
              activeSection={activeSection}
              onSelectReview={handleSelectReview}
              onSectionChange={handleSectionChange}
              isLoading={reviewsLoading}
              isMobile={isMobile}
              isTablet={isTablet}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Mobile Overlay - Enhanced with better animations */}
      <AnimatePresence>
        {(isMobile || isTablet) && isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30"
            onClick={handleOverlayClick}
          />
        )}
      </AnimatePresence>

      {/* Main Content - Enhanced responsive behavior */}
      <motion.div 
        className={`flex-1 overflow-hidden bg-gray-50 ${
          isMobile || isTablet ? 'ml-0' : 'ml-0'
        }`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <MainContent 
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          isMobile={isMobile}
          isTablet={isTablet}
        />
      </motion.div>
    </div>
  )
}