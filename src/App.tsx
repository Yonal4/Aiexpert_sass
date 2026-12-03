import { useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AIWorkspacePage } from './pages/AIWorkspacePage';
import { AuthRouter } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import {
  ActivityPage,
  AgentsPage,
  AnalyticsPage,
  ApprovalsPage,
  CompanyWorkspacePage,
  DocumentsPage,
  HelpPage,
  IntegrationsPage,
  KnowledgePage,
  NotFoundPage,
  SettingsPage,
  TeamPage,
  WorkflowsPage,
} from './pages/FoundationPages';
import { RouteId } from './types';

const VALID_ROUTES = new Set<RouteId>([
  'dashboard',
  'ai-workspace',
  'company-workspace',
  'agents',
  'knowledge',
  'documents',
  'workflows',
  'approvals',
  'activity',
  'analytics',
  'integrations',
  'team',
  'settings',
  'help',
]);

const AUTH_HASHES = new Set([
  'login',
  'signup',
  'forgot-password',
  'reset-password',
  'verify-email',
  'session-expired',
]);

const HASH_ALIASES: Record<string, RouteId> = {
  home: 'dashboard',
  chat: 'ai-workspace',
  workspace: 'company-workspace',
};

function getRouteFromHash(): RouteId | null {
  const rawHash = window.location.hash.replace(/^#/, '');
  if (!rawHash || AUTH_HASHES.has(rawHash)) return 'dashboard';
  const mapped = HASH_ALIASES[rawHash] ?? (rawHash as RouteId);
  return VALID_ROUTES.has(mapped) ? mapped : null;
}

function AuthenticatedApp() {
  const { authStatus } = useAuth();
  const [route, setRoute] = useState<RouteId | null>(() => getRouteFromHash());
  const activeWorkspace = '';

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getRouteFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (authStatus !== 'authenticated') {
    return <AuthRouter />;
  }

  const navigate = (nextRoute: RouteId) => {
    window.location.hash = nextRoute;
    setRoute(nextRoute);
  };

  const activeNavRoute: RouteId = route ?? 'dashboard';

  const renderPage = () => {
    switch (route) {
      case 'dashboard':
        return <DashboardPage onNavigate={navigate} />;
      case 'ai-workspace':
        return <AIWorkspacePage />;
      case 'company-workspace':
        return <CompanyWorkspacePage activeWorkspace={activeWorkspace} />;
      case 'agents':
        return <AgentsPage />;
      case 'knowledge':
        return <KnowledgePage />;
      case 'documents':
        return <DocumentsPage />;
      case 'workflows':
        return <WorkflowsPage />;
      case 'approvals':
        return <ApprovalsPage />;
      case 'activity':
        return <ActivityPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'integrations':
        return <IntegrationsPage />;
      case 'team':
        return <TeamPage />;
      case 'settings':
        return <SettingsPage activeWorkspace={activeWorkspace} />;
      case 'help':
        return <HelpPage />;
      default:
        return <NotFoundPage onNavigate={navigate} />;
    }
  };

  return (
    <AppShell
      currentRoute={activeNavRoute}
      activeWorkspace={activeWorkspace}
      onNavigate={navigate}
    >
      {renderPage()}
    </AppShell>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AuthenticatedApp />
    </AuthProvider>
  );
}
