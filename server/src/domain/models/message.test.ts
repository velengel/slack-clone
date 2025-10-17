import { describe, it, expect } from 'vitest';
import { Message } from './message.js';

describe('Message Model', () => {
  it('should create a message with the correct properties', () => {
    const now = new Date();
    const messageData = {
      id: '1',
      text: 'Hello World',
      userId: 'user1',
      channelId: 'channel1',
      createdAt: now,
    };
    const message = new Message(messageData);

    expect(message.id).toBe('1');
    expect(message.text).toBe('Hello World');
    expect(message.userId).toBe('user1');
    expect(message.channelId).toBe('channel1');
    expect(message.createdAt).toBe(now);
  });

  it('should throw an error if text is empty', () => {
    const now = new Date();
    const messageData = {
      id: '2',
      text: '',
      userId: 'user2',
      channelId: 'channel2',
      createdAt: now,
    };
    expect(() => new Message(messageData)).toThrow('Message text cannot be empty.');
  });
});
