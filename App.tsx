import React, { useState, useCallback } from 'react';
import { InputArea } from './components/InputArea';
import { ContentDisplay } from './components/ContentDisplay';
import { IndexCardFlipper } from './components/IndexCardFlipper';
import { Spinner } from './components/Spinner';
import { generateContent, rewriteSelection, getSuggestions } from './services/geminiService';
import type { IndexCard, Suggestion, AttachedFile } from './types';
import { GenerationMode } from './types';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [content, setContent] = useState<string>('');
  const [indexCards, setIndexCards] = useState<IndexCard[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [currentMode, setCurrentMode] = useState<GenerationMode | null>(null);

  const handleGenerate = useCallback(async (prompt: string, files: AttachedFile[], urls: string, mode: GenerationMode, language: string) => {
    setIsLoading(true);
    setError(null);
    setContent('');
    setIndexCards([]);
    setSuggestions([]);
    setCurrentMode(mode);

    try {
      const response = await generateContent(prompt, files, urls, mode, language);
      if (mode === GenerationMode.Summary) {
        setContent(response as string);
      } else {
        setIndexCards(response as IndexCard[]);
      }
    } catch (err) {
      setError(err instanceof Error ? `Failed to generate content: ${err.message}` : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleRewrite = useCallback(async (selection: string, instruction: string): Promise<string> => {
    setIsLoading(true);
    setError(null);
    try {
      const rewrittenText = await rewriteSelection(content, selection, instruction);
      setContent(currentContent => currentContent.replace(selection, rewrittenText));
      return rewrittenText;
    } catch (err) {
      const errorMsg = err instanceof Error ? `Failed to rewrite text: ${err.message}` : 'An unknown error occurred.';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, [content]);

  const handleAnalyze = useCallback(async () => {
    if (!content) return;
    setIsLoading(true);
    setError(null);
    try {
      const newSuggestions = await getSuggestions(content);
      setSuggestions(newSuggestions);
    } catch (err) {
       setError(err instanceof Error ? `Failed to analyze content: ${err.message}` : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [content]);

  const Header = () => (
    <header className="w-full max-w-5xl mx-auto p-4 sm:p-6 text-center">
      <h1 className="text-4xl sm:text-5xl font-bold text-brand-text tracking-tight">
        LearnLeap
      </h1>
      <p className="mt-4 text-lg text-brand-text-secondary">
        Leap ahead in your learning. Effortlessly summarize content, create flashcards, and refine your understanding from any source.
      </p>
    </header>
  );

  return (
    <div className="min-h-screen font-sans">
      <Header />
      <main className="w-full max-w-5xl mx-auto p-4 sm:p-6">
        <div className="bg-brand-surface rounded-xl shadow-2xl p-6 border border-brand-border">
          <InputArea onGenerate={handleGenerate} disabled={isLoading} />
        </div>

        {isLoading && (
          <div className="mt-8 flex justify-center items-center">
            <Spinner />
            <p className="ml-4 text-brand-text-secondary">AI is thinking...</p>
          </div>
        )}

        {error && (
          <div className="mt-8 text-center p-4 bg-red-900/50 text-red-300 border border-red-700 rounded-lg">
            <p><strong>Error:</strong> {error}</p>
          </div>
        )}

        {currentMode === GenerationMode.Summary && content && (
          <ContentDisplay 
            content={content} 
            suggestions={suggestions}
            onRewrite={handleRewrite} 
            onAnalyze={handleAnalyze} 
            onAcceptSuggestion={(original, replacement) => setContent(c => c.replace(original, replacement))}
          />
        )}
        
        {currentMode === GenerationMode.IndexCards && indexCards.length > 0 && (
          <IndexCardFlipper cards={indexCards} />
        )}

        {!isLoading && !content && indexCards.length === 0 && (
          <div className="mt-8 text-center text-brand-text-secondary">
            <p>Your generated content will appear here.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;