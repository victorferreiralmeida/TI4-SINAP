import React, { useState, useEffect } from 'react';

interface PageLoadingProps {
  children: React.ReactNode;
  delay?: number;
}

const PageLoading: React.FC<PageLoadingProps> = ({ children, delay = 1000 }) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white dark:bg-gray-900">
        <div className="text-center">
          {/* Logo ou ícone da aplicação */}
          {/* <div className="mb-8">
            <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <svg 
                className="h-8 w-8 text-primary animate-pulse" 
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
            </div>
          </div> */}
          
          {/* Spinner */}
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          
          {/* Texto */}
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Sinap
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Carregando página...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default PageLoading;
