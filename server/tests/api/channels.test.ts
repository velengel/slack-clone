import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest';
import { app } from '../../src/index';
import { inMemoryStore } from '../../src/data/inMemoryStore';

describe('GET /api/channels', () => {
  beforeEach(() => {
    inMemoryStore.clear();
    inMemoryStore.seed();
  });

  it('should return a list of channels', async () => {
    const res = await request(app).get('/api/channels');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0]).toHaveProperty('id');
    expect(res.body[0]).toHaveProperty('name');
  });
});
