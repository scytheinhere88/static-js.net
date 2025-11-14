import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Domains from './pages/Domains';
import ManageDomain from './pages/ManageDomain';
import Monitoring from './pages/Monitoring';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);

  const handleManageDomain = (domainId: string) => {
    setSelectedDomainId(domainId);
    setCurrentPage('manage-domain');
  };

  const handleBackToDomains = () => {
    setSelectedDomainId(null);
    setCurrentPage('domains');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-cyan-400 text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {currentPage === 'dashboard' && <Dashboard />}
      {currentPage === 'domains' && <Domains onManage={handleManageDomain} />}
      {currentPage === 'manage-domain' && selectedDomainId && (
        <ManageDomain domainId={selectedDomainId} onBack={handleBackToDomains} />
      )}
      {currentPage === 'monitoring' && <Monitoring />}
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
