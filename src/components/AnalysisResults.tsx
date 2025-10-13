import { AlertCircle, CheckCircle2, ChevronDown, ChevronUp, Download, FileText, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { ResumeAnalysis } from '../types/resume';
import { ScoreCircle } from './ScoreCircle';
import { exportToPDF, exportToDocx, exportToTxt } from '../utils/exportResume';

interface AnalysisResultsProps {
  analysis: ResumeAnalysis;
  originalFileName: string;
}

export function AnalysisResults({ analysis, originalFileName }: AnalysisResultsProps) {
  const [expandedSections, setExpandedSections] = useState({
    keywords: true,
    grammar: true,
    layout: true,
    content: true,
  });

  const [showPreview, setShowPreview] = useState(false);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleExport = async (format: 'pdf' | 'docx' | 'txt') => {
    const baseFileName = originalFileName.replace(/\.[^/.]+$/, '');
    const fileName = `${baseFileName}_improved.${format}`;

    try {
      if (format === 'pdf') {
        await exportToPDF(analysis.improvedText, fileName);
      } else if (format === 'docx') {
        await exportToDocx(analysis.improvedText, fileName);
      } else {
        exportToTxt(analysis.improvedText, fileName);
      }
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export file. Please try again.');
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-3 mb-6">
          <Sparkles className="w-8 h-8" />
          <h2 className="text-3xl font-bold">Resume Analysis Complete</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <ScoreCircle score={analysis.score} label="Overall Score" />
          <ScoreCircle score={analysis.atsScore} label="ATS Score" size="small" />
          <ScoreCircle score={analysis.keywordScore} label="Keywords" size="small" />
          <ScoreCircle score={analysis.grammarScore} label="Grammar" size="small" />
          <ScoreCircle score={analysis.layoutScore} label="Layout" size="small" />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Download className="w-6 h-6" />
            Download Improved Resume
          </h3>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleExport('pdf')}
            className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <FileText className="w-5 h-5" />
            Export as PDF
          </button>
          <button
            onClick={() => handleExport('docx')}
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <FileText className="w-5 h-5" />
            Export as DOCX
          </button>
          <button
            onClick={() => handleExport('txt')}
            className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <FileText className="w-5 h-5" />
            Export as TXT
          </button>
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-lg font-medium transition-colors"
          >
            {showPreview ? 'Hide' : 'Show'} Preview
          </button>
        </div>

        {showPreview && (
          <div className="mt-6 p-6 bg-gray-50 dark:bg-gray-900 rounded-lg max-h-96 overflow-y-auto">
            <h4 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Improved Resume Preview</h4>
            <pre className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300 font-mono">
              {analysis.improvedText}
            </pre>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <SuggestionSection
          title="Keyword Suggestions"
          icon={<CheckCircle2 className="w-6 h-6" />}
          isExpanded={expandedSections.keywords}
          onToggle={() => toggleSection('keywords')}
          color="blue"
        >
          <ul className="space-y-2">
            {analysis.suggestions.keywords.map((keyword, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-blue-500 mt-1">•</span>
                <span className="text-gray-700 dark:text-gray-300">{keyword}</span>
              </li>
            ))}
          </ul>
        </SuggestionSection>

        <SuggestionSection
          title="Grammar & Spelling"
          icon={<AlertCircle className="w-6 h-6" />}
          isExpanded={expandedSections.grammar}
          onToggle={() => toggleSection('grammar')}
          color="purple"
        >
          {analysis.suggestions.grammar.length > 0 ? (
            <ul className="space-y-3">
              {analysis.suggestions.grammar.map((issue, index) => (
                <li key={index} className="bg-gray-50 dark:bg-gray-900 p-3 rounded-lg">
                  <div className="flex items-start gap-2">
                    <span className="text-red-500 font-mono">✗</span>
                    <span className="text-gray-700 dark:text-gray-400 line-through">{issue.original}</span>
                  </div>
                  <div className="flex items-start gap-2 mt-1">
                    <span className="text-green-500 font-mono">✓</span>
                    <span className="text-gray-900 dark:text-gray-200 font-medium">{issue.suggested}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 ml-6">{issue.reason}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-600 dark:text-gray-400">No grammar issues found!</p>
          )}
        </SuggestionSection>

        <SuggestionSection
          title="Layout & Formatting"
          icon={<FileText className="w-6 h-6" />}
          isExpanded={expandedSections.layout}
          onToggle={() => toggleSection('layout')}
          color="green"
        >
          <ul className="space-y-2">
            {analysis.suggestions.layout.map((suggestion, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-green-500 mt-1">•</span>
                <span className="text-gray-700 dark:text-gray-300">{suggestion}</span>
              </li>
            ))}
          </ul>
        </SuggestionSection>

        <SuggestionSection
          title="Content Improvements"
          icon={<Sparkles className="w-6 h-6" />}
          isExpanded={expandedSections.content}
          onToggle={() => toggleSection('content')}
          color="orange"
        >
          <ul className="space-y-2">
            {analysis.suggestions.content.map((suggestion, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-orange-500 mt-1">•</span>
                <span className="text-gray-700 dark:text-gray-300">{suggestion}</span>
              </li>
            ))}
          </ul>
        </SuggestionSection>
      </div>
    </div>
  );
}

interface SuggestionSectionProps {
  title: string;
  icon: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
  color: 'blue' | 'purple' | 'green' | 'orange';
  children: React.ReactNode;
}

function SuggestionSection({ title, icon, isExpanded, onToggle, color, children }: SuggestionSectionProps) {
  const colorClasses = {
    blue: 'text-blue-500',
    purple: 'text-purple-500',
    green: 'text-green-500',
    orange: 'text-orange-500',
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className={colorClasses[color]}>{icon}</span>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-gray-500" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-500" />
        )}
      </button>
      {isExpanded && (
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          {children}
        </div>
      )}
    </div>
  );
}
