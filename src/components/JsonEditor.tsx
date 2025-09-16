import { useEffect, useRef } from 'react';
import { Editor } from '@monaco-editor/react';
import Ajv from 'ajv';
import { useWafStore } from '../store/wafStore';
import type { Rule } from '../types/waf';
import wafRuleSchema from '../schemas/wafRule.json';

export function JsonEditor() {
  const { 
    rule, 
    jsonInput, 
    isJsonValid, 
    validationErrors,
    isUpdatingFromCanvas,
    setJsonInput, 
    setValidation,
    updateRuleFromJson
  } = useWafStore();
  
  const skipNextUpdate = useRef(false);

  // Update JSON when rule changes (canvas -> JSON)
  useEffect(() => {
    if (!isUpdatingFromCanvas && !skipNextUpdate.current) {
      const jsonString = JSON.stringify(rule, null, 2);
      setJsonInput(jsonString);
    }
    skipNextUpdate.current = false;
  }, [rule, setJsonInput, isUpdatingFromCanvas]);

  const handleEditorChange = (value: string | undefined) => {
    if (!value) return;
    
    setJsonInput(value);
    
    try {
      const parsedRule = JSON.parse(value) as Rule;
      
      // Schema validation with ajv
      const ajv = new Ajv({ allErrors: true });
      const validate = ajv.compile(wafRuleSchema);
      const isValid = validate(parsedRule);
      
      if (!isValid) {
        const errors = validate.errors?.map(err => `${err.instancePath} ${err.message}`) || ['Schema validation failed'];
        setValidation(false, errors);
        // Still try to update the rule even with validation warnings
        // This allows users to see their changes on the canvas
        try {
          skipNextUpdate.current = true;
          updateRuleFromJson(parsedRule);
        } catch (error) {
          console.warn('Failed to update rule from JSON:', error);
        }
        return;
      }
      
      setValidation(true, []);
      
      // Update rule and AST (JSON -> canvas)
      skipNextUpdate.current = true;
      updateRuleFromJson(parsedRule);
      
    } catch (error) {
      setValidation(false, ['Invalid JSON format']);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(jsonInput);
      // TODO: Show success toast
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      // TODO: Show error toast
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-gray-200/50 p-6 bg-gradient-to-r from-slate-50 to-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">JSON Editor</h3>
              <p className="text-sm text-gray-500">Edit AWS WAF Rule JSON with schema validation</p>
            </div>
          </div>
          <button
            onClick={copyToClipboard}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 text-sm font-medium transition-all duration-200 shadow-sm hover:shadow-md flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <span>Copy JSON</span>
          </button>
        </div>
      </div>

      {/* Validation Warnings - Less Intrusive */}
      {!isJsonValid && validationErrors.length > 0 && (
        <div className="bg-yellow-50/80 backdrop-blur-sm border-l-4 border-yellow-400 p-3 m-4 rounded-r-lg">
          <div className="flex items-start space-x-3">
            <div className="w-4 h-4 text-yellow-500 mt-0.5">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="font-medium text-yellow-800 text-sm">Schema Validation Warnings</p>
              <p className="text-xs text-yellow-700 mt-1">The rule may still work, but doesn't match the strict schema.</p>
              <details className="mt-2">
                <summary className="text-xs text-yellow-800 cursor-pointer hover:text-yellow-900">View details</summary>
                <ul className="list-disc pl-5 space-y-1 mt-1">
                  {validationErrors.slice(0, 3).map((error, index) => (
                    <li key={index} className="text-xs text-yellow-700">{error}</li>
                  ))}
                  {validationErrors.length > 3 && (
                    <li className="text-xs text-yellow-600">...and {validationErrors.length - 3} more</li>
                  )}
                </ul>
              </details>
            </div>
          </div>
        </div>
      )}

      {/* Monaco Editor */}
      <div className="flex-1 rounded-lg overflow-hidden m-4 mt-2 border border-gray-200 shadow-sm">
        <Editor
          height="100%"
          defaultLanguage="json"
          value={jsonInput}
          onChange={handleEditorChange}
          options={{
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 14,
            lineNumbers: 'on',
            renderWhitespace: 'selection',
            tabSize: 2,
            insertSpaces: true,
            automaticLayout: true,
            formatOnPaste: true,
            formatOnType: true,
            fontFamily: 'JetBrains Mono, Monaco, "Cascadia Code", "Roboto Mono", Consolas, "Courier New", monospace',
            lineHeight: 1.6,
            padding: { top: 16, bottom: 16 },
          }}
          theme="vs-light"
        />
      </div>
    </div>
  );
}