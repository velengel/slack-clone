import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { app } from '../../src/index.js'; // Import the actual app

describe('GET /api/channels', () => {
  it('should return an empty array if no channels exist', async () => {
    const res = await request(app).get('/api/channels');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual([]);
  });
});
