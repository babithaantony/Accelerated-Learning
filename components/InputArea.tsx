import React, { useState, useCallback } from 'react';
import type { AttachedFile } from '../types';
import { GenerationMode } from '../types';

interface InputAreaProps {
  onGenerate: (prompt: string, files: AttachedFile[], urls: string, mode: GenerationMode, language: string) => void;
  disabled: boolean;
}

const LANGUAGES = [
  'English', 'Spanish', 'French', 'German', 'Italian', 'Japanese', 'Chinese', 'Korean'
];

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
  });
};

export const InputArea: React.FC<InputAreaProps> = ({ onGenerate, disabled }) => {
  const [prompt, setPrompt] = useState('');
  const [urls, setUrls] = useState('');
  const [files, setFiles] = useState<AttachedFile[]>([]);
  const [language, setLanguage] = useState<string>('English');

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      // Fix: Explicitly type `fileList` as `File[]` to help TypeScript's type inference within the loop, resolving errors with `file` being treated as `unknown`.
      const fileList: File[] = Array.from(event.target.files);
      const attachedFiles: AttachedFile[] = [];
      for (const file of fileList) {
        try {
          const base64 = await fileToBase64(file);
          attachedFiles.push({ name: file.name, type: file.type, base64 });
        } catch (error) {
          console.error("Error converting file to base64", error);
        }
      }
      setFiles(prevFiles => [...prevFiles, ...attachedFiles]);
    }
  }, []);

  const removeFile = (fileName: string) => {
    setFiles(prevFiles => prevFiles.filter(file => file.name !== fileName));
  };
  
  const handleSubmit = (mode: GenerationMode) => {
    if (!prompt && files.length === 0 && !urls) {
      alert("Please provide a prompt, file, or URL.");
      return;
    }
    onGenerate(prompt, files, urls, mode, language);
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="prompt" className="block text-sm font-medium text-brand-text-secondary mb-2">
          Your Prompt
        </label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Explain the theory of relativity from this document..."
          className="w-full h-28 p-3 bg-brand-bg border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
          disabled={disabled}
        />
      </div>

      <div>
        <label htmlFor="urls" className="block text-sm font-medium text-brand-text-secondary mb-2">
          Add URLs (one per line)
        </label>
        <textarea
          id="urls"
          value={urls}
          onChange={(e) => setUrls(e.target.value)}
          placeholder="e.g., https://en.wikipedia.org/wiki/..."
          className="w-full h-20 p-3 bg-brand-bg border border-brand-border rounded-lg focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
          disabled={disabled}
        />
      </div>
      
      <div>
        <label htmlFor="file-upload" className="block text-sm font-medium text-brand-text-secondary mb-2">
          Attach Files
        </label>
        <div className="flex items-center justify-center w-full">
          <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-brand-border border-dashed rounded-lg cursor-pointer bg-brand-bg hover:bg-gray-800 transition">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <svg className="w-8 h-8 mb-4 text-gray-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/></svg>
              <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
              <p className="text-xs text-gray-500">PDF, PNG, JPG, etc.</p>
            </div>
            <input id="file-upload" type="file" multiple className="hidden" onChange={handleFileChange} disabled={disabled} />
          </label>
        </div>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-brand-text-secondary">Attached files:</h4>
          <ul className="flex flex-wrap gap-2">
            {files.map(file => (
              <li key={file.name} className="flex items-center bg-brand-bg text-sm rounded-full px-3 py-1 border border-brand-border">
                <span>{file.name}</span>
                <button onClick={() => removeFile(file.name)} disabled={disabled} className="ml-2 text-brand-text-secondary hover:text-white">&times;</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="pt-4 space-y-4">
        <div>
           <label htmlFor="language-select" className="block text-sm font-medium text-brand-text-secondary mb-2">
            Translate Card Back to (for Index Cards)
          </label>
          <select
            id="language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={disabled}
            className="w-full sm:w-auto bg-brand-bg border border-brand-border rounded-lg p-2 focus:ring-2 focus:ring-brand-primary focus:outline-none transition"
          >
            {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
          </select>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => handleSubmit(GenerationMode.Summary)}
            disabled={disabled}
            className="w-full flex-1 bg-brand-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-brand-primary-hover disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
          >
            Create Summary
          </button>
          <button
            onClick={() => handleSubmit(GenerationMode.IndexCards)}
            disabled={disabled}
            className="w-full flex-1 bg-blue-700 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-800 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
          >
            Create Index Cards
          </button>
        </div>
      </div>
    </div>
  );
};