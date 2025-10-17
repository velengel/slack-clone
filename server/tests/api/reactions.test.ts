import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest';
import { app } from '../../src/index';
import { inMemoryStore } from '../../src/data/inMemoryStore';
import { v4 as uuidv4 } from 'uuid';
import { Message } from '../../src/domain/models/message';
import { User } from '../../src/domain/models/user';
import { Channel } from '../../src/domain/models/channel';

describe('Reactions API', () => {
  let testMessageId: string;
  let testUserId: string;
  let testChannelId: string;

  beforeEach(() => {
    inMemoryStore.clear();
    inMemoryStore.seed();

    // Ensure we have a message and user to react to/with
    const user = new User({ id: uuidv4(), name: 'TestUser' });
    inMemoryStore.addUser(user);
    testUserId = user.id;

    const channel = new Channel({ id: uuidv4(), name: 'TestChannel' });
    inMemoryStore.addChannel(channel);
    testChannelId = channel.id;

    const message = new Message({
      id: uuidv4(),
      text: 'Hello from test message',
      userId: testUserId,
      channelId: testChannelId,
      createdAt: new Date(),
    });
    inMemoryStore.addMessage(message);
    testMessageId = message.id;
  });

  describe('POST /api/messages/:messageId/reactions', () => {
    it('should add a reaction to a message', async () => {
      const reactionData = {
        emoji: '👍',
        userId: testUserId,
      };

      const res = await request(app)
        .post(`/api/messages/${testMessageId}/reactions`)
        .send(reactionData);

      expect(res.statusCode).toEqual(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.emoji).toEqual(reactionData.emoji);
      expect(res.body.userId).toEqual(reactionData.userId);
      expect(res.body.messageId).toEqual(testMessageId);

      const reactions = inMemoryStore.getReactionsByMessageId(testMessageId);
      expect(reactions).toHaveLength(1);
      expect(reactions[0].emoji).toEqual(reactionData.emoji);
    });

    it('should return 400 if emoji is missing', async () => {
      const reactionData = {
        userId: testUserId,
      };

      const res = await request(app)
        .post(`/api/messages/${testMessageId}/reactions`)
        .send(reactionData);

      expect(res.statusCode).toEqual(400);
      expect(res.body).toEqual({ error: 'Emoji and userId are required' });
    });

    it('should return 400 if userId is missing', async () => {
      const reactionData = {
        emoji: '👍',
      };

      const res = await request(app)
        .post(`/api/messages/${testMessageId}/reactions`)
        .send(reactionData);

      expect(res.statusCode).toEqual(400);
      expect(res.body).toEqual({ error: 'Emoji and userId are required' });
    });

    it('should return 404 if message does not exist', async () => {
      const nonexistentMessageId = uuidv4();
      const reactionData = {
        emoji: '👍',
        userId: testUserId,
      };

      const res = await request(app)
        .post(`/api/messages/${nonexistentMessageId}/reactions`)
        .send(reactionData);

      expect(res.statusCode).toEqual(404);
      expect(res.body).toEqual({ error: 'Message not found' });
    });

    it('should return 404 if user does not exist', async () => {
      const nonexistentUserId = uuidv4();
      const reactionData = {
        emoji: '👍',
        userId: nonexistentUserId,
      };

      const res = await request(app)
        .post(`/api/messages/${testMessageId}/reactions`)
        .send(reactionData);

      expect(res.statusCode).toEqual(404);
      expect(res.body).toEqual({ error: 'User not found' });
    });
  });

  describe('DELETE /api/messages/:messageId/reactions/:reactionId', () => {
    it('should remove a reaction from a message', async () => {
      const reactionData = {
        emoji: '👍',
        userId: testUserId,
      };

      // First, add a reaction
      const postRes = await request(app)
        .post(`/api/messages/${testMessageId}/reactions`)
        .send(reactionData);

      expect(postRes.statusCode).toEqual(201);
      const reactionId = postRes.body.id;

      // Then, delete it
      const deleteRes = await request(app).delete(`/api/messages/${testMessageId}/reactions/${reactionId}`);

      expect(deleteRes.statusCode).toEqual(204); // No Content

      const reactions = inMemoryStore.getReactionsByMessageId(testMessageId);
      expect(reactions).toHaveLength(0);
    });

    it('should return 404 if reaction does not exist', async () => {
      const nonexistentReactionId = uuidv4();
      const deleteRes = await request(app).delete(`/api/messages/${testMessageId}/reactions/${nonexistentReactionId}`);

      expect(deleteRes.statusCode).toEqual(404);
      expect(deleteRes.body).toEqual({ error: 'Reaction not found' });
    });

    it('should return 404 if message does not exist', async () => {
      const nonexistentMessageId = uuidv4();
      const reactionId = uuidv4(); // Dummy reaction ID
      const deleteRes = await request(app).delete(`/api/messages/${nonexistentMessageId}/reactions/${reactionId}`);

      expect(deleteRes.statusCode).toEqual(404);
      expect(deleteRes.body).toEqual({ error: 'Message not found' });
    });
  });
});