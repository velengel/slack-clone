import { v4 as uuidv4 } from 'uuid';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { inMemoryStore } from './data/inMemoryStore.js'; // Use InMemoryStore
import { Message } from './domain/models/message.js';
import { Reaction } from './domain/models/reaction.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173", // Allow frontend origin
    methods: ["GET", "POST", "DELETE"]
  }
});

app.use(express.json());
const port = 3000;

io.on('connection', (socket) => {
  console.log('a user connected');

  socket.on('joinRoom', (room) => {
    socket.join(room);
    console.log(`User joined room: ${room}`);
  });

  socket.on('leaveRoom', (room) => {
    socket.leave(room);
    console.log(`User left room: ${room}`);
  });

  socket.on('disconnect', () => {
    console.log('user disconnected');
  });
});

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.get('/api/channels', (req, res) => {
  res.json(inMemoryStore.getChannels());
});

app.get('/api/channels/:channelId/messages', (req, res) => {
  const { channelId } = req.params;
  const messages = inMemoryStore.getMessagesByChannelId(channelId).map(message => ({
    ...message,
    reactions: inMemoryStore.getReactionsByMessageId(message.id),
  }));
  res.json(messages);
});

app.post('/api/channels/:channelId/messages', (req, res) => {
  const { channelId } = req.params;
  const { text, userId } = req.body;

  if (!text || !userId) {
    return res.status(400).json({ error: 'Message text and userId are required' });
  }

  const channel = inMemoryStore.getChannelById(channelId);
  const user = inMemoryStore.getUserById(userId);

  if (!channel) {
    return res.status(404).json({ error: 'Channel not found' });
  }

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const newMessage = new Message({
    id: uuidv4(),
    text,
    userId,
    channelId,
    createdAt: new Date()
  });
  inMemoryStore.addMessage(newMessage);
  io.to(channelId).emit('newMessage', newMessage); // Emit new message to clients in the channel
  res.status(201).json(newMessage);
});

// Reaction API endpoints
app.post('/api/messages/:messageId/reactions', (req, res) => {
  const { messageId } = req.params;
  const { emoji, userId } = req.body;

  if (!emoji || !userId) {
    return res.status(400).json({ error: 'Emoji and userId are required' });
  }

  const message = inMemoryStore.getMessageById(messageId);
  const user = inMemoryStore.getUserById(userId);

  if (!message) {
    return res.status(404).json({ error: 'Message not found' });
  }

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const newReaction = new Reaction({
    id: uuidv4(),
    emoji,
    userId,
    messageId,
    createdAt: new Date(),
  });
  inMemoryStore.addReaction(newReaction);
  io.to(message.channelId).emit('reactionAdded', newReaction); // Emit reaction added event
  res.status(201).json(newReaction);
});

app.delete('/api/messages/:messageId/reactions/:reactionId', (req, res) => {
  const { messageId, reactionId } = req.params;

  const message = inMemoryStore.getMessageById(messageId);
  if (!message) {
    return res.status(404).json({ error: 'Message not found' });
  }

  const reactionRemoved = inMemoryStore.removeReaction(reactionId);

  if (!reactionRemoved) {
    return res.status(404).json({ error: 'Reaction not found' });
  }

  io.to(message.channelId).emit('reactionRemoved', { messageId, reactionId }); // Emit reaction removed event
  res.status(204).send();
});

if (process.env.NODE_ENV !== 'test') {
  httpServer.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}

export { app };
