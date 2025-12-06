import React, { useState, useCallback, useRef } from 'react'
import { Upload, FileText, X, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'react-hot-toast'

interface FileUploadProps {
  onFileSelect: (file: File, content: string) => void
  onFileRemove?: () => void
  acceptedTypes?: string[]
  maxFileSize?: number // in MB
  className?: string
  uniqueId?: string // Add unique ID prop to prevent conflicts
}

const SUPPORTED_LANGUAGES = {
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.py': 'python',
  '.java': 'java',
  '.cpp': 'cpp',
  '.c': 'cpp',
  '.cs': 'csharp',
  '.php': 'php',
  '.rb': 'ruby',
  '.go': 'go',
  '.rs': 'rust',
  '.html': 'html',
  '.css': 'css',
  '.json': 'json',
  '.xml': 'xml',
  '.sql': 'sql',
  '.sh': 'bash',
  '.md': 'markdown',
  '.yml': 'yaml',
  '.yaml': 'yaml'
}

const DEFAULT_ACCEPTED_TYPES = Object.keys(SUPPORTED_LANGUAGES)

export const FileUpload: React.FC<FileUploadProps> = ({
  onFileSelect,
  onFileRemove,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
  maxFileSize = 5, // 5MB default
  className = '',
  uniqueId = 'file-upload' // Default unique ID
}) => {
  const [isDragOver, setIsDragOver] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isReading, setIsReading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const validateFile = (file: File): string | null => {
    const extension = '.' + file.name.split('.').pop()?.toLowerCase()
    
    if (!acceptedTypes.includes(extension)) {
      return `Unsupported file type. Supported types: ${acceptedTypes.join(', ')}`
    }
    
    if (file.size > maxFileSize * 1024 * 1024) {
      return `File size must be less than ${maxFileSize}MB`
    }
    
    return null
  }

  const readFileContent = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        resolve(content)
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsText(file)
    })
  }

  const handleFile = async (file: File) => {
    setError(null)
    
    const validationError = validateFile(file)
    if (validationError) {
      setError(validationError)
      toast.error(validationError)
      return
    }

    setIsReading(true)
    toast.loading('Reading file...', { id: 'file-read' })
    
    try {
      const content = await readFileContent(file)
      setSelectedFile(file)
      onFileSelect(file, content)
      toast.success(`File "${file.name}" uploaded successfully!`, { id: 'file-read' })
    } catch (err) {
      const errorMsg = 'Failed to read file content'
      setError(errorMsg)
      toast.error(errorMsg, { id: 'file-read' })
    } finally {
      setIsReading(false)
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFile(files[0])
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFile(files[0])
    }
  }

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleAreaClick = (e: React.MouseEvent) => {
    // Don't trigger if clicking on the button or other interactive elements
    if (e.target === e.currentTarget || (e.target as HTMLElement).closest('.upload-area-content')) {
      triggerFileInput()
    }
  }

  const removeFile = () => {
    setSelectedFile(null)
    setError(null)
    onFileRemove?.()
  }

  const getLanguageFromExtension = (fileName: string): string => {
    const extension = '.' + fileName.split('.').pop()?.toLowerCase()
    return SUPPORTED_LANGUAGES[extension as keyof typeof SUPPORTED_LANGUAGES] || 'text'
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className={`w-full ${className}`}>
      {selectedFile ? (
        /* Selected File Display */
        <div className="border border-gray-200 rounded-lg p-6 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <FileText className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">{selectedFile.name}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <span>{formatFileSize(selectedFile.size)}</span>
                  <span>•</span>
                  <span className="capitalize">{getLanguageFromExtension(selectedFile.name)}</span>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={removeFile}
              className="text-gray-400 hover:text-red-500"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        /* File Upload Area */
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
            isDragOver
              ? 'border-green-400 bg-green-50'
              : error
              ? 'border-red-300 bg-red-50'
              : 'border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={handleAreaClick}
        >
          <div className="flex flex-col items-center gap-4 upload-area-content">
            <div className={`p-3 rounded-full ${
              error ? 'bg-red-100' : 'bg-green-100'
            }`}>
              {error ? (
                <AlertCircle className="h-8 w-8 text-red-600" />
              ) : (
                <Upload className="h-8 w-8 text-green-600" />
              )}
            </div>
            
            <div>
              {isReading ? (
                <>
                  <p className="text-lg font-medium text-gray-900">Reading file...</p>
                  <div className="w-48 bg-gray-200 rounded-full h-2 mt-2">
                    <div className="bg-green-600 h-2 rounded-full animate-pulse" style={{width: '60%'}}></div>
                  </div>
                </>
              ) : error ? (
                <>
                  <p className="text-lg font-medium text-red-900">Upload Error</p>
                  <p className="text-sm text-red-600 mt-1">{error}</p>
                </>
              ) : (
                <>
                  <p className="text-lg font-medium text-gray-900">
                    Drag & drop your code file here
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    or click anywhere in this area to browse files
                  </p>
                </>
              )}
            </div>
            
            {!isReading && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileInput}
                  accept={acceptedTypes.join(',')}
                  className="hidden"
                  id={uniqueId}
                  disabled={isReading}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="cursor-pointer border-green-600 text-green-600 hover:bg-green-50 hover:border-green-700"
                  disabled={isReading}
                  onClick={(e) => {
                    e.stopPropagation()
                    triggerFileInput()
                  }}
                >
                  Select File
                </Button>
              </>
            )}
            
            <div className="text-xs text-gray-400">
              <p>Supported formats: {acceptedTypes.slice(0, 6).join(', ')}
                {acceptedTypes.length > 6 && ` and ${acceptedTypes.length - 6} more`}
              </p>
              <p>Maximum file size: {maxFileSize}MB</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FileUpload