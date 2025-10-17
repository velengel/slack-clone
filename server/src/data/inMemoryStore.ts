
import { v4 as uuidv4 } from 'uuid';
import { Channel } from '../domain/models/channel.js';
import { Message } from '../domain/models/message.js';
import { User } from '../domain/models/user.js';
import { Reaction } from '../domain/models/reaction.js';

export class InMemoryStore {
  private channels: Map<string, Channel> = new Map();
  private messages: Map<string, Message> = new Map();
  private users: Map<string, User> = new Map();
  private reactions: Map<string, Reaction> = new Map();

  constructor() {
    this.seed();
  }

  clear() {
    this.channels.clear();
    this.messages.clear();
    this.users.clear();
    this.reactions.clear();
  }

  seed() {
    this.clear(); // Clear before seeding to ensure a clean state
    const user1 = new User({ id: 'user1', name: 'Alice' });
    const user2 = new User({ id: 'user2', name: 'Bob' });
    this.users.set(user1.id, user1);
    this.users.set(user2.id, user2);

    const channel1 = new Channel({ id: 'channel1', name: 'general' });
    const channel2 = new Channel({ id: 'channel2', name: 'random' });
    this.channels.set(channel1.id, channel1);
    this.channels.set(channel2.id, channel2);

    const message1 = new Message({ id: uuidv4(), text: 'Hello everyone!', userId: user1.id, channelId: channel1.id, createdAt: new Date() });
    const message2 = new Message({ id: uuidv4(), text: 'Hi Alice!', userId: user2.id, channelId: channel1.id, createdAt: new Date() });
    this.messages.set(message1.id, message1);
    this.messages.set(message2.id, message2);

    const reaction1 = new Reaction({ id: uuidv4(), emoji: '👍', userId: user1.id, messageId: message1.id, createdAt: new Date() });
    this.reactions.set(reaction1.id, reaction1);
  }

  getChannels(): Channel[] {
    return Array.from(this.channels.values());
  }

  getChannelById(id: string): Channel | undefined {
    return this.channels.get(id);
  }

  addChannel(channel: Channel): void {
    this.channels.set(channel.id, channel);
  }

  getMessagesByChannelId(channelId: string): Message[] {
    return Array.from(this.messages.values()).filter(msg => msg.channelId === channelId);
  }

  addMessage(message: Message): void {
    this.messages.set(message.id, message);
  }

  getMessageById(id: string): Message | undefined {
    return this.messages.get(id);
  }

  getUserById(id: string): User | undefined {
    return this.users.get(id);
  }

  addUser(user: User): void {
    this.users.set(user.id, user);
  }

  addReaction(reaction: Reaction): void {
    this.reactions.set(reaction.id, reaction);
  }

  getReactionsByMessageId(messageId: string): Reaction[] {
    return Array.from(this.reactions.values()).filter(reaction => reaction.messageId === messageId);
  }

  removeReaction(reactionId: string): boolean {
    return this.reactions.delete(reactionId);
  }
}

export const inMemoryStore = new InMemoryStore();
