import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  FileUp,
  HelpCircle,
  Link2,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { RouteId, type UserSessionView } from '../types';
import {
  Button,
  EmptyState,
  GlassCard,
  PageHeader,
  SkeletonCard,
  StatusTag,
} from '../components/ui';

export function CompanyWorkspacePage({ activeWorkspace }: { activeWorkspace: string }) {
  return (
    <div>
      <PageHeader
        title="Company Workspace"
        subtitle={
          activeWorkspace
            ? `Everything ${activeWorkspace} is working on.`
            : 'Shared department queues and operations.'
        }
      />
      <EmptyState
        icon={<Building2 size={20} />}
        title="No workspace items yet"
        description="Real tasks and department queues will appear here once an organization is created."
      />
    </div>
  );
}

export function AgentsPage() {
  const [loadingPreview, setLoadingPreview] = useState(false);

  return (
    <div>
      <PageHeader
        title="AI Agents"
        subtitle="Specialists that work across your tools."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLoadingPreview((prev) => !prev)}
          >
            {loadingPreview ? 'Show empty state' : 'Preview loading'}
          </Button>
        }
      />
      {loadingPreview ? (
        <div className="cards">
          <SkeletonCard lines={3} />
          <SkeletonCard lines={3} />
        </div>
      ) : (
        <EmptyState
          icon={<Sparkles size={20} />}
          title="No AI agents configured"
          description="Specialist agents will appear here once configured for your organization."
        />
      )}
    </div>
  );
}

export function KnowledgePage() {
  return (
    <div>
      <PageHeader
        title="Knowledge Hub"
        subtitle="Documents your agents can learn from."
      />
      <EmptyState
        icon={<BookOpen size={20} />}
        title="No documents in Knowledge Hub"
        description="Uploaded company policies, SOPs, and reference documents will appear here."
      />
    </div>
  );
}

export function DocumentsPage() {
  return (
    <div>
      <PageHeader
        title="Documents"
        subtitle="Upload files to extract, check and verify."
      />
      <EmptyState
        icon={<FileUp size={20} />}
        title="No documents uploaded yet"
        description="Document upload and automated verification will appear here once document processing is connected."
      />
    </div>
  );
}

export function WorkflowsPage() {
  return (
    <div>
      <PageHeader title="Workflows" subtitle="Build automations visually." />
      <EmptyState
        icon={<ArrowLeftRight size={20} />}
        title="No workflows created yet"
        description="Your automated multi-step business workflows will appear here."
      />
    </div>
  );
}

export function ApprovalsPage() {
  return (
    <div>
      <PageHeader
        title="Approvals"
        subtitle="Review what agents need your sign-off on."
      />
      <EmptyState
        icon={<CheckCircle2 size={20} />}
        title="No pending approvals"
        description="Sensitive decisions sent by AI specialists for human review will appear here."
      />
    </div>
  );
}

export function ActivityPage() {
  return (
    <div>
      <PageHeader
        title="Activity"
        subtitle="A timeline of everything your agents did."
      />
      <EmptyState
        icon={<Activity size={20} />}
        title="No activity recorded yet"
        description="Real events across your workspace will appear here."
      />
    </div>
  );
}

export function AnalyticsPage() {
  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="How AI is saving your team time."
      />
      <EmptyState
        icon={<BarChart3 size={20} />}
        title="No analytics data yet"
        description="Operational metrics will populate as real tasks are processed."
      />
    </div>
  );
}

export function IntegrationsPage() {
  return (
    <div>
      <PageHeader
        title="Integrations"
        subtitle="Connect the tools your team already uses."
      />
      <EmptyState
        icon={<Link2 size={20} />}
        title="No integrations connected"
        description="Connected business tools and OAuth integrations will appear here."
      />
    </div>
  );
}

export function TeamPage() {
  return (
    <div>
      <PageHeader
        title="Team"
        subtitle="Manage who can use Specialist OS."
      />
      <EmptyState
        icon={<Users size={20} />}
        title="No team members yet"
        description="Organization members and roles will appear here once authentication and organizations are enabled."
      />
    </div>
  );
}

export function SettingsPage({ activeWorkspace }: { activeWorkspace: string }) {
  return <AccountSettingsContent activeWorkspace={activeWorkspace} />;
}

