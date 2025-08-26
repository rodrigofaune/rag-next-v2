import React from 'react';
import { MessageCircle, Database, Search, FileText } from 'lucide-react';

interface WelcomeMessageProps {
  onSuggestionClick: (suggestion: string) => void;
}

const suggestions = [
  {
    icon: <Search className="w-5 h-5" />,
    title: 'Search Information',
    text: 'What information do you have available in the RAG corpus?',
    description: 'Explore the knowledge base',
  },
  {
    icon: <Database className="w-5 h-5" />,
    title: 'List Corpora',
    text: 'Show me all available document corpora',
    description: 'View available data sources',
  },
  {
    icon: <FileText className="w-5 h-5" />,
    title: 'Document Search',
    text: 'Can you help me find documents about compliance procedures?',
    description: 'Search for specific topics',
  },
  {
    icon: <MessageCircle className="w-5 h-5" />,
    title: 'Ask Questions',
    text: 'How do I process a customer refund request?',
    description: 'Get specific answers',
  },
];

export const WelcomeMessage: React.FC<WelcomeMessageProps> = ({ onSuggestionClick }) => {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-4xl w-full text-center space-y-8">
        {/* Welcome header */}
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-full mb-6">
            <MessageCircle className="w-8 h-8 text-white" />
          </div>
          
          <h1 className="text-3xl font-bold text-text-primary">
            Welcome to RAG Chat v2
          </h1>
          
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Your intelligent document assistant powered by Retrieval Augmented Generation. 
            Ask questions about your documents and get accurate, contextual answers.
          </p>
        </div>

        {/* Feature highlights */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => onSuggestionClick(suggestion.text)}
              className="group p-6 bg-background-secondary hover:bg-background-tertiary rounded-lg transition-all duration-200 hover:scale-105 text-left"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="text-primary-400 group-hover:text-primary-300 transition-colors">
                  {suggestion.icon}
                </div>
                <h3 className="font-medium text-text-primary">
                  {suggestion.title}
                </h3>
              </div>
              
              <p className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">
                {suggestion.description}
              </p>
              
              <div className="mt-3 text-xs text-primary-400 group-hover:text-primary-300 transition-colors">
                "{suggestion.text}"
              </div>
            </button>
          ))}
        </div>

        {/* Tips */}
        <div className="bg-background-secondary rounded-lg p-6 max-w-2xl mx-auto">
          <h3 className="font-medium text-text-primary mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Quick Tips
          </h3>
          <ul className="text-sm text-text-secondary space-y-2 text-left">
            <li>• Ask specific questions about your documents for the best results</li>
            <li>• Use natural language - no need for special commands</li>
            <li>• I can search across multiple document corpora simultaneously</li>
            <li>• Press Enter to send, or Shift+Enter for a new line</li>
          </ul>
        </div>
      </div>
    </div>
  );
};