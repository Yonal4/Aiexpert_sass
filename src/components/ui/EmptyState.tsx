import React from 'react';
import { Button } from './Button';
import { GlassCard } from './GlassCard';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <GlassCard variant="empty">
      {icon && (
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            background: 'rgba(112, 71, 245, 0.1)',
            color: 'var(--p)',
            display: 'grid',
            placeItems: 'center',
            margin: '0 auto 14px',
          }}
        >
          {icon}
        </div>
      )}
      <h2 className="sos-h2" style={{ color: 'var(--t)' }}>
        {title}
      </h2>
      <p className="sub" style={{ margin: '6px auto 0', maxWidth: 380 }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <div style={{ marginTop: 16 }}>
          <Button onClick={onAction}>{actionLabel}</Button>
        </div>
      )}
    </GlassCard>
  );
}
