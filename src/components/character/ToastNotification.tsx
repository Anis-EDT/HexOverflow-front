// src/components/character/ToastNotification.tsx
import React from 'react';
import { CheckCircle, AlertCircle, Zap, X } from 'lucide-react';

interface ToastNotificationProps {
  message: string; // Format: "type:message"
  onClose: () => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({ message, onClose }) => {
  const [type, content] = message.split(':');
  
  const getToastStyle = () => {
    switch (type) {
      case 'success':
        return 'bg-green-500/90 border-green-400 text-white';
      case 'error':
        return 'bg-red-500/90 border-red-400 text-white';
      case 'hex':
        return 'bg-purple-500/90 border-purple-400 text-white';
      default:
        return 'bg-slate-500/90 border-slate-400 text-white';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4" />;
      case 'error':
        return <AlertCircle className="h-4 w-4" />;
      case 'hex':
        return <Zap className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-2">
      <div className={`px-4 py-3 rounded-lg shadow-lg border flex items-center space-x-2 max-w-sm ${getToastStyle()}`}>
        {getIcon()}
        <span className="text-sm font-medium flex-1">{content}</span>
        <button 
          onClick={onClose} 
          className="ml-2 hover:bg-white/10 rounded p-0.5 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};