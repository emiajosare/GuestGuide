
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  onBack?: () => void;
  showTabs?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, title, onBack }) => {
  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto bg-white shadow-xl relative">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-sky-600 text-white p-4 shadow-md flex items-center h-16">
        {onBack && (
          <button onClick={onBack} className="mr-4 p-2 -ml-2 hover:bg-sky-700 rounded-full transition-colors">
            <i className="fa-solid fa-chevron-left text-xl"></i>
          </button>
        )}
        <h1 className="font-bold text-lg truncate flex-1">{title || 'GuestGuide'}</h1>
        <div className="w-8"></div> {/* Spacer for symmetry */}
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-gray-50">
        {children}
      </main>

      {/* Optional Footer/Copyright */}
      <footer className="p-4 text-center text-xs text-gray-400 bg-gray-50 safe-bottom">
        &copy; 2024 GuestGuide - Todos los derechos reservados
      </footer>
    </div>
  );
};

export default Layout;
