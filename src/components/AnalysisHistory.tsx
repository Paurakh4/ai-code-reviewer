import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, Trash2, Calendar, Bug, AlertTriangle, CheckCircle, FileText, Code } from 'lucide-react'
import { useAnalysisHistory } from '@/hooks/useAnalysisHistory'
import { Button } from '@/components/ui/button'
import { toast } from 'react-hot-toast'
import { format } from 'date-fns'

interface AnalysisHistoryProps {
  onSelectAnalysis?: (analysis: any) => void
}

const AnalysisHistory: React.FC<AnalysisHistoryProps> = ({ onSelectAnalysis }) => {
  const { history, isLoading, error, deleteAnalysis, searchHistory, filterBySeverity, refreshHistory } = useAnalysisHistory()
  const [searchQuery, setSearchQuery] = useState('')
  const [severityFilter, setSeverityFilter] = useState('All')
  const [isDeleting, setIsDeleting] = useState<string | null>(null)

  const filteredHistory = React.useMemo(() => {
    let filtered = history
    
    if (searchQuery) {
      filtered = searchHistory(searchQuery)
    }
    
    if (severityFilter !== 'All') {
      filtered = filterBySeverity(severityFilter)
    }
    
    return filtered
  }, [history, searchQuery, severityFilter, searchHistory, filterBySeverity])

  const handleDelete = async (analysisId: string, fileName: string) => {
    if (window.confirm(`Are you sure you want to delete the analysis for "${fileName}"?`)) {
      setIsDeleting(analysisId)
      try {
        await deleteAnalysis(analysisId)
        toast.success('Analysis deleted successfully')
      } catch (err: any) {
        toast.error(err.message || 'Failed to delete analysis')
      } finally {
        setIsDeleting(null)
      }
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical':
        return 'text-red-600 bg-red-50 border-red-200'
      case 'high':
        return 'text-orange-600 bg-orange-50 border-orange-200'
      case 'medium':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'low':
        return 'text-green-600 bg-green-50 border-green-200'
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical':
      case 'high':
        return <AlertTriangle className="h-4 w-4" />
      case 'medium':
        return <Bug className="h-4 w-4" />
      case 'low':
        return <CheckCircle className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Analysis History</h2>
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm animate-pulse">
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
                <div className="h-6 w-16 bg-gray-200 rounded"></div>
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
          <AlertTriangle className="h-5 w-5" />
          <span className="font-medium">Failed to load analysis history</span>
        </div>
        <p className="text-red-600 text-sm mb-4">{error}</p>
        <Button
          onClick={refreshHistory}
          variant="outline"
          size="sm"
          className="text-red-700 border-red-200 hover:bg-red-50"
        >
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Analysis History</h2>
          <p className="text-sm text-gray-600 mt-1">
            View and manage your past code analysis results
          </p>
        </div>
        <Button
          onClick={refreshHistory}
          variant="outline"
          size="sm"
          className="text-green-600 border-green-200 hover:bg-green-50"
        >
          Refresh
        </Button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by filename, type, or severity..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
        <div className="relative">
          <Filter className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none bg-white"
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* History List */}
      <div className="space-y-4">
        {filteredHistory.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {history.length === 0 ? 'No Analysis History' : 'No Results Found'}
            </h3>
            <p className="text-gray-600">
              {history.length === 0 
                ? 'Upload and analyze your first code file to see results here.'
                : 'Try adjusting your search terms or filter settings.'
              }
            </p>
          </div>
        ) : (
          filteredHistory.map((analysis, index) => (
            <motion.div
              key={analysis.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Code className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{analysis.file_name}</h3>
                      <p className="text-sm text-gray-600">
                        {analysis.file_type} • {format(new Date(analysis.created_at), 'MMM dd, yyyy HH:mm')}
                      </p>
                    </div>
                    {analysis.fix_applied && (
                      <div className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                        <CheckCircle className="h-3 w-3" />
                        Fixed
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-4 mb-3">
                    <div className={`flex items-center gap-1 px-2 py-1 text-xs rounded-lg border ${getSeverityColor(analysis.severity)}`}>
                      {getSeverityIcon(analysis.severity)}
                      {analysis.severity}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Bug className="h-4 w-4" />
                      {analysis.bug_count} issues
                    </div>
                  </div>
                  
                  {analysis.analysis_result?.summary && (
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {analysis.analysis_result.summary}
                    </p>
                  )}
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  {onSelectAnalysis && (
                    <Button
                      onClick={() => onSelectAnalysis(analysis)}
                      variant="outline"
                      size="sm"
                    >
                      View Details
                    </Button>
                  )}
                  <Button
                    onClick={() => handleDelete(analysis.id, analysis.file_name)}
                    variant="outline"
                    size="sm"
                    disabled={isDeleting === analysis.id}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    {isDeleting === analysis.id ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}

export default AnalysisHistory