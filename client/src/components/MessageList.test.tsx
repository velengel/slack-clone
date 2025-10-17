import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import MessageList from './MessageList';

describe('MessageList', () => {
  it('renders a list of messages', () => {
    const messages = [
      { id: '1', text: 'Hello', userId: 'user1', channelId: 'channel1', createdAt: new Date() },
      { id: '2', text: 'Hi there', userId: 'user2', channelId: 'channel1', createdAt: new Date() },
    ];
    render(<MessageList messages={messages} />);

    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('Hi there')).toBeInTheDocument();
  });

  it('renders no messages when the list is empty', () => {
    render(<MessageList messages={[]} />);
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });
});