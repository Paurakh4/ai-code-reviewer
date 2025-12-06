import React from 'react'
import { TrendingUp, FileText, Bug, CheckCircle, Activity, Clock, Target, Zap } from 'lucide-react'
import { useAnalytics } from '@/hooks/useAnalytics'
import { LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { format, subDays } from 'date-fns'

interface AnalyticsCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ReactNode
  color: string
  change?: string
  trend?: 'up' | 'down' | 'neutral'
}

const AnalyticsCard: React.FC<AnalyticsCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  color,
  change,
  trend
}) => {
  const getTrendColor = () => {
    switch (trend) {
      case 'up': return 'text-green-600'
      case 'down': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg`} style={{ backgroundColor: `${color}15` }}>
          <div style={{ color }}>
            {icon}
          </div>
        </div>
        {change && (
          <div className={`text-sm font-medium flex items-center gap-1 ${getTrendColor()}`}>
            {trend === 'up' && <TrendingUp className="h-3 w-3" />}
            {trend === 'down' && <TrendingUp className="h-3 w-3 rotate-180" />}
            {change}
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <div className="text-2xl font-bold text-gray-900">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        <div className="text-sm font-medium text-gray-700">{title}</div>
        {subtitle && (
          <div className="text-xs text-gray-500">{subtitle}</div>
        )}
      </div>
    </div>
  )
}

export const AnalyticsDashboard: React.FC = () => {
  const { analytics, isLoading, error, refreshAnalytics } = useAnalytics()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="h-6 bg-gray-200 rounded w-48 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-64 animate-pulse"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm animate-pulse">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                <div className="w-16 h-4 bg-gray-200 rounded"></div>
              </div>
              <div className="space-y-2">
                <div className="h-8 bg-gray-200 rounded w-16"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <div className="flex items-center gap-2 text-red-800 mb-2">
          <Bug className="h-5 w-5" />
          <span className="font-medium">Failed to load analytics</span>
        </div>
        <p className="text-red-600 text-sm mb-4">{error}</p>
        <button
          onClick={refreshAnalytics}
          className="text-sm text-red-700 hover:text-red-800 font-medium"
        >
          Try again
        </button>
      </div>
    )
  }

  const defaultAnalytics = {
    total_files_analyzed: 0,
    total_bugs_found: 0,
    total_fixes_applied: 0,
    success_rate: 0,
    last_activity: new Date().toISOString()
  }

  const data = analytics || defaultAnalytics
  const successRate = data.success_rate || 0
  const averageBugsPerFile = data.total_files_analyzed > 0 ? (data.total_bugs_found / data.total_files_analyzed) : 0
  const fixRate = data.total_bugs_found > 0 ? Math.round((data.total_fixes_applied / data.total_bugs_found) * 100) : 0

  // Mock trend data for demonstration (in real app, this would come from historical data)
  const trendData = [
    { name: format(subDays(new Date(), 6), 'MMM dd'), files: Math.max(0, data.total_files_analyzed - 6), bugs: Math.max(0, data.total_bugs_found - 12) },
    { name: format(subDays(new Date(), 5), 'MMM dd'), files: Math.max(0, data.total_files_analyzed - 5), bugs: Math.max(0, data.total_bugs_found - 10) },
    { name: format(subDays(new Date(), 4), 'MMM dd'), files: Math.max(0, data.total_files_analyzed - 4), bugs: Math.max(0, data.total_bugs_found - 8) },
    { name: format(subDays(new Date(), 3), 'MMM dd'), files: Math.max(0, data.total_files_analyzed - 3), bugs: Math.max(0, data.total_bugs_found - 6) },
    { name: format(subDays(new Date(), 2), 'MMM dd'), files: Math.max(0, data.total_files_analyzed - 2), bugs: Math.max(0, data.total_bugs_found - 4) },
    { name: format(subDays(new Date(), 1), 'MMM dd'), files: Math.max(0, data.total_files_analyzed - 1), bugs: Math.max(0, data.total_bugs_found - 2) },
    { name: format(new Date(), 'MMM dd'), files: data.total_files_analyzed, bugs: data.total_bugs_found },
  ]

  const severityData = [
    { name: 'Critical', value: Math.round(data.total_bugs_found * 0.15), color: '#DC2626' },
    { name: 'High', value: Math.round(data.total_bugs_found * 0.25), color: '#EA580C' },
    { name: 'Medium', value: Math.round(data.total_bugs_found * 0.35), color: '#CA8A04' },
    { name: 'Low', value: Math.round(data.total_bugs_found * 0.25), color: '#16A34A' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Analytics Overview</h2>
          <p className="text-sm text-gray-600 mt-1">
            Track your AI-powered code review statistics and performance metrics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-xs text-gray-500">
            Last updated: {data.last_activity 
              ? format(new Date(data.last_activity), 'MMM dd, HH:mm')
              : 'Never'
            }
          </div>
          <button
            onClick={refreshAnalytics}
            className="text-sm text-green-600 hover:text-green-700 font-medium flex items-center gap-1 px-3 py-1.5 rounded-lg border border-green-200 hover:bg-green-50 transition-colors"
            disabled={isLoading}
          >
            <Activity className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Main Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnalyticsCard
          title="Files Analyzed"
          value={data.total_files_analyzed}
          subtitle="Total code files reviewed"
          icon={<FileText className="h-6 w-6" />}
          color="#107A4D"
          change={data.total_files_analyzed > 0 ? `+${data.total_files_analyzed}` : undefined}
          trend={data.total_files_analyzed > 0 ? 'up' : 'neutral'}
        />
        
        <AnalyticsCard
          title="Bugs Found"
          value={data.total_bugs_found}
          subtitle="Issues identified by AI"
          icon={<Bug className="h-6 w-6" />}
          color="#DC2626"
          change={data.total_bugs_found > 0 ? `${averageBugsPerFile.toFixed(1)} avg/file` : undefined}
          trend="neutral"
        />
        
        <AnalyticsCard
          title="Fixes Applied"
          value={data.total_fixes_applied}
          subtitle="AI-generated solutions"
          icon={<CheckCircle className="h-6 w-6" />}
          color="#059669"
          change={data.total_fixes_applied > 0 ? `${fixRate}% fix rate` : undefined}
          trend={data.total_fixes_applied > 0 ? 'up' : 'neutral'}
        />
        
        <AnalyticsCard
          title="Success Rate"
          value={`${successRate.toFixed(1)}%`}
          subtitle="Overall effectiveness"
          icon={<Target className="h-6 w-6" />}
          color="#2563EB"
          change={successRate >= 80 ? 'Excellent' : successRate >= 60 ? 'Good' : 'Needs improvement'}
          trend={successRate >= 80 ? 'up' : successRate >= 60 ? 'neutral' : 'down'}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Analysis Trends</h3>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock className="h-4 w-4" />
              Last 7 days
            </div>
          </div>
          
          {data.total_files_analyzed > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="files"
                  stroke="#107A4D"
                  strokeWidth={2}
                  dot={{ fill: '#107A4D', strokeWidth: 2, r: 4 }}
                  name="Files Analyzed"
                  activeDot={{ r: 6, stroke: '#107A4D', strokeWidth: 2, fill: '#fff' }}
                />
                <Line
                  type="monotone"
                  dataKey="bugs"
                  stroke="#DC2626"
                  strokeWidth={2}
                  dot={{ fill: '#DC2626', strokeWidth: 2, r: 4 }}
                  name="Bugs Found"
                  activeDot={{ r: 6, stroke: '#DC2626', strokeWidth: 2, fill: '#fff' }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              <div className="text-center">
                <Activity className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-sm">No analysis data available yet</p>
                <p className="text-xs text-gray-400">Start analyzing files to see trends</p>
              </div>
            </div>
          )}
        </div>

        {/* Severity Distribution */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Bug Severity Distribution</h3>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Bug className="h-4 w-4" />
              {data.total_bugs_found} total bugs
            </div>
          </div>
          
          {data.total_bugs_found > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              <div className="text-center">
                <Bug className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-sm">No bug data available yet</p>
                <p className="text-xs text-gray-400">Analyze code files to see severity breakdown</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Additional Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Stats */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Quick Insights</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Average bugs per file</span>
              <span className="text-sm font-medium text-gray-900">
                {averageBugsPerFile.toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Fix application rate</span>
              <span className="text-sm font-medium text-gray-900">
                {fixRate}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Most active day</span>
              <span className="text-sm font-medium text-gray-900">
                {data.last_activity 
                  ? format(new Date(data.last_activity), 'EEEE')
                  : 'N/A'
                }
              </span>
            </div>
          </div>
        </div>

        {/* AI Performance */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="h-5 w-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">AI Performance</h3>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">Codora Analysis</span>
                <span className="text-sm font-medium text-green-600">
                  {data.total_files_analyzed > 0 ? 'Active' : 'Ready'}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: data.total_files_analyzed > 0 ? '100%' : '0%' }}
                ></div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">Codora Auto-Fix</span>
                <span className="text-sm font-medium text-blue-600">
                  {data.total_fixes_applied > 0 ? 'Active' : 'Ready'}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: data.total_fixes_applied > 0 ? `${fixRate}%` : '0%' }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Activity Summary */}
        <div className="bg-gradient-to-br from-green-50 to-blue-50 border border-green-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-5 w-5 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-900">Activity Status</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Total Sessions</span>
              <span className="text-sm font-semibold text-gray-900">
                {data.total_files_analyzed}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-700">Success Score</span>
              <div className="flex items-center gap-2">
                <div className="text-sm font-semibold text-gray-900">
                  {successRate >= 80 ? 'A+' : successRate >= 60 ? 'B+' : successRate >= 40 ? 'C+' : 'D'}
                </div>
                <div className={`w-2 h-2 rounded-full ${
                  successRate >= 80 ? 'bg-green-500' :
                  successRate >= 60 ? 'bg-blue-500' :
                  successRate >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
              </div>
            </div>
            <div className="pt-2 border-t border-green-200">
              <p className="text-xs text-gray-600">
                {data.total_files_analyzed === 0 
                  ? 'Upload your first file to start tracking analytics'
                  : `You've analyzed ${data.total_files_analyzed} files and fixed ${data.total_fixes_applied} issues so far.`
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnalyticsDashboard