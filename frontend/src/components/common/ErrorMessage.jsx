import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from '../ui/Button';

const ErrorMessage = ({ message, onRetry, retryLabel = 'Try Again' }) => {
  return (
    <div className="flex flex-col justify-center items-center min-h-[200px] py-8">
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md w-full">
        <div className="flex items-center mb-4">
          <AlertCircle className="w-6 h-6 text-red-600 mr-3" />
          <h3 className="text-lg font-medium text-red-800">Error</h3>
        </div>
        <p className="text-red-700 mb-4">{message}</p>
        {onRetry && (
          <Button
            variant="danger"
            onClick={onRetry}
            className="flex items-center gap-2 px-4 py-2"
          >
            <RefreshCw className="w-4 h-4" />
            {retryLabel}
          </Button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;