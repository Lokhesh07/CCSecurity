export interface ResumeAnalysis {
  score: number;
  atsScore: number;
  keywordScore: number;
  grammarScore: number;
  layoutScore: number;
  suggestions: {
    keywords: string[];
    grammar: GrammarIssue[];
    layout: string[];
    content: string[];
  };
  improvedText: string;
}

export interface GrammarIssue {
  original: string;
  suggested: string;
  reason: string;
  position: number;
}

export interface UploadedFile {
  name: string;
  type: string;
  content: string;
}
