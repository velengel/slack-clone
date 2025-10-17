import { describe, it, expect } from 'vitest';
import { Channel } from './channel.js';

describe('Channel Model', () => {
  it('should create a channel with the correct properties', () => {
    const channelData = {
      id: 'channel1',
      name: 'general',
    };
    const channel = new Channel(channelData);

    expect(channel.id).toBe('channel1');
    expect(channel.name).toBe('general');
  });

  it('should throw an error if name is empty', () => {
    const channelData = {
      id: 'channel2',
      name: '  ', // Empty name with whitespace
    };
    expect(() => new Channel(channelData)).toThrow('Channel name cannot be empty.');
  });
});