function AccountSettingsContent({ activeWorkspace }: { activeWorkspace: string }) {
  const { user, listSessions, revokeSession, logout, isActionLoading } = useAuth();
  const [sessions, setSessions] = useState<UserSessionView[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const loadSessions = async () => {
    setLoadingSessions(true);
    setSessionsError(null);
    try {
      const items = await listSessions();
      setSessions(items);
    } catch (err) {
      setSessionsError(
        err instanceof Error ? err.message : 'Unable to load active sessions.'
      );
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    void loadSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRevoke = async (targetId: string) => {
    setRevokingId(targetId);
    setSessionsError(null);
    try {
      await revokeSession(targetId);
      setSessions((prev) =>
        prev.map((s) => (s.id === targetId ? { ...s, status: 'revoked' } : s))
      );
    } catch (err) {
      setSessionsError(
        err instanceof Error ? err.message : 'Failed to revoke session.'
      );
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Account security, active sessions, and workspace preferences."
        actions={
          <Button
            variant="outline"
            size="sm"
            loading={isActionLoading}
            onClick={() => void logout()}
          >
            Sign out
          </Button>
        }
      />

      <div className="stack" style={{ maxWidth: 720 }}>
        <GlassCard>
          <div className="ch">
            <h2 className="sos-h2">Account</h2>
            <StatusTag
              status={user?.emailVerified ? 'ok' : 'wa'}
              label={user?.emailVerified ? 'Email verified' : 'Verification pending'}
            />
          </div>
          <div className="row">
            <span>Full name</span>
            <small>{user?.displayName || 'Not set'}</small>
          </div>
          <div className="row">
            <span>Email address</span>
            <small>{user?.email || 'Not set'}</small>
          </div>
          <div className="row">
            <span>Sign-in method</span>
            <small>
              {user?.authProvider === 'google.com' ? 'Google' : 'Email & password'}
            </small>
          </div>
          <div className="row">
            <span>Active organization</span>
            <small>{activeWorkspace || 'Not created yet'}</small>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="ch">
            <h2 className="sos-h2">Active sessions</h2>
            <button
              type="button"
              onClick={() => void loadSessions()}
              disabled={loadingSessions}
            >
              {loadingSessions ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>

          {sessionsError && (
            <p style={{ color: '#b91c1c', fontSize: 13, margin: '0 0 12px' }}>
              {sessionsError}
            </p>
          )}

          {loadingSessions ? (
            <SkeletonCard lines={3} />
          ) : sessions.length === 0 ? (
            <p className="sub" style={{ margin: 0 }}>
              No active sessions recorded.
            </p>
          ) : (
            <div>
              {sessions.map((session) => (
                <div key={session.id} className="row">
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{session.deviceLabel}</span>
                      {session.isCurrent && (
                        <StatusTag status="ok" label="Current device" />
                      )}
                      {session.status !== 'active' && (
                        <StatusTag
                          status={session.status === 'expired' ? 'wa' : 'off'}
                          label={session.status === 'expired' ? 'Expired' : 'Revoked'}
                        />
                      )}
                    </div>
                    <small style={{ display: 'block', marginTop: 2 }}>
                      Started {new Date(session.createdAt).toLocaleString()} · Expires{' '}
                      {new Date(session.expiresAt).toLocaleString()}
                    </small>
                  </div>

                  {session.status === 'active' && (
                    <Button
                      variant="outline"
                      size="sm"
                      loading={revokingId === session.id}
                      onClick={() => void handleRevoke(session.id)}
                    >
                      {session.isCurrent ? 'Sign out' : 'Revoke'}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}

export function HelpPage() {
  return (
    <div>
      <PageHeader
        title="Help center"
        subtitle="Find answers or contact support."
      />
      <EmptyState
        icon={<HelpCircle size={20} />}
        title="No help articles published yet"
        description="Documentation and workspace guides will appear here."
      />
    </div>
  );
}

export function NotFoundPage({ onNavigate }: { onNavigate: (route: RouteId) => void }) {
  return (
    <EmptyState
      title="Page not found"
      description="Check the link, or return to your Specialist OS dashboard."
      actionLabel="Go to Dashboard"
      onAction={() => onNavigate('dashboard')}
    />
  );
}
