import { describe, it, expect } from 'vitest';
import { User } from './user.js';

describe('User Model', () => {
  it('should create a user with the correct properties', () => {
    const userData = {
      id: 'user1',
      name: 'John Doe',
    };
    const user = new User(userData);

    expect(user.id).toBe('user1');
    expect(user.name).toBe('John Doe');
  });

  it('should throw an error if name is empty', () => {
    const userData = {
      id: 'user2',
      name: '  ', // Empty name with whitespace
    };
    expect(() => new User(userData)).toThrow('User name cannot be empty.');
  });
});
