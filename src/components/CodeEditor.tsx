import React, { useState } from 'react'
import { Copy, Download, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface CodeEditorProps {
  code: string
  language?: string
  title?: string
  readOnly?: boolean
  onChange?: (value: string) => void
  showActions?: boolean
  fileName?: string
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  language = 'javascript',
  title,
  readOnly = false,
  onChange,
  showActions = true,
  fileName
}) => {
  const [copied, setCopied] = useState(false)

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy code:', err)
    }
  }

  const downloadCode = () => {
    const blob = new Blob([code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName || `code.${getFileExtension(language)}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getFileExtension = (lang: string): string => {
    const extensions: Record<string, string> = {
      javascript: 'js',
      typescript: 'ts',
      python: 'py',
      java: 'java',
      cpp: 'cpp',
      csharp: 'cs',
      php: 'php',
      ruby: 'rb',
      go: 'go',
      rust: 'rs',
      html: 'html',
      css: 'css',
      json: 'json',
      xml: 'xml',
      sql: 'sql'
    }
    return extensions[lang] || 'txt'
  }

  const getLanguageDisplay = (lang: string): string => {
    const displays: Record<string, string> = {
      javascript: 'JavaScript',
      typescript: 'TypeScript',
      python: 'Python',
      java: 'Java',
      cpp: 'C++',
      csharp: 'C#',
      php: 'PHP',
      ruby: 'Ruby',
      go: 'Go',
      rust: 'Rust',
      html: 'HTML',
      css: 'CSS',
      json: 'JSON',
      xml: 'XML',
      sql: 'SQL'
    }
    return displays[lang] || lang.toUpperCase()
  }

  // Basic syntax highlighting for common languages
  const getSyntaxHighlightedCode = (code: string, lang: string): string => {
    let highlighted = code

    // JavaScript/TypeScript patterns
    if (lang === 'javascript' || lang === 'typescript') {
      // Keywords
      highlighted = highlighted.replace(
        /\b(function|const|let|var|if|else|for|while|do|switch|case|default|break|continue|return|try|catch|finally|throw|new|this|super|class|extends|import|export|from|async|await|yield|typeof|instanceof)\b/g,
        '<span style="color: #0066cc; font-weight: bold;">$1</span>'
      )
      // Strings
      highlighted = highlighted.replace(
        /(["'`])([^"'`\\]*(\\.[^"'`\\]*)*?)\1/g,
        '<span style="color: #008000;">$1$2$1</span>'
      )
      // Comments
      highlighted = highlighted.replace(
        /\/\/.*$/gm,
        '<span style="color: #808080; font-style: italic;">$&</span>'
      )
      // Numbers
      highlighted = highlighted.replace(
        /\b\d+(\.\d+)?\b/g,
        '<span style="color: #ff6600;">$&</span>'
      )
    }

    // Python patterns
    if (lang === 'python') {
      // Keywords
      highlighted = highlighted.replace(
        /\b(def|class|if|else|elif|for|while|try|except|finally|import|from|as|return|yield|lambda|with|pass|break|continue|and|or|not|in|is|None|True|False)\b/g,
        '<span style="color: #0066cc; font-weight: bold;">$1</span>'
      )
      // Strings
      highlighted = highlighted.replace(
        /(["'])([^"'\\]*(\\.[^"'\\]*)*?)\1/g,
        '<span style="color: #008000;">$1$2$1</span>'
      )
      // Comments
      highlighted = highlighted.replace(
        /#.*$/gm,
        '<span style="color: #808080; font-style: italic;">$&</span>'
      )
    }

    return highlighted
  }

  const lines = code.split('\n')

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-2">
          {title && (
            <span className="text-sm font-medium text-gray-700">{title}</span>
          )}
          <span className="text-xs px-2 py-1 bg-gray-200 text-gray-600 rounded">
            {getLanguageDisplay(language)}
          </span>
          {lines.length > 1 && (
            <span className="text-xs text-gray-500">
              {lines.length} lines
            </span>
          )}
        </div>
        
        {showActions && (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={copyToClipboard}
              className="h-8 px-2 text-gray-600 hover:text-gray-800"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={downloadCode}
              className="h-8 px-2 text-gray-600 hover:text-gray-800"
            >
              <Download className="h-3 w-3" />
              Download
            </Button>
          </div>
        )}
      </div>

      {/* Code Content */}
      <div className="relative">
        {readOnly ? (
          <div className="flex">
            {/* Line Numbers */}
            <div className="flex-shrink-0 p-4 pr-2 bg-gray-50 border-r border-gray-200 text-right">
              {lines.map((_, index) => (
                <div
                  key={index}
                  className="text-xs text-gray-400 leading-6 font-mono"
                  style={{ minWidth: '2em' }}
                >
                  {index + 1}
                </div>
              ))}
            </div>
            
            {/* Code */}
            <div className="flex-1 p-4 pl-2">
              <pre className="text-sm font-mono leading-6 text-gray-800 whitespace-pre-wrap break-words">
                <code
                  dangerouslySetInnerHTML={{
                    __html: getSyntaxHighlightedCode(code, language)
                  }}
                />
              </pre>
            </div>
          </div>
        ) : (
          <div className="flex">
            {/* Line Numbers */}
            <div className="flex-shrink-0 p-4 pr-2 bg-gray-50 border-r border-gray-200 text-right">
              {lines.map((_, index) => (
                <div
                  key={index}
                  className="text-xs text-gray-400 leading-6 font-mono"
                  style={{ minWidth: '2em' }}
                >
                  {index + 1}
                </div>
              ))}
            </div>
            
            {/* Editable Code */}
            <div className="flex-1">
              <textarea
                value={code}
                onChange={(e) => onChange?.(e.target.value)}
                className="w-full h-full p-4 pl-2 text-sm font-mono leading-6 text-gray-800 bg-transparent border-none resize-none focus:outline-none"
                style={{ minHeight: `${Math.max(lines.length * 24 + 32, 200)}px` }}
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CodeEditor