import React, { useRef } from 'react';
import { Paperclip, Sparkles } from 'lucide-react';
import { Button, IconButton } from './Button';

interface PromptBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  showSparkle?: boolean;
  onAttach?: (fileName: string) => void;
}

export function PromptBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Ask anything or upload your documents…',
  ariaLabel = 'Ask',
  showSparkle = false,
  onAttach,
}: PromptBarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(value);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onAttach) {
      onAttach(file.name);
    }
    e.target.value = '';
  };

  return (
    <form className="glass ask" onSubmit={handleFormSubmit}>
      {showSparkle && (
        <Sparkles size={18} style={{ color: 'var(--p)', flexShrink: 0 }} aria-hidden="true" />
      )}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      <input
        ref={fileInputRef}
        type="file"
        style={{ display: 'none' }}
        onChange={handleFileChange}
        aria-hidden="true"
      />
      <IconButton
        aria-label="Attach"
        title="Attach file"
        onClick={() => fileInputRef.current?.click()}
      >
        <Paperclip size={16} />
      </IconButton>
      <Button type="submit">Send</Button>
    </form>
  );
}
