import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { Channel } from '../domain/models/channel.js';
import { Message } from '../domain/models/message.js';
import { User } from '../domain/models/user.js';
import { Reaction } from '../domain/models/reaction.js';

export class SqliteStore {
  private db: import('better-sqlite3').Database;

  constructor(dbPath: string) {
    this.db = new Database(dbPath, { verbose: console.log });
    this.db.pragma('journal_mode = WAL');
  }

  async runMigrations(): Promise<void> {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS channels (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        text TEXT NOT NULL,
        userId TEXT NOT NULL,
        channelId TEXT NOT NULL,
        createdAt DATETIME NOT NULL,
        FOREIGN KEY (userId) REFERENCES users(id),
        FOREIGN KEY (channelId) REFERENCES channels(id)
      );

      CREATE TABLE IF NOT EXISTS reactions (
        id TEXT PRIMARY KEY,
        emoji TEXT NOT NULL,
        userId TEXT NOT NULL,
        messageId TEXT NOT NULL,
        createdAt DATETIME NOT NULL,
        FOREIGN KEY (userId) REFERENCES users(id),
        FOREIGN KEY (messageId) REFERENCES messages(id)
      );
    `);
  }

  async seedInitialData(): Promise<void> {
    // Check if data already exists to prevent re-seeding on every startup
    const userCount = this.db.prepare('SELECT COUNT(*) FROM users').get() as { 'COUNT(*)': number };
    if (userCount['COUNT(*)'] > 0) {
      console.log('Database already seeded.');
      return;
    }

    const user1 = new User({ id: 'user1', name: 'Alice' });
    const user2 = new User({ id: 'user2', name: 'Bob' });
    await this.addUser(user1);
    await this.addUser(user2);

    const channel1 = new Channel({ id: 'channel1', name: 'general' });
    const channel2 = new Channel({ id: 'channel2', name: 'random' });
    await this.addChannel(channel1);
    await this.addChannel(channel2);

    const message1 = new Message({ id: uuidv4(), text: 'Hello everyone!', userId: user1.id, channelId: channel1.id, createdAt: new Date() });
    const message2 = new Message({ id: uuidv4(), text: 'Hi Alice!', userId: user2.id, channelId: channel1.id, createdAt: new Date() });
    await this.addMessage(message1);
    await this.addMessage(message2);

    const reaction1 = new Reaction({ id: uuidv4(), emoji: '👍', userId: user1.id, messageId: message1.id, createdAt: new Date() });
    await this.addReaction(reaction1);
  }

  async getChannels(): Promise<Channel[]> {
    const rows = this.db.prepare('SELECT id, name FROM channels').all() as Channel[];
    return rows.map(row => new Channel(row));
  }

  async getChannelById(id: string): Promise<Channel | undefined> {
    const row = this.db.prepare('SELECT id, name FROM channels WHERE id = ?').get(id) as Channel | undefined;
    return row ? new Channel(row) : undefined;
  }

  async addChannel(channel: Channel): Promise<void> {
    this.db.prepare('INSERT INTO channels (id, name) VALUES (?, ?)').run(channel.id, channel.name);
  }

  async getMessagesByChannelId(channelId: string): Promise<Message[]> {
    const rows = this.db.prepare('SELECT id, text, userId, channelId, createdAt FROM messages WHERE channelId = ? ORDER BY createdAt ASC').all(channelId) as Message[];
    return rows.map(row => new Message({ ...row, createdAt: new Date(row.createdAt) }));
  }

  async getMessageById(id: string): Promise<Message | undefined> {
    const row = this.db.prepare('SELECT id, text, userId, channelId, createdAt FROM messages WHERE id = ?').get(id) as Message | undefined;
    return row ? new Message({ ...row, createdAt: new Date(row.createdAt) }) : undefined;
  }

  async addMessage(message: Message): Promise<void> {
    this.db.prepare('INSERT INTO messages (id, text, userId, channelId, createdAt) VALUES (?, ?, ?, ?, ?)').run(message.id, message.text, message.userId, message.channelId, message.createdAt.toISOString());
  }

  async getUserById(id: string): Promise<User | undefined> {
    const row = this.db.prepare('SELECT id, name FROM users WHERE id = ?').get(id) as User | undefined;
    return row ? new User(row) : undefined;
  }

  async addUser(user: User): Promise<void> {
    this.db.prepare('INSERT INTO users (id, name) VALUES (?, ?)').run(user.id, user.name);
  }

  async addReaction(reaction: Reaction): Promise<void> {
    this.db.prepare('INSERT INTO reactions (id, emoji, userId, messageId, createdAt) VALUES (?, ?, ?, ?, ?)').run(reaction.id, reaction.emoji, reaction.userId, reaction.messageId, reaction.createdAt.toISOString());
  }

  async getReactionsByMessageId(messageId: string): Promise<Reaction[]> {
    const rows = this.db.prepare('SELECT id, emoji, userId, messageId, createdAt FROM reactions WHERE messageId = ? ORDER BY createdAt ASC').all(messageId) as Reaction[];
    return rows.map(row => new Reaction({ ...row, createdAt: new Date(row.createdAt) }));
  }

  async removeReaction(reactionId: string): Promise<boolean> {
    const result = this.db.prepare('DELETE FROM reactions WHERE id = ?').run(reactionId);
    return result.changes > 0;
  }

  async close(): Promise<void> {
    this.db.close();
  }
}