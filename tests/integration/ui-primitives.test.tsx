import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusBadge } from '@/components/ui/status-badge';

describe('EmptyState', () => {
  it('renders a title and optional description', () => {
    render(<EmptyState title="No receipts yet" description="Verified payments appear here." />);
    expect(screen.getByRole('heading', { name: 'No receipts yet' })).toBeInTheDocument();
    expect(screen.getByText('Verified payments appear here.')).toBeInTheDocument();
  });
});

describe('StatusBadge', () => {
  it('renders a human-readable label for a known status', () => {
    render(<StatusBadge status="ready_for_collection" />);
    expect(screen.getByText('Ready For Collection')).toBeInTheDocument();
  });

  it('falls back to a dash for a missing status', () => {
    render(<StatusBadge status={null} />);
    expect(screen.getByText('-')).toBeInTheDocument();
  });

  it('still renders an unknown status rather than hiding it', () => {
    render(<StatusBadge status="custom_state" />);
    expect(screen.getByText('Custom State')).toBeInTheDocument();
  });
});
