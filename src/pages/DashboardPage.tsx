import { useState } from 'react';
import { QUICK_ACTIONS } from '../config/navigation';
import { useAuth } from '../contexts/AuthContext';
import { RouteId } from '../types';
import {
  Button,
  GlassCard,
  ProgressBar,
  PromptBar,
  StatusPill,
  StatusTag,
} from '../components/ui';

interface DashboardPageProps {
  onNavigate: (route: RouteId) => void;
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState('');
  const firstName = user?.displayName?.trim().split(/\s+/)[0] || '';

  const handleSubmit = () => {
    onNavigate('ai-workspace');
  };

  return (
    <div className="sos-grid">
      <div className="stack">
        <div>
          <StatusPill label="Ready to assist" />
          <h1 className="sos-h1-hero">
            {firstName ? (
              <>
                Welcome back, <em>{firstName}</em>
              </>
            ) : (
              <>
                Welcome to <em>Specialist OS</em>
              </>
            )}
            <span>How can I help you today?</span>
          </h1>
          <p className="sub">Your AI specialist for complex business operations.</p>
        </div>

        <PromptBar
          value={prompt}
          onChange={setPrompt}
          onSubmit={handleSubmit}
          placeholder="Ask anything or upload your documents…"
          ariaLabel="Ask"
          showSparkle
        />

        <div className="chips">
          {QUICK_ACTIONS.map((chip) => (
            <a
              key={chip.route}
              className="glass chip"
              href={`#${chip.route}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(chip.route);
              }}
            >
              <span>{chip.label}</span>
              <span aria-hidden="true">›</span>
            </a>
          ))}
        </div>

        <GlassCard>
          <div className="ch">
            <h2 className="sos-h2">Your AI workspace</h2>
            <StatusTag status="off" label="Idle" />
          </div>
          <p className="sub" style={{ margin: 0 }}>
            No active tasks running yet.
          </p>
        </GlassCard>

        <GlassCard>
          <div className="ch">
            <h2 className="sos-h2">Specialist agents at work</h2>
            <StatusTag status="off" label="0 active" />
          </div>
          <p className="sub" style={{ margin: 0 }}>
            No agents running yet.
          </p>
        </GlassCard>
      </div>

      <div className="stack">
        <GlassCard>
          <div className="ch">
            <h2 className="sos-h2">Connected apps</h2>
            <a
              href="#integrations"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('integrations');
              }}
            >
              Manage ›
            </a>
          </div>
          <p className="sub" style={{ margin: 0 }}>
            No integrations connected yet.
          </p>
        </GlassCard>

        <GlassCard>
          <div className="ch">
            <h2 className="sos-h2">Recent activity</h2>
            <a
              href="#activity"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('activity');
              }}
            >
              View all ›
            </a>
          </div>
          <p className="sub" style={{ margin: 0 }}>
            No recent activity yet.
          </p>
        </GlassCard>

        <GlassCard variant="promo">
          <h2 className="sos-h2">Boost your productivity</h2>
          <p className="sub">Automate repetitive tasks with AI workflows.</p>
          <Button onClick={() => onNavigate('workflows')}>Create workflow</Button>
        </GlassCard>

        <GlassCard>
          <h2 className="sos-h2">Usage this month</h2>
          <p className="sub" style={{ margin: '6px 0 10px' }}>
            0 tasks completed
          </p>
          <ProgressBar percent={0} />
        </GlassCard>
      </div>
    </div>
  );
}
