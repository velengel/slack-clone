import { render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { describe, it, expect, vi } from 'vitest';

describe('App', () => {
  beforeEach(() => {
    // Mock fetch API calls
    vi.spyOn(global, 'fetch').mockImplementation((input) => {
      if (input === '/api/channels') {
        return Promise.resolve({
          json: () => Promise.resolve([
            { id: 'channel1', name: 'general' },
            { id: 'channel2', name: 'random' },
          ]),
        } as Response);
      } else if (input === '/api/channels/channel1/messages') {
        return Promise.resolve({
          json: () => Promise.resolve([
            { id: 'msg1', text: 'Hello', userId: 'user1', channelId: 'channel1', createdAt: new Date() },
          ]),
        } as Response);
      } else if (input === '/api/channels/channel2/messages') {
        return Promise.resolve({
          json: () => Promise.resolve([]),
        } as Response);
      }
      return Promise.reject(new Error('Unhandled fetch request'));
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders ChannelList, MessageList, and MessageInput', async () => {
    render(<App />);

    // Wait for channels to be fetched and rendered
    await waitFor(() => {
      expect(screen.getByText('general')).toBeInTheDocument();
      expect(screen.getByText('random')).toBeInTheDocument();
    });

    // Wait for messages to be fetched and rendered for the default selected channel
    await waitFor(() => {
      expect(screen.getByText('Hello')).toBeInTheDocument();
    });

    // Check for MessageInput
    expect(screen.getByPlaceholderText('Type your message...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument();
  });
});