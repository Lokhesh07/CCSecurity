import { useState } from 'react';
import { Moon, Sun, FileText, Loader2 } from 'lucide-react';
import { FileUpload } from './components/FileUpload';
import { AnalysisResults } from './components/AnalysisResults';
import { GeminiKeyModal } from './components/GeminiKeyModal';
import { useTheme } from './contexts/ThemeContext';
import { parseFile } from './utils/fileParser';
import { ResumeAnalysis } from './types/resume';

function App() {
  const { theme, toggleTheme } = useTheme();
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState<string>('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const analyzeResume = async (resumeText: string, fileName: string, apiKey: string) => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-resume`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeText,
          geminiApiKey: apiKey,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze resume');
      }

      const data = await response.json();

      const analysisResult: ResumeAnalysis = {
        score: data.overallScore || 0,
        atsScore: data.atsScore || 0,
        keywordScore: data.keywordScore || 0,
        grammarScore: data.grammarScore || 0,
        layoutScore: data.layoutScore || 0,
        suggestions: {
          keywords: data.keywordSuggestions || [],
          grammar: data.grammarIssues || [],
          layout: data.layoutSuggestions || [],
          content: data.contentSuggestions || [],
        },
        improvedText: data.improvedText || resumeText,
      };

      setAnalysis(analysisResult);
      setFile({ name: fileName } as File);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileSelect = async (selectedFile: File) => {
    if (!geminiApiKey) {
      setPendingFile(selectedFile);
      setShowKeyModal(true);
      return;
    }

    setError(null);
    setAnalysis(null);

    try {
      const text = await parseFile(selectedFile);
      await analyzeResume(text, selectedFile.name, geminiApiKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse file');
    }
  };

  const handleApiKeySubmit = async (apiKey: string) => {
    setGeminiApiKey(apiKey);
    setShowKeyModal(false);

    if (pendingFile) {
      try {
        const text = await parseFile(pendingFile);
        await analyzeResume(text, pendingFile.name, apiKey);
        setPendingFile(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to parse file');
      }
    }
  };

  const handleReset = () => {
    setFile(null);
    setAnalysis(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  EASY Analyse
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  AI-Powered Resume Analysis & Optimization
                </p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="p-3 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <Moon className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              ) : (
                <Sun className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {!analysis && !isAnalyzing && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Get Your Resume Score in Seconds
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Upload your resume and receive instant AI-powered feedback with actionable suggestions
              </p>
            </div>
            <FileUpload onFileSelect={handleFileSelect} disabled={isAnalyzing} />
            {error && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-800 dark:text-red-200">{error}</p>
              </div>
            )}
            <div className="mt-8 p-6 bg-blue-50 dark:bg-blue-900 rounded-xl">
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-3">
                What you'll get:
              </h3>
              <ul className="space-y-2 text-blue-800 dark:text-blue-200">
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">✓</span>
                  <span>Comprehensive score across 5 key metrics</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">✓</span>
                  <span>ATS compatibility analysis</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">✓</span>
                  <span>Grammar and spelling corrections</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">✓</span>
                  <span>Keyword optimization suggestions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">✓</span>
                  <span>Layout and formatting tips</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-1">✓</span>
                  <span>Improved resume download in multiple formats</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {isAnalyzing && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-16 h-16 text-blue-500 animate-spin mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Analyzing Your Resume
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Our AI is carefully reviewing your resume...
            </p>
          </div>
        )}

        {analysis && file && !isAnalyzing && (
          <>
            <AnalysisResults analysis={analysis} originalFileName={file.name} />
            <div className="mt-8 text-center">
              <button
                onClick={handleReset}
                className="px-8 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
              >
                Analyze Another Resume
              </button>
            </div>
          </>
        )}
      </main>

      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <p className="text-gray-600 dark:text-gray-400">
            100% Free • No Sign-up Required • Your Data is Never Stored
          </p>
        </div>
      </footer>

      {showKeyModal && (
        <GeminiKeyModal
          onSubmit={handleApiKeySubmit}
          onClose={() => {
            setShowKeyModal(false);
            setPendingFile(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
