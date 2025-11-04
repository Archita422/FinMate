import { AuthProvider, useAuth } from './contexts/AuthContext';
import { RiskProfileProvider, useRiskProfile } from './contexts/RiskProfileContext';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import RiskAppetiteForm from './components/RiskAppetiteForm';

function AppContent() {
  const { user, loading } = useAuth();
  const { hasRiskProfile, loading: riskProfileLoading } = useRiskProfile();

  if (loading || riskProfileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F5F5F5' }}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4" style={{ borderColor: '#007C5C', borderTopColor: 'transparent' }} />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  // If user is logged in but doesn't have a risk profile, show the risk appetite form for new users
  if (!hasRiskProfile) {
    return <RiskAppetiteForm isUpdate={false} onComplete={() => window.location.reload()} />;
  }

  return <Dashboard />;
}

function App() {
  return (
    <AuthProvider>
      <RiskProfileProvider>
        <AppContent />
      </RiskProfileProvider>
    </AuthProvider>
  );
}

export default App;
