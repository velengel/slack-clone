import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ChannelList from './ChannelList';

describe('ChannelList', () => {
  it('renders a list of channels', () => {
    const channels = [
      { id: '1', name: 'general' },
      { id: '2', name: 'random' },
    ];
    render(<ChannelList channels={channels} />);

    expect(screen.getByText('general')).toBeInTheDocument();
    expect(screen.getByText('random')).toBeInTheDocument();
  });

  it('renders no channels when the list is empty', () => {
    render(<ChannelList channels={[]} />);
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });
});