import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Github, Upload, Bot, Zap, ArrowRight, Play, Download, Bug, CheckCircle, Wrench, Code, AlertTriangle, FileText, History } from 'lucide-react';
import { useAICodeReview, CodeAnalysisResult, CodeFixResult } from '@/hooks/useAICodeReview';
import { useAuth } from '@/contexts/AuthContext';
import FileUpload from '@/components/FileUpload';
import CodeEditor from '@/components/CodeEditor';
import AnalyticsDashboard from '@/components/AnalyticsDashboard';
import AnalysisHistory from '@/components/AnalysisHistory';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'react-hot-toast';

interface MainContentProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  isMobile?: boolean;
  isTablet?: boolean;
}

const MainContent: React.FC<MainContentProps> = ({ activeSection, onSectionChange, isMobile = false, isTablet = false }) => {
  const { user } = useAuth();
  const { analyzeCode, fixCode, isAnalyzing, isFixing, analysisResult, fixResult, error, reset } = useAICodeReview();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentCode, setCurrentCode] = useState<string>('');

  const handleFileSelect = (file: File, content: string) => {
    setSelectedFile(file);
    setCurrentCode(content);
    // Don't change view immediately, let user see the uploaded file first
    toast.success(`File "${file.name}" loaded successfully! You can now analyze it.`);
  };

  const handleFileRemove = () => {
    setSelectedFile(null);
    setCurrentCode('');
    reset();
    // Stay on code-upload section
  };

  const handleAnalyzeCode = async () => {
    if (!currentCode || !selectedFile) {
      toast.error('Please upload a code file first');
      return;
    }
    
    try {
      const fileType = getLanguageFromExtension(selectedFile.name);
      toast.loading(`Codora is analyzing ${selectedFile.name}...`, { id: 'analysis' });
      
      const result = await analyzeCode(currentCode, selectedFile.name, fileType);
      
      if (result) {
        // Switch to show analysis results within the code-upload section
        toast.success(`Analysis complete! Found ${result.bugCount} potential issues.`, { id: 'analysis' });
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to analyze code', { id: 'analysis' });
    }
  };

  const handleAutoFix = async () => {
    if (!currentCode || !selectedFile || !analysisResult) {
      toast.error('Please run code analysis first');
      return;
    }
    
    try {
      const fileType = getLanguageFromExtension(selectedFile.name);
      toast.loading('Codora is fixing your code...', { id: 'autofix' });
      
      const result = await fixCode(currentCode, analysisResult, selectedFile.name, fileType);
      
      if (result) {
        toast.success(`Auto-fix complete! Applied ${result.fixesApplied} fixes.`, { id: 'autofix' });
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to fix code', { id: 'autofix' });
    }
  };

  const getLanguageFromExtension = (fileName: string): string => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    const langMap: Record<string, string> = {
      'js': 'javascript',
      'jsx': 'javascript',
      'ts': 'typescript',
      'tsx': 'typescript',
      'py': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'cpp',
      'cs': 'csharp',
      'php': 'php',
      'rb': 'ruby',
      'go': 'go',
      'rs': 'rust'
    };
    return langMap[ext || ''] || 'text';
  };

  const renderWelcomeView = () => (
    <div className={isMobile ? 'max-w-full' : 'max-w-4xl mx-auto'}>
      {/* Header */}
      <div className="text-center mb-8 md:mb-12">
        <h1 className={`font-bold text-gray-900 mb-4 ${
          isMobile ? 'text-2xl' : 'text-3xl md:text-4xl'
        }`}>
          AI-Powered Code Review Platform
        </h1>
        <p className={`text-gray-600 mx-auto ${
          isMobile ? 'text-base max-w-full' : 'text-lg max-w-2xl'
        }`}>
          Upload your code files to get instant analysis, bug detection, and automated fixes 
          powered by Codora's advanced AI technology
        </p>
      </div>

      {/* Feature Cards */}
      <div className={`grid gap-6 mb-8 md:mb-12 ${
        isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
      }`}>
        <motion.div 
          className={`bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 ${
            isMobile ? 'p-5' : 'p-6'
          }`}
          whileHover={{ y: -4 }}
        >
          <div className={`bg-green-100 rounded-lg flex items-center justify-center mb-4 ${
            isMobile ? 'h-10 w-10' : 'h-12 w-12'
          }`}>
            <Bot className={`text-green-600 ${
              isMobile ? 'h-5 w-5' : 'h-6 w-6'
            }`} />
          </div>
          <h3 className={`font-semibold text-gray-900 mb-2 ${
            isMobile ? 'text-base' : 'text-lg'
          }`}>Codora Analysis</h3>
          <p className={`text-gray-600 ${
            isMobile ? 'text-sm' : 'text-sm'
          }`}>
            Advanced AI analysis for bug detection, security vulnerabilities, and code quality assessment.
          </p>
        </motion.div>

        <motion.div 
          className={`bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 ${
            isMobile ? 'p-5' : 'p-6'
          }`}
          whileHover={{ y: -4 }}
        >
          <div className={`bg-blue-100 rounded-lg flex items-center justify-center mb-4 ${
            isMobile ? 'h-10 w-10' : 'h-12 w-12'
          }`}>
            <Zap className={`text-blue-600 ${
              isMobile ? 'h-5 w-5' : 'h-6 w-6'
            }`} />
          </div>
          <h3 className={`font-semibold text-gray-900 mb-2 ${
            isMobile ? 'text-base' : 'text-lg'
          }`}>Codora Auto-Fix</h3>
          <p className={`text-gray-600 ${
            isMobile ? 'text-sm' : 'text-sm'
          }`}>
            Automated code fixing and optimization using Codora's advanced AI for production-ready solutions.
          </p>
        </motion.div>

        <motion.div 
          className={`bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 ${
            isMobile ? 'p-5' : 'p-6'
          }`}
          whileHover={{ y: -4 }}
        >
          <div className={`bg-purple-100 rounded-lg flex items-center justify-center mb-4 ${
            isMobile ? 'h-10 w-10' : 'h-12 w-12'
          }`}>
            <Github className={`text-purple-600 ${
              isMobile ? 'h-5 w-5' : 'h-6 w-6'
            }`} />
          </div>
          <h3 className={`font-semibold text-gray-900 mb-2 ${
            isMobile ? 'text-base' : 'text-lg'
          }`}>GitHub Integration</h3>
          <p className={`text-gray-600 ${
            isMobile ? 'text-sm' : 'text-sm'
          }`}>
            Coming soon: Direct integration with GitHub repositories for seamless workflow automation.
          </p>
        </motion.div>
      </div>

      {/* GitHub Integration Placeholder */}
      <div className={`bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl mb-8 ${
        isMobile ? 'p-5' : 'p-8'
      }`}>
        <div className={`flex items-center ${
          isMobile ? 'flex-col space-y-4' : 'justify-between'
        }`}>
          <div className="flex items-center gap-4">
            <div className={`bg-purple-100 rounded-lg flex items-center justify-center ${
              isMobile ? 'h-10 w-10' : 'h-12 w-12'
            }`}>
              <Github className={`text-purple-600 ${
                isMobile ? 'h-5 w-5' : 'h-6 w-6'
              }`} />
            </div>
            <div className={isMobile ? 'text-center' : ''}>
              <h3 className={`font-semibold text-gray-900 mb-1 ${
                isMobile ? 'text-lg' : 'text-xl'
              }`}>Connect GitHub Repository</h3>
              <p className={`text-gray-600 ${
                isMobile ? 'text-sm' : 'text-base'
              }`}>
                Enable automatic code review for your GitHub repositories (Coming Soon)
              </p>
            </div>
          </div>
          <Button disabled variant="outline" className={`opacity-50 ${
            isMobile ? 'w-full mt-4' : ''
          }`}>
            <Github className="mr-2 h-4 w-4" />
            Connect Repository
          </Button>
        </div>
      </div>

      {/* File Upload Section */}
      <div className="mb-8">
        <h2 className={`font-bold text-gray-900 mb-2 ${
          isMobile ? 'text-xl' : 'text-2xl'
        }`}>Upload Code for Analysis</h2>
        <p className={`text-gray-600 mb-6 ${
          isMobile ? 'text-sm' : 'text-base'
        }`}>
          Select a code file to analyze with our AI-powered review system
        </p>
        
        <FileUpload
          onFileSelect={handleFileSelect}
          onFileRemove={handleFileRemove}
          className="mb-8"
          uniqueId="welcome-file-upload"
        />
        
        {/* Show analyze button when file is uploaded */}
        {selectedFile && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-green-50 border border-green-200 rounded-xl p-6 mt-6"
          >
            <div className={`flex items-center ${
              isMobile ? 'flex-col space-y-4' : 'justify-between'
            }`}>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <FileText className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-green-900">File Ready for Analysis</h3>
                  <p className="text-sm text-green-700">
                    {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </p>
                </div>
              </div>
              <Button 
                onClick={handleAnalyzeCode}
                disabled={isAnalyzing}
                className={`bg-green-600 hover:bg-green-700 ${
                  isMobile ? 'w-full h-12 text-base' : ''
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <Bot className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Analyze with Codora
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );

  const renderUploadView = () => (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Code for Analysis</h2>
        <p className="text-gray-600">
          Select a code file to analyze with our AI-powered review system
        </p>
      </div>

      <FileUpload
        onFileSelect={handleFileSelect}
        onFileRemove={handleFileRemove}
        className="mb-8"
        uniqueId="main-file-upload"
      />

      {selectedFile && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Code Preview</h3>
              <Button 
                onClick={handleAnalyzeCode}
                disabled={isAnalyzing}
                className="bg-green-600 hover:bg-green-700"
              >
                {isAnalyzing ? (
                  <>
                    <Bot className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Analyze Code
                  </>
                )}
              </Button>
            </div>
            
            <CodeEditor
              code={currentCode}
              language={getLanguageFromExtension(selectedFile.name)}
              title={selectedFile.name}
              readOnly={true}
              showActions={false}
            />
          </div>
        </motion.div>
      )}
    </div>
  );

  const renderAnalysisView = () => {
    if (!analysisResult) return null;

    return (
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">AI Code Analysis Results</h2>
              <p className="text-gray-600">
                Codora Analysis Complete • Found <span className="font-semibold text-orange-600">{analysisResult.bugCount}</span> issues • 
                Severity: <span className={`font-semibold ${
                  analysisResult.severity === 'Critical' ? 'text-red-600' :
                  analysisResult.severity === 'High' ? 'text-orange-600' :
                  analysisResult.severity === 'Medium' ? 'text-yellow-600' : 'text-green-600'
                }`}>{analysisResult.severity}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                onClick={() => onSectionChange('code-upload')}
                variant="outline"
              >
                <Upload className="mr-2 h-4 w-4" />
                New Analysis
              </Button>
              {analysisResult && analysisResult.bugCount > 0 && (
                <Button 
                  onClick={handleAutoFix}
                  disabled={isFixing}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isFixing ? (
                    <>
                      <Bot className="mr-2 h-4 w-4 animate-spin" />
                      Codora Fixing...
                    </>
                  ) : (
                    <>
                      <Wrench className="mr-2 h-4 w-4" />
                      Auto-Fix with Codora
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <span className="font-medium text-red-900">Error</span>
            </div>
            <p className="text-red-700 mt-2">{error}</p>
          </div>
        )}

        {/* Analysis Summary */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Codora Analysis Summary</h3>
          <p className="text-gray-600 leading-relaxed mb-4">{analysisResult.summary}</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Bug className="h-5 w-5 text-orange-600" />
                <span className="font-medium text-orange-900">Issues Found</span>
              </div>
              <div className="text-2xl font-bold text-orange-600">
                {analysisResult.bugCount}
              </div>
            </div>
            
            <div className={`border rounded-lg p-4 ${
              analysisResult.severity === 'Critical' ? 'bg-red-50 border-red-200' :
              analysisResult.severity === 'High' ? 'bg-orange-50 border-orange-200' :
              analysisResult.severity === 'Medium' ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className={`h-5 w-5 ${
                  analysisResult.severity === 'Critical' ? 'text-red-600' :
                  analysisResult.severity === 'High' ? 'text-orange-600' :
                  analysisResult.severity === 'Medium' ? 'text-yellow-600' : 'text-green-600'
                }`} />
                <span className={`font-medium ${
                  analysisResult.severity === 'Critical' ? 'text-red-900' :
                  analysisResult.severity === 'High' ? 'text-orange-900' :
                  analysisResult.severity === 'Medium' ? 'text-yellow-900' : 'text-green-900'
                }`}>Severity Level</span>
              </div>
              <div className={`text-2xl font-bold ${
                analysisResult.severity === 'Critical' ? 'text-red-600' :
                analysisResult.severity === 'High' ? 'text-orange-600' :
                analysisResult.severity === 'Medium' ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {analysisResult.severity}
              </div>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Code className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-blue-900">AI Model</span>
              </div>
              <div className="text-sm font-medium text-blue-600">
                Codora Analysis
              </div>
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Detailed Feedback</h4>
            <p className="text-gray-600 text-sm leading-relaxed">{analysisResult.feedback}</p>
          </div>
        </div>

        {/* Code Comparison */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-8">
          <Tabs defaultValue={fixResult ? "comparison" : "original"} className="w-full">
            <TabsList className={`grid w-full ${fixResult ? 'grid-cols-3' : 'grid-cols-2'}`}>
              <TabsTrigger value="original">Original Code</TabsTrigger>
              {fixResult && <TabsTrigger value="fixed">Codora Fixed Code</TabsTrigger>}
              {fixResult && <TabsTrigger value="comparison">Side-by-Side</TabsTrigger>}
            </TabsList>
            
            <TabsContent value="original" className="p-4 m-0">
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Original Code ({selectedFile?.name})</h4>
              </div>
              <CodeEditor
                code={currentCode}
                language={getLanguageFromExtension(selectedFile?.name || '')}
                title="Original Code"
                readOnly={true}
                showActions={true}
                fileName={selectedFile?.name || 'code'}
              />
            </TabsContent>
            
            {fixResult && (
              <TabsContent value="fixed" className="p-4 m-0">
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Codora Fixed Code ({fixResult.fixesApplied} fixes applied)
                  </h4>
                </div>
                <CodeEditor
                  code={fixResult.fixedCode}
                  language={getLanguageFromExtension(selectedFile?.name || '')}
                  title="Fixed Code"
                  readOnly={true}
                  showActions={true}
                  fileName={`fixed_${selectedFile?.name || 'code'}`}
                />
              </TabsContent>
            )}
            
            {fixResult && (
              <TabsContent value="comparison" className="p-0 m-0">
                <div className="grid grid-cols-1 lg:grid-cols-2 divide-x divide-gray-200">
                  <div className="p-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-4">Original Code</h4>
                    <CodeEditor
                      code={currentCode}
                      language={getLanguageFromExtension(selectedFile?.name || '')}
                      readOnly={true}
                      showActions={false}
                    />
                  </div>
                  <div className="p-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-4">
                      Codora Fixed Code ({fixResult.fixesApplied} fixes)
                    </h4>
                    <CodeEditor
                      code={fixResult.fixedCode}
                      language={getLanguageFromExtension(selectedFile?.name || '')}
                      readOnly={true}
                      showActions={true}
                      fileName={`fixed_${selectedFile?.name || 'code'}`}
                    />
                  </div>
                </div>
              </TabsContent>
            )}
          </Tabs>
        </div>

        {/* Issues List */}
        {analysisResult.issues && analysisResult.issues.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Identified Issues ({analysisResult.issues.length})
            </h3>
            <div className="space-y-4">
              {analysisResult.issues.map((issue, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      issue.severity === 'Critical' ? 'bg-red-500' :
                      issue.severity === 'High' ? 'bg-orange-500' :
                      issue.severity === 'Medium' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-gray-900">
                          {issue.type} Issue
                        </h4>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          issue.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                          issue.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                          issue.severity === 'Medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {issue.severity}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-2">
                        {issue.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
                          Line {issue.line}
                        </span>
                        <span className="inline-block bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">
                          {issue.type}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fix Results */}
        {fixResult && (
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Codora Auto-Fix Results
            </h3>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <h4 className="font-medium text-blue-900 mb-2">Fix Summary</h4>
              <p className="text-blue-700 text-sm leading-relaxed">{fixResult.summary}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="font-medium text-green-900">Fixes Applied</span>
                </div>
                <div className="text-2xl font-bold text-green-600">
                  {fixResult.fixesApplied}
                </div>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Bug className="h-5 w-5 text-blue-600" />
                  <span className="font-medium text-blue-900">Remaining Issues</span>
                </div>
                <div className="text-2xl font-bold text-blue-600">
                  {fixResult.newBugCount || 0}
                </div>
              </div>
            </div>

            {fixResult.improvements && fixResult.improvements.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Applied Improvements</h4>
                <div className="space-y-3">
                  {fixResult.improvements.map((improvement, index) => (
                    <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          improvement.type === 'Security' ? 'bg-red-100 text-red-800' :
                          improvement.type === 'Performance' ? 'bg-green-100 text-green-800' :
                          improvement.type === 'Logic' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                        }`}>
                          {improvement.type}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm">{improvement.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderAnalyticsView = () => (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Analytics Dashboard</h2>
        <p className="text-gray-600">
          Track your code review statistics and AI performance metrics
        </p>
      </div>
      <AnalyticsDashboard />
    </div>
  );

  const renderHistoryView = () => (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Analysis History</h2>
        <p className="text-gray-600">
          View and manage your past code analysis results
        </p>
      </div>
      <AnalysisHistory onSelectAnalysis={(analysis) => {
        // You can implement viewing specific analysis details here
        toast.success(`Viewing analysis for ${analysis.file_name}`);
      }} />
    </div>
  );

  return (
    <div className={`flex-1 bg-gray-50 min-h-screen overflow-auto ${
      isMobile ? 'p-4 pt-20' : isTablet ? 'p-6 pt-20' : 'p-4 md:p-8'
    }`}>
      {/* Content Views - Enhanced for mobile */}
      {activeSection === 'home' && renderWelcomeView()}
      {activeSection === 'code-upload' && (
        !selectedFile && !analysisResult ? renderWelcomeView() :
        analysisResult ? renderAnalysisView() : renderUploadView()
      )}
      {activeSection === 'analytics' && renderAnalyticsView()}
      {activeSection === 'history' && renderHistoryView()}
      
      {/* Fallback for unhandled sections */}
      {!['home', 'code-upload', 'analytics', 'history'].includes(activeSection) && (
        <div className={`mx-auto text-center ${
          isMobile ? 'max-w-sm px-4' : 'max-w-4xl'
        }`}>
          <h2 className={`font-bold text-gray-900 mb-4 ${
            isMobile ? 'text-xl' : 'text-2xl'
          }`}>Coming Soon</h2>
          <p className={`text-gray-600 mb-6 ${
            isMobile ? 'text-sm' : 'text-base'
          }`}>This feature is under development and will be available soon.</p>
          <Button 
            onClick={() => onSectionChange('code-upload')}
            className={`bg-green-600 hover:bg-green-700 ${
              isMobile ? 'w-full h-12 text-base' : 'mt-4'
            }`}
          >
            <Upload className={`mr-2 ${
              isMobile ? 'h-5 w-5' : 'h-4 w-4'
            }`} />
            Go to Code Upload
          </Button>
        </div>
      )}
    </div>
  );
};

export default MainContent;