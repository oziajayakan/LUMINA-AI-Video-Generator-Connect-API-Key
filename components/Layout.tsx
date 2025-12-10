import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useVideo } from '../contexts/VideoContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, hasApiKey } = useAuth();
  const { queue } = useVideo();

  const activeClass = "text-brand-accent bg-brand-800 px-3 py-2 rounded-md text-sm font-medium";
  const inactiveClass = "text-brand-300 hover:bg-brand-800 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors";

  return (
    <div className="min-h-screen bg-brand-900 flex flex-col">
      <nav className="bg-brand-900 border-b border-brand-700 sticky top-0 z-50 backdrop-blur-sm bg-opacity-80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 text-brand-accent font-bold text-2xl tracking-tighter">
                LUMINA
              </div>
              <div className="hidden md:block">
                <div className="ml-10 flex items-baseline space-x-4">
                  <NavLink to="/" className={({isActive}) => isActive ? activeClass : inactiveClass}>
                    Create
                  </NavLink>
                  <NavLink to="/history" className={({isActive}) => isActive ? activeClass : inactiveClass}>
                    Gallery
                  </NavLink>
                  <NavLink to="/admin" className={({isActive}) => isActive ? activeClass : inactiveClass}>
                    Admin Panel
                  </NavLink>
                </div>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="ml-4 flex items-center md:ml-6 gap-4">
                {hasApiKey ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    API Connected
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    No API Key
                  </span>
                )}
                
                <div className="text-gray-300 text-sm">
                  Credits: <span className="font-bold text-brand-accent">{user?.credits || 0}</span>
                </div>
                
                {queue.length > 0 && (
                   <div className="flex items-center text-brand-400 text-xs animate-pulse">
                     <span className="w-2 h-2 bg-brand-accent rounded-full mr-2"></span>
                     Processing {queue.length} item(s)
                   </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      <footer className="bg-brand-900 border-t border-brand-800 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-brand-500 text-sm">
          &copy; {new Date().getFullYear()} Lumina AI. Powered by Gemini Veo.
        </div>
      </footer>
    </div>
  );
};