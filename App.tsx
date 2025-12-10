import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { VideoProvider } from './contexts/VideoContext';
import { Layout } from './components/Layout';
import { Generator } from './pages/Generator';
import { History } from './pages/History';
import { Admin } from './pages/Admin';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <VideoProvider>
        <HashRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Generator />} />
              <Route path="/history" element={<History />} />
              <Route path="/admin" element={<Admin />} />
            </Routes>
          </Layout>
        </HashRouter>
      </VideoProvider>
    </AuthProvider>
  );
};

export default App;