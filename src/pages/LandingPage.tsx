import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { 
  Code, 
  Shield, 
  Zap, 
  Bug, 
  GitBranch, 
  Github, 
  GitlabIcon as Gitlab,
  ChevronRight,
  CheckCircle,
  TrendingUp,
  Users,
  Clock,
  Star,
  ArrowRight,
  Lock,
  BarChart3,
  BookOpen,
  Mail,
  ExternalLink,
  Menu,
  X,
  Play
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { toast } from 'react-hot-toast'

const companyLogos = [
  { name: 'Brex', logo: '🏢' },
  { name: 'Substack', logo: '📰' },
  { name: 'Bilt', logo: '🏠' },
  { name: 'Podium', logo: '🎤' },
  { name: 'PostHog', logo: '🦔' },
  { name: 'Raycast', logo: '⚡' },
  { name: 'Browserbase', logo: '🌐' },
  { name: 'Mintlify', logo: '🌿' },
  { name: 'Motion', logo: '⚡' },
  { name: 'Pylon AI', logo: '🤖' }
]

const testimonials = [
  {
    quote: "Despite having a tech stack that has repeatedly proven difficult for AI to grasp, Codora has delivered consistent review insights with a good signal-to-noise ratio that has won over even our most discerning engineers.",
    author: "Jarrod",
    title: "Principal Engineer",
    company: "Brex"
  },
  {
    quote: "We've been impressed by Codora's review quality. It's tightened our feedback loops, improved consistency, and freed up engineers to focus on higher-level design and architecture.",
    author: "Mark",
    title: "Eng. Manager",
    company: "WorkOS"
  },
  {
    quote: "Codora helps the team do their best work. It levels everybody up and helps ensure that we're all proud of our code",
    author: "Anirudh",
    title: "Tech Lead",
    company: "Browserbase"
  },
  {
    quote: "Codora is one of the most impressive AI dev tools I've used. It's right up there with Cursor in terms of changing the game.",
    author: "Martin",
    title: "CTO",
    company: "PurpleFish"
  },
  {
    quote: "I'm thankful for the things Codora catches in my pull requests.",
    author: "Hahnbee",
    title: "CTO",
    company: "Mintlify"
  },
  {
    quote: "Codora has been the first AI code reviewing tool I've used that actually provides useful feedback on PRs. It's catching issues that human reviewers easily miss and giving senior-level suggestions to boot",
    author: "Chase",
    title: "CTO",
    company: "RollCredits"
  },
  {
    quote: "Took me a year, but I finally signed up -- wow, Codora's code reviews are very good. Been using this for a few weeks now, the team is very responsive! Highly recommended!",
    author: "Chris",
    title: "CTO",
    company: "Risotto"
  },
  {
    quote: "Took just 15 min to do the setup and it's been a game-changer. It catches small bugs that could easily slip through in big PRs and speeds up our release cycle.",
    author: "Harish",
    title: "CTO",
    company: "Flaire"
  }
]

const learningExamples = [
  "Use loops over complex list comprehensions for clarity.",
  "Include screenshots for all UI changes.",
  "No hardcoded styles — use design tokens."
]

export default function LandingPage() {
  const { signInWithGitHub, signInWithGitLab } = useAuth()
  const [emailForm, setEmailForm] = useState({ bossName: '', yourName: '' })
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleGitHubSignIn = async () => {
    try {
      await signInWithGitHub()
    } catch (error) {
      // Error handled in context
    }
  }

  const handleGitLabSignIn = async () => {
    try {
      await signInWithGitLab()
    } catch (error) {
      // Error handled in context
    }
  }

  const handleSendEmail = () => {
    if (!emailForm.bossName || !emailForm.yourName) {
      toast.error('Please fill in all fields')
      return
    }
    toast.success('Email template copied to clipboard!')
    // In a real implementation, this would generate and copy an email template
  }

  return (
    <div className="min-h-screen" style={{ 
        fontFamily: '"Geist Mono", monospace', 
        backgroundImage: 'url(/background.avif)',
        backgroundSize: 'contain',
        backgroundRepeat: 'repeat',
        backgroundPosition: 'center',
        imageRendering: 'crisp-edges',
        backgroundColor: '#ffffffe6'
      }}>
      {/* Content */}
      <div className="relative z-10">
        {/* Navigation */}
        <motion.nav 
          className="border-b border-gray-200 bg-white/90 backdrop-blur-sm sticky top-0 z-50"
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              {/* Logo */}
              <div className="flex items-center space-x-3">
                <img src="/codora-logo.png" alt="Codora" className="h-10 w-auto" />
                <span className="text-xl font-bold" style={{ color: '#107A4D', fontFamily: '"Geist Mono", monospace' }}></span>
              </div>
              
              {/* Desktop Navigation */}
              <div className="hidden lg:flex items-center space-x-8">
                <a href="#home" className="text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Home</a>
                <a href="#features" className="text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Features</a>
                <a href="#pricing" className="text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Pricing</a>
              </div>
              
              {/* Desktop Auth Buttons */}
              <div className="hidden lg:flex space-x-4">
                <Button 
                  variant="ghost" 
                  onClick={() => window.location.href = '/signup'}
                  className="text-gray-500 hover:text-[#0f6b42] hover:bg-[#107A4D]/10 font-mono rounded-none transition-all duration-300"
                >
                  Sign In
                </Button>
                <Button 
                  onClick={() => window.location.href = '/signup'}
                  className="font-mono rounded-none hover:bg-[#0f6b42] transition-all duration-300 transform hover:scale-105"
                  style={{ backgroundColor: '#107A4D' }}
                >
                  Start Now
                </Button>
              </div>
              
              {/* Mobile Menu Button */}
              <button 
                className="lg:hidden"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
            
            {/* Mobile Menu */}
            {isMobileMenuOpen && (
              <motion.div 
                className="lg:hidden border-t border-gray-200 py-4 bg-white/95"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="flex flex-col space-y-4">
                  <a href="#pricing" className="text-gray-600 hover:text-[#0f6b42] font-mono hover:scale-105 transform duration-300">Pricing</a>
                  <a href="#careers" className="text-gray-600 hover:text-[#0f6b42] font-mono hover:scale-105 transform duration-300">Careers</a>
                  <a href="#security" className="text-gray-600 hover:text-[#0f6b42] font-mono hover:scale-105 transform duration-300">Security</a>
                  <a href="#demo" className="text-gray-600 hover:text-[#0f6b42] font-mono hover:scale-105 transform duration-300">Book Demo</a>
                  <div className="flex flex-col space-y-2 pt-4 border-t">
                    <Button variant="ghost" onClick={() => window.location.href = '/signup'} className="justify-start font-mono rounded-none">Sign In</Button>
                    <Button onClick={() => window.location.href = '/signup'} className="justify-start font-mono hover:bg-[#0f6b42] transition-all duration-300" style={{ backgroundColor: '#107A4D' }}>Start Now</Button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </motion.nav>

        {/* Hero Section */}
        <section id="home" className="relative overflow-hidden py-20 lg:py-32" style={{
          backgroundImage: 'url(/background.avif)',
          backgroundSize: 'contain',
          backgroundRepeat: 'repeat',
          backgroundPosition: 'center',
          imageRendering: 'crisp-edges'
        }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                className="text-gray-600"
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
              >
                <h1 className="text-4xl lg:text-7xl font-bold mb-8" style={{ color: '#107A4D', fontFamily: '"Geist Mono", monospace' }}>
                  The AI Code<br />Reviewer
                </h1>
                
                <div className="space-y-6 mb-8">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#107A4D' }}></div>
                    <span className="text-lg font-semibold font-mono" style={{ color: '#107A4D' }}>CATCH 3X MORE BUGS</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#107A4D' }}></div>
                    <span className="text-lg font-semibold font-mono" style={{ color: '#107A4D' }}>MERGE PRS 4X FASTER</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#107A4D' }}></div>
                    <span className="text-lg font-semibold font-mono" style={{ color: '#107A4D' }}>100% CODEBASE CONTEXT</span>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button 
                    size="lg"
                    onClick={() => window.location.href = '/signup'}
                    className="text-white text-lg px-8 py-4 h-auto font-mono border-0 rounded-none hover:bg-[#0f6b42] transition-all duration-300 transform hover:scale-105"
                    style={{ backgroundColor: '#107A4D' }}
                  >
                    Start Pro Trial
                  </Button>
                  <Button 
                    size="lg"
                    variant="outline"
                    onClick={() => window.location.href = '/signup'}
                    className="text-[#107A4D] border-[#107A4D] text-lg px-8 py-4 h-auto font-mono rounded-none hover:bg-[#107A4D] hover:text-white transition-all duration-300"
                  >
                    Try For Free
                  </Button>
                </div>
                <p className="text-sm text-gray-500 font-mono mt-4">no credit card required • 14-day free trial</p>
              </motion.div>
              
              <motion.div 
                className="relative"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <div className="relative w-full h-96 rounded-3xl flex items-center justify-center overflow-hidden" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)' }}>
                  <img 
                    src="/hero.png" 
                    alt="Codora AI Code Review" 
                    className="w-full h-full object-contain"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Social Proof Section */}
        <section className="py-16" style={{ backgroundColor: '#ffffffe6' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              className="text-center"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-lg font-semibold mb-6 font-mono" style={{ color: '#107A4D' }}>
                1000+ SOFTWARE TEAMS USE CODORA TO SHIP FASTER
              </h2>
              <Button 
                variant="outline" 
                className="mb-12 font-mono rounded-none"
                style={{ borderColor: '#107A4D', color: '#107A4D' }}
              >
                SEE WHY TEAMS ❤️ CODORA
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
              
              <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
                {companyLogos.map((company, index) => (
                  <div key={company.name} className="flex items-center space-x-2">
                    <span className="text-2xl">{company.logo}</span>
                    <span className="text-lg font-mono text-gray-600">{company.name}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Your second pair of eyes */}
        <section className="py-20" style={{ backgroundColor: '#ffffffe6' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-block text-sm font-medium px-3 py-1 rounded-full mb-4 font-mono" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)', color: '#107A4D' }}>
                SHIP FASTER
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                Your second pair of eyes.
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8 font-mono">
                Codora automatically reviews PRs in GitHub and GitLab with full context of your codebase.
              </p>
              <Button 
                variant="outline" 
                className="font-mono rounded-none"
                style={{ borderColor: '#107A4D', color: '#107A4D' }}
              >
                See a sample PR review
              </Button>
            </motion.div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  tag: "IN-LINE COMMENTS & SUGGESTION",
                  title: "Context-aware comments on your PRs",
                  description: "In-line comments to identify bugs, antipatterns, and merge up to 80% faster."
                },
                {
                  tag: "CUSTOM CONTEXT",
                  title: "Intelligent suggestions that align with your team's coding standards",
                  description: "Click-to-accept suggestions to fix minor issues in your PR."
                },
                {
                  tag: "PR SUMMARIES",
                  title: "Ship with confidence using intelligent PR analysis",
                  description: "Get mermaid diagrams, file-by-file breakdowns, and confidence scores for every PR."
                },
                {
                  tag: "LEARNING",
                  title: "Codora learns as you use it and creates custom context",
                  description: "As you interact with Codora, it will learn your team's coding standards and apply them to your PRs."
                }
              ].map((feature, index) => (
                <motion.div 
                  key={feature.tag}
                  className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <div className="text-xs font-medium px-2 py-1 rounded-full mb-4 inline-block font-mono" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)', color: '#107A4D' }}>
                    {feature.tag}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-600 mb-3 font-mono">{feature.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed font-mono">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Full Codebase Context */}
        <section className="py-20" style={{ backgroundColor: '#ffffffe6' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="inline-block text-sm font-medium px-3 py-1 rounded-full mb-4 font-mono" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)', color: '#107A4D' }}>
                  30+ languages supported
                </div>
                <h2 className="text-3xl sm:text-5xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                  Full Codebase Context
                </h2>
                <p className="text-xl text-gray-600 mb-8 font-mono">
                  Unlike most tools, Codora generates a detailed graph of your codebase and understands how everything fits together.
                </p>
                <Button 
                  variant="outline" 
                  className="font-mono rounded-none"
                  style={{ borderColor: '#107A4D', color: '#107A4D' }}
                >
                  View Case Studies
                </Button>
              </motion.div>
              
              <motion.div 
                className="relative"
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="bg-white border-2 border-gray-200 rounded-2xl p-8 font-mono text-sm relative overflow-hidden shadow-lg">

                  <div className="relative z-10" style={{ color: '#107A4D' }}>
                    <div className="mb-4">supabase → amazon s3 → google cloud</div>
                    <div className="mb-4">stripe api ← user service ← auth system</div>
                    <div className="mb-4">storage engine → cloneStateSnapshot()</div>
                    <div className="mb-4">remote_api_call() → client_side_render()</div>
                    <div className="mb-4">mergeObjectProps() ← resolvePathAlias()</div>
                    <div>session_token_expiry() → logErrorTrace()</div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Learning Section */}
        <section className="py-20" style={{ backgroundColor: '#ffffffe6' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-block text-sm font-medium px-3 py-1 rounded-full mb-4 font-mono" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)', color: '#107A4D' }}>
                LEARNING
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                Introducing Learning.
              </h2>
              <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-8 font-mono">
                As you use Codora, it infers new rules and idiosyncrasies about your team and your codebase from your comments, replies, and 👍/👎 reactions.
              </p>
              <Button 
                variant="outline" 
                className="font-mono rounded-none"
                style={{ borderColor: '#107A4D', color: '#107A4D' }}
              >
                Learn about Learnings
              </Button>
            </motion.div>
            
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {learningExamples.map((example, index) => (
                <motion.div 
                  key={index}
                  className="bg-white rounded-xl p-6 border shadow-sm" style={{ borderColor: 'rgba(16, 122, 77, 0.2)' }}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <div className="text-xs font-medium px-2 py-1 rounded-full mb-3 inline-block font-mono" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)', color: '#107A4D' }}>
                    1 NEW LEARNING
                  </div>
                  <p className="text-gray-600 font-mono font-medium">{example}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Data-Driven Results */}
        <section className="py-20" style={{ backgroundColor: '#ffffffe6' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-block text-sm font-medium px-3 py-1 rounded-full mb-4 font-mono" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)', color: '#107A4D' }}>
                DATA-DRIVEN RESULTS
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                Ship faster with Codora.
              </h2>
              <Button 
                variant="outline" 
                className="font-mono mb-12 rounded-none"
                style={{ borderColor: '#107A4D', color: '#107A4D' }}
              >
                View performance data
              </Button>
            </motion.div>
            
            <div className="max-w-4xl mx-auto">
              <motion.div 
                className="bg-white rounded-2xl p-8 border border-gray-200 shadow-lg"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <h3 className="text-xl font-semibold text-gray-600 mb-8 text-center font-mono">
                  Median Time to Merge Comparison
                </h3>
                
                <div className="flex items-end justify-center space-x-12 mb-6">
                  <div className="text-center">
                    <div className="bg-red-500 w-24 h-48 rounded-t-lg mb-4 flex items-end justify-center pb-4">
                      <span className="text-white font-bold font-mono">20 hrs</span>
                    </div>
                    <p className="text-sm text-gray-600 font-mono">Without Codora</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-24 h-12 rounded-t-lg mb-4 flex items-center justify-center" style={{ backgroundColor: '#107A4D' }}>
                      <span className="text-white font-bold font-mono">1.8 hrs</span>
                    </div>
                    <p className="text-sm text-gray-600 font-mono">With Codora</p>
                  </div>
                </div>
                
                <div className="text-center text-sm text-gray-500 font-mono">
                  Hours to Merge: 25 • 20 • 15 • 10 • 5 • 0
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Security */}
        <section className="py-20" style={{ backgroundColor: '#ffffffe6' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-block text-sm font-medium px-3 py-1 rounded-full mb-4 font-mono" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)', color: '#107A4D' }}>
                SECURITY
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                Security-First Design
              </h2>
              <Button 
                variant="outline" 
                className="font-mono rounded-none"
                style={{ borderColor: '#107A4D', color: '#107A4D' }}
              >
                View our security policy
              </Button>
            </motion.div>
            
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <motion.div 
                className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <Lock className="h-8 w-8 mb-4" style={{ color: '#107A4D' }} />
                <h3 className="text-xl font-semibold text-gray-600 mb-3 font-mono">
                  SELF-HOSTED DEPLOYMENT
                </h3>
                <p className="text-gray-600 font-mono">
                  Deploy in your own air-gapped environment with complete control over your infrastructure.
                </p>
              </motion.div>
              
              <motion.div 
                className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <Shield className="h-8 w-8 mb-4" style={{ color: '#107A4D' }} />
                <h3 className="text-xl font-semibold text-gray-600 mb-3 font-mono">
                  SOC 2 COMPLIANT
                </h3>
                <p className="text-gray-600 font-mono">
                  All data is encrypted at rest and in transit. We use industry-standard encryption and security practices.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20" style={{ backgroundColor: '#ffffffe6' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-block text-sm font-medium px-3 py-1 rounded-full mb-4 font-mono" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)', color: '#107A4D' }}>
                TESTIMONIALS
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                From Developers That Use Codora
              </h2>
              <p className="text-xl text-gray-600 font-mono">
                See what developers are saying about their experience with Codora
              </p>
            </motion.div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {testimonials.map((testimonial, index) => (
                <motion.div 
                  key={index}
                  className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <div className="mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400 inline" />
                    ))}
                  </div>
                  <blockquote className="text-gray-600 text-sm leading-relaxed mb-4 font-mono">
                    "{testimonial.quote}"
                  </blockquote>
                  <div className="border-t pt-4">
                    <p className="font-semibold text-gray-600 font-mono">{testimonial.author}</p>
                    <p className="text-sm text-gray-600 font-mono">{testimonial.title}</p>
                    <p className="text-sm font-medium font-mono" style={{ color: '#107A4D' }}>{testimonial.company}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-20" style={{ backgroundColor: '#ffffffe6' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-block text-sm font-medium px-3 py-1 rounded-full mb-4 font-mono" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)', color: '#107A4D' }}>
                PRICING
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                Simple, Transparent Pricing
              </h2>
              <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-8 font-mono">
                Choose the plan that works best for your team. Start free, scale as you grow.
              </p>
            </motion.div>
            
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {/* Free Plan */}
              <motion.div 
                className="bg-white p-8 border-2 border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-300"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <h3 className="text-2xl font-bold text-gray-600 mb-4 font-mono">Free</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold font-mono" style={{ color: '#107A4D' }}>$0</span>
                  <span className="text-gray-600 font-mono">/month</span>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    Up to 3 repositories
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    10 code reviews/month
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    Basic issue detection
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    GitHub integration
                  </li>
                </ul>
                <Button 
                  onClick={handleGitHubSignIn}
                  variant="outline"
                  className="w-full font-mono rounded-none"
                  style={{ borderColor: '#107A4D', color: '#107A4D' }}
                >
                  Get Started Free
                </Button>
              </motion.div>

              {/* Pro Plan */}
              <motion.div 
                className="bg-white p-8 border-2 shadow-lg hover:shadow-xl transition-shadow duration-300 relative"
                style={{ borderColor: '#107A4D' }}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="px-4 py-2 text-sm font-bold text-white font-mono" style={{ backgroundColor: '#107A4D' }}>
                    MOST POPULAR
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-gray-600 mb-4 font-mono">Pro</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold font-mono" style={{ color: '#107A4D' }}>$30</span>
                  <span className="text-gray-600 font-mono">/developer/month</span>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    Unlimited repositories
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    Unlimited code reviews
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    Advanced AI analysis
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    GitHub + GitLab integration
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    Learning & custom rules
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    Priority support
                  </li>
                </ul>
                <Button 
                  onClick={handleGitHubSignIn}
                  className="w-full font-mono text-white border-0 rounded-none"
                  style={{ backgroundColor: '#107A4D' }}
                >
                  Start Pro Trial
                </Button>
              </motion.div>

              {/* Enterprise Plan */}
              <motion.div 
                className="bg-white p-8 border-2 border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-300"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <h3 className="text-2xl font-bold text-gray-600 mb-4 font-mono">Enterprise</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold font-mono" style={{ color: '#107A4D' }}>Custom</span>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    Everything in Pro
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    Self-hosted deployment
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    Custom integrations
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    Advanced security
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    Dedicated support
                  </li>
                  <li className="flex items-center font-mono">
                    <CheckCircle className="h-5 w-5 mr-3" style={{ color: '#107A4D' }} />
                    SLA guarantee
                  </li>
                </ul>
                <Button 
                  onClick={() => window.open('mailto:sales@codora.com', '_blank')}
                  variant="outline"
                  className="w-full font-mono rounded-none"
                  style={{ borderColor: '#107A4D', color: '#107A4D' }}
                >
                  Contact Sales
                </Button>
              </motion.div>
            </div>

            <motion.div 
              className="text-center mt-12"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <p className="text-gray-600 font-mono mb-4">
                All plans include a 14-day free trial. No credit card required.
              </p>
              <p className="text-sm text-gray-500 font-mono">
                Questions about pricing? <a href="mailto:hello@codora.com" className="hover:underline" style={{ color: '#107A4D' }}>Contact us</a>
              </p>
            </motion.div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-20" style={{ backgroundColor: '#ffffffe6' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-block text-sm font-medium px-3 py-1 rounded-full mb-4 font-mono" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)', color: '#107A4D' }}>
                PRICING
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                Plans for every team
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto font-mono">
                Start with our free plan, upgrade when you need more power
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Free Plan */}
              <motion.div 
                className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-105"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2 font-mono" style={{ color: '#107A4D' }}>Free</h3>
                  <div className="text-4xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                    $0
                    <span className="text-lg text-gray-500 font-normal">/month</span>
                  </div>
                  <p className="text-gray-600 mb-6 font-mono">Perfect for trying out Codora</p>
                </div>
                
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Up to 3 repositories
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    10 code reviews per month
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Basic issue detection
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    GitHub & GitLab integration
                  </li>
                </ul>
                
                <Button 
                  onClick={() => window.location.href = '/signup'}
                  variant="outline"
                  className="w-full font-mono rounded-none hover:bg-[#107A4D] hover:text-white hover:scale-105 transition-all duration-300"
                  style={{ borderColor: '#107A4D', color: '#107A4D' }}
                >
                  Get Started Free
                </Button>
              </motion.div>

              {/* Pro Plan */}
              <motion.div 
                className="bg-white rounded-2xl p-8 border-2 border-[#107A4D] shadow-lg relative hover:shadow-xl transition-all duration-300 hover:scale-105"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="px-4 py-2 rounded-full text-xs font-bold text-white font-mono" style={{ backgroundColor: '#107A4D' }}>
                    MOST POPULAR
                  </div>
                </div>
                
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2 font-mono" style={{ color: '#107A4D' }}>Pro</h3>
                  <div className="text-4xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                    $30
                    <span className="text-lg text-gray-500 font-normal">/month</span>
                  </div>
                  <p className="text-gray-600 mb-6 font-mono">Best for growing teams</p>
                </div>
                
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Unlimited repositories
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Unlimited code reviews
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Advanced AI analysis
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Learning & custom rules
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Priority support
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Custom integrations
                  </li>
                </ul>
                
                <Button 
                  onClick={() => window.location.href = '/signup'}
                  className="w-full text-white font-mono rounded-none hover:bg-[#0f6b42] hover:scale-105 transition-all duration-300 transform"
                  style={{ backgroundColor: '#107A4D' }}
                >
                  Start Pro Trial
                </Button>
              </motion.div>

              {/* Enterprise Plan */}
              <motion.div 
                className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-105"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-2 font-mono" style={{ color: '#107A4D' }}>Enterprise</h3>
                  <div className="text-4xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                    Custom
                    <span className="text-lg text-gray-500 font-normal">/month</span>
                  </div>
                  <p className="text-gray-600 mb-6 font-mono">For large-scale deployments</p>
                </div>
                
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Everything in Pro
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Self-hosted deployment
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Advanced security
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Dedicated support
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    SLA guarantee
                  </li>
                  <li className="flex items-center font-mono text-sm">
                    <CheckCircle className="h-4 w-4 mr-3 flex-shrink-0" style={{ color: '#107A4D' }} />
                    Volume discounts
                  </li>
                </ul>
                
                <Button 
                  onClick={() => window.open('mailto:sales@codora.com', '_blank')}
                  variant="outline"
                  className="w-full font-mono rounded-none hover:bg-[#107A4D] hover:text-white hover:scale-105 transition-all duration-300"
                  style={{ borderColor: '#107A4D', color: '#107A4D' }}
                >
                  Contact Sales
                </Button>
              </motion.div>
            </div>

            <motion.div 
              className="text-center mt-12"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <p className="text-gray-600 font-mono mb-4">
                All plans include a 14-day free trial. No credit card required.
              </p>
              <p className="text-sm text-gray-500 font-mono">
                Questions about pricing? <a href="mailto:hello@codora.com" className="hover:underline transition-colors" style={{ color: '#107A4D' }}>Contact us</a>
              </p>
            </motion.div>
          </div>
        </section>

        {/* Tell your CTO */}
        <section className="py-20" style={{ backgroundColor: '#ffffffe6' }}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              className="bg-white rounded-3xl p-8 lg:p-12 border border-gray-200 shadow-lg text-center"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-block text-sm font-medium px-3 py-1 rounded-full mb-4 font-mono" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)', color: '#107A4D' }}>
                NEED CONVINCING?
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                Tell your CTO about Codora
              </h2>
              <p className="text-xl text-gray-600 mb-8 font-mono">
                Need to convince your company to get Codora? We can help.
              </p>
              
              <div className="grid md:grid-cols-2 gap-4 mb-8 max-w-md mx-auto">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2 text-left font-mono">
                    YOUR BOSS'S NAME:
                  </label>
                  <input 
                    type="text" 
                    value={emailForm.bossName}
                    onChange={(e) => setEmailForm(prev => ({ ...prev, bossName: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 font-mono focus:outline-none" 
                    style={{ borderColor: '#107A4D' }}
                    placeholder="Enter name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2 text-left font-mono">
                    YOUR NAME:
                  </label>
                  <input 
                    type="text" 
                    value={emailForm.yourName}
                    onChange={(e) => setEmailForm(prev => ({ ...prev, yourName: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 font-mono focus:outline-none" 
                    style={{ borderColor: '#107A4D' }}
                    placeholder="Enter name"
                  />
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={handleSendEmail}
                  className="text-white px-6 font-mono border-0 rounded-none"
                  style={{ backgroundColor: '#107A4D' }}
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Send Email
                </Button>
                <Button 
                  onClick={handleGitHubSignIn}
                  variant="outline"
                  className="px-6 font-mono rounded-none"
                  style={{ borderColor: '#107A4D', color: '#107A4D' }}
                >
                  Try For Free
                </Button>
              </div>
              
              <p className="text-sm text-gray-500 mt-4 font-mono">
                14 days free • No credit card required
              </p>
            </motion.div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20" style={{ backgroundColor: '#ffffffe6' }}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-block text-sm font-medium px-3 py-1 rounded-full mb-4 font-mono" style={{ backgroundColor: 'rgba(16, 122, 77, 0.1)', color: '#107A4D' }}>
                FAQ
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6 font-mono" style={{ color: '#107A4D' }}>
                Frequently Asked Questions
              </h2>
              <p className="text-gray-600 font-mono">
                Your question not answered here? 
                <a href="mailto:hello@codora.com" className="hover:underline" style={{ color: '#107A4D' }}>Email Us</a>
              </p>
            </motion.div>
            
            <div className="space-y-6">
              {[
                {
                  question: "How does Codora pricing work?",
                  answer: "Code reviews are $30 per developer per month. Chat is a fixed monthly subscription. API pricing is per request. See our pricing page for more details."
                },
                {
                  question: "Can Codora be self-hosted?",
                  answer: "Yes, you can self-host Codora in your AWS environment and even use your own LLM providers for added flexibility."
                },
                {
                  question: "Are there free trials or discounts available for Codora?",
                  answer: "Codora offers free usage for qualified open source projects and significant discounts for pre-Series A startups. Contact hello@codora.com to check your eligibility."
                },
                {
                  question: "What programming languages does Codora support?",
                  answer: "Codora fully supports Python, JavaScript, TypeScript, Go, Elixir, Java, C, C++, C#, Swift, PHP, and Rust. Most other languages are supported with slightly lower response quality."
                },
                {
                  question: "Is Codora compatible with GitLab and BitBucket?",
                  answer: "Yes, Codora integrates seamlessly with GitLab and BitBucket in addition to GitHub."
                },
                {
                  question: "Can I use Codora's API for my own product?",
                  answer: "Yes, we offer discounted bulk pricing for API use. Please contact us at support@codora.com for more information."
                }
              ].map((faq, index) => (
                <motion.div 
                  key={index}
                  className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <h3 className="text-lg font-semibold text-gray-600 mb-3 font-mono">
                    {faq.question}
                  </h3>
                  <p className="text-gray-600 leading-relaxed font-mono">
                    {faq.answer}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-gray-200 py-12" style={{ backgroundColor: '#ffffffe6' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <h3 className="font-semibold text-gray-600 mb-4 font-mono">Product</h3>
                <div className="space-y-2">
                <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Pricing</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Bug Wiki</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Docs</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">API</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Security</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Status</a>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-600 mb-4 font-mono">Company</h3>
                <div className="space-y-2">
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">About Us</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Blog</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Careers</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Contact us</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Terms of Service</a>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-600 mb-4 font-mono">Helpful Links</h3>
                <div className="space-y-2">
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">AI Code Review</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Benchmarks</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Code Review Checklist</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Ship Faster Survey</a>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-600 mb-4 font-mono">SOCIALS</h3>
                <div className="space-y-2">
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">GitHub</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">X</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">LinkedIn</a>
                  <a href="#" className="block text-gray-600 hover:text-[#0f6b42] transition-colors font-mono hover:scale-105 transform duration-300">Discord</a>
                </div>
              </div>
            </div>
            
            <div className="border-t border-gray-200 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
              <div className="flex items-center space-x-3 mb-4 md:mb-0">
                <img src="/codora-logo.png" alt="Codora" className="h-8 w-auto" />
                <span className="text-lg font-bold font-mono" style={{ color: '#107A4D' }}>Codora</span>
              </div>
              <div className="text-gray-500 text-sm font-mono">
                © 2025 Codora, Inc.
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}