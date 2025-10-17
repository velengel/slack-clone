import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest';
import { app } from '../../src/index';
import { inMemoryStore } from '../../src/data/inMemoryStore';

describe('Messages API', () => {
  beforeEach(() => {
    inMemoryStore.clear();
    inMemoryStore.seed();
  });

  describe('GET /api/channels/:channelId/messages', () => {
    it('should return messages for a given channel', async () => {
      const channelId = 'channel1'; // From seeded data
      const res = await request(app).get(`/api/channels/${channelId}/messages`);

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveLength(2); // Two messages seeded for channel1
      expect(res.body[0]).toHaveProperty('id');
      expect(res.body[0]).toHaveProperty('text');
      expect(res.body[0]).toHaveProperty('userId');
      expect(res.body[0]).toHaveProperty('channelId', channelId);
      expect(res.body[0]).toHaveProperty('createdAt');
    });

    it('should return an empty array if channel has no messages', async () => {
      const channelId = 'channel2'; // From seeded data, has no messages
      const res = await request(app).get(`/api/channels/${channelId}/messages`);

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveLength(0);
    });

    it('should return an empty array if channel does not exist', async () => {
      const channelId = 'nonexistent-channel';
      const res = await request(app).get(`/api/channels/${channelId}/messages`);

      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveLength(0);
    });
  });

  describe('POST /api/channels/:channelId/messages', () => {
    it('should create a new message in a channel', async () => {
      const channelId = 'channel1'; // From seeded data
      const messageData = {
        text: 'Hello from test!',
        userId: 'user1', // From seeded data
      };

      const res = await request(app)
        .post(`/api/channels/${channelId}/messages`)
        .send(messageData);

      expect(res.statusCode).toEqual(201); // 201 Created
      expect(res.body).toHaveProperty('id');
      expect(res.body.text).toEqual(messageData.text);
      expect(res.body.userId).toEqual(messageData.userId);
      expect(res.body.channelId).toEqual(channelId);
      expect(res.body).toHaveProperty('createdAt');

      // Verify message was added to the store
      const messagesInChannel = inMemoryStore.getMessagesByChannelId(channelId);
      expect(messagesInChannel).toHaveLength(3); // 2 seeded + 1 new
      expect(messagesInChannel.some(msg => msg.text === messageData.text)).toBe(true);
    });

    it('should return 400 if text is missing', async () => {
      const channelId = 'channel1';
      const messageData = {
        userId: 'user1',
      };

      const res = await request(app)
        .post(`/api/channels/${channelId}/messages`)
        .send(messageData);

      expect(res.statusCode).toEqual(400);
      expect(res.body).toEqual({ error: 'Message text and userId are required' });
    });

    it('should return 400 if userId is missing', async () => {
      const channelId = 'channel1';
      const messageData = {
        text: 'Hello from test!',
      };

      const res = await request(app)
        .post(`/api/channels/${channelId}/messages`)
        .send(messageData);

      expect(res.statusCode).toEqual(400);
      expect(res.body).toEqual({ error: 'Message text and userId are required' });
    });

    it('should return 404 if channel does not exist', async () => {
      const channelId = 'nonexistent-channel';
      const messageData = {
        text: 'Hello from test!',
        userId: 'user1',
      };

      const res = await request(app)
        .post(`/api/channels/${channelId}/messages`)
        .send(messageData);

      expect(res.statusCode).toEqual(404);
      expect(res.body).toEqual({ error: 'Channel not found' });
    });

    it('should return 404 if user does not exist', async () => {
      const channelId = 'channel1';
      const messageData = {
        text: 'Hello from test!',
        userId: 'nonexistent-user',
      };

      const res = await request(app)
        .post(`/api/channels/${channelId}/messages`)
        .send(messageData);

      expect(res.statusCode).toEqual(404);
      expect(res.body).toEqual({ error: 'User not found' });
    });
  });
});
