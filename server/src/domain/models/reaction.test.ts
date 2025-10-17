import { describe, it, expect } from 'vitest';
import { Reaction } from './reaction.js';

describe('Reaction', () => {
  it('should create a reaction with valid properties', () => {
    const reaction = new Reaction({
      id: 'reaction1',
      emoji: '👍',
      userId: 'user1',
      messageId: 'message1',
      createdAt: new Date(),
    });

    expect(reaction.id).toBe('reaction1');
    expect(reaction.emoji).toBe('👍');
    expect(reaction.userId).toBe('user1');
    expect(reaction.messageId).toBe('message1');
    expect(reaction.createdAt).toBeInstanceOf(Date);
  });

  it('should throw an error if emoji is empty', () => {
    expect(() => {
      new Reaction({
        id: 'reaction1',
        emoji: '',
        userId: 'user1',
        messageId: 'message1',
        createdAt: new Date(),
      });
    }).toThrow('Reaction emoji cannot be empty.');
  });

  it('should throw an error if userId is empty', () => {
    expect(() => {
      new Reaction({
        id: 'reaction1',
        emoji: '👍',
        userId: '',
        messageId: 'message1',
        createdAt: new Date(),
      });
    }).toThrow('Reaction userId cannot be empty.');
  });

  it('should throw an error if messageId is empty', () => {
    expect(() => {
      new Reaction({
        id: 'reaction1',
        emoji: '👍',
        userId: 'user1',
        messageId: '',
        createdAt: new Date(),
      });
    }).toThrow('Reaction messageId cannot be empty.');
  });
});