import React from 'react';

interface LoadingPopupProps {
  isVisible: boolean;
  message?: string;
}

const LoadingPopup: React.FC<LoadingPopupProps> = ({ 
  isVisible, 
  message = "Carregando..." 
}) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-sm w-full mx-4 shadow-xl">
        <div className="flex flex-col items-center">
          {/* Spinner */}
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          
          {/* Message */}
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            {message}
          </h3>
          
          {/* Subtitle */}
          <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
            Por favor, aguarde...
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoadingPopup;
