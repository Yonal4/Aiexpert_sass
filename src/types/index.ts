export type RouteId =
  | 'dashboard'
  | 'ai-workspace'
  | 'company-workspace'
  | 'agents'
  | 'knowledge'
  | 'documents'
  | 'workflows'
  | 'approvals'
  | 'activity'
  | 'analytics'
  | 'integrations'
  | 'team'
  | 'settings'
  | 'help';

export type AuthRouteId =
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-email'
  | 'session-expired';

export type AuthStatus =
  | 'loading'
  | 'unauthenticated'
  | 'unverified'
  | 'authenticated'
  | 'session-expired';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
  authProvider: 'password' | 'google.com' | string;
}

export interface UserSessionView {
  id: string;
  deviceLabel: string;
  status: 'active' | 'revoked' | 'expired';
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
  isCurrent?: boolean;
}

export type TagStatus = 'ok' | 'wa' | 'off';

export interface NavItem {
  id: RouteId;
  label: string;
  description: string;
}

export interface AgentItem {
  id: string;
  name: string;
  task: string;
  status: TagStatus;
  homeLabel: string;
  agentsLabel: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  time: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  route: RouteId;
}

export interface IntegrationApp {
  id: string;
  name: string;
  initial: string;
  connected: boolean;
  category: string;
}

export interface WorkspaceTaskCard {
  id: string;
  title: string;
  summary: string;
  status: TagStatus;
  statusLabel: string;
}

export interface ApprovalItem {
  id: string;
  title: string;
  requester: string;
  status: 'pending' | 'approved' | 'declined';
}

export interface KnowledgeDoc {
  id: string;
  name: string;
  updatedAt: string;
  size: string;
}

export interface WorkflowNode {
  id: string;
  type: string;
  detail: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Specialist' | 'Member';
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'ai';
  author?: string;
  status?: TagStatus;
  statusLabel?: string;
  content: string;
  progress?: number;
  sources?: string;
  approvalAction?: {
    id: string;
    status: 'pending' | 'approved' | 'declined';
  };
}
