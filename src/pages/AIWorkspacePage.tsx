import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { EmptyState, PageHeader, PromptBar } from '../components/ui';

export function AIWorkspacePage() {
  const [draft, setDraft] = useState('');

  const handleSend = () => {
    setDraft('');
  };

  return (
    <div>
      <PageHeader title="AI Workspace" subtitle="Ask a specialist anything." />
      <div className="chat">
        <EmptyState
          icon={<MessageSquare size={20} />}
          title="No messages yet"
          description="Real conversations with AI specialists will appear here once AI capabilities are connected."
        />

        <PromptBar
          value={draft}
          onChange={setDraft}
          onSubmit={handleSend}
          placeholder="Message Specialist OS…"
          ariaLabel="Message"
        />
      </div>
    </div>
  );
}
