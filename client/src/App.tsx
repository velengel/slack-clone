import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import ChannelList from './components/ChannelList';
import MessageList from './components/MessageList';
import MessageInput from './components/MessageInput';

interface Channel {
  id: string;
  name: string;
}

interface Message {
  id: string;
  text: string;
  userId: string;
  channelId: string;
  createdAt: Date;
  reactions?: Reaction[];
}

interface Reaction {
  id: string;
  emoji: string;
  userId: string;
  messageId: string;
  createdAt: Date;
}

const socket: Socket = io('http://localhost:3000'); // Connect to your backend Socket.IO server

function App() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  // Fetch channels
  useEffect(() => {
    fetch('/api/channels')
      .then((res) => res.json())
      .then((data: Channel[]) => {
        setChannels(data);
        if (data.length > 0) {
          setSelectedChannelId(data[0].id);
        }
      })
      .catch((error) => console.error('Error fetching channels:', error));
  }, []);

  // Fetch messages for the selected channel and join Socket.IO room
  useEffect(() => {
    if (selectedChannelId) {
      fetch(`/api/channels/${selectedChannelId}/messages`)
        .then((res) => res.json())
        .then((data: Message[]) => setMessages(data))
        .catch((error) => console.error('Error fetching messages:', error));

      // Join Socket.IO room for the selected channel
      socket.emit('joinRoom', selectedChannelId);

      // Listen for new messages
      socket.on('newMessage', (newMessage: Message) => {
        if (newMessage.channelId === selectedChannelId) {
          setMessages((prevMessages) => [...prevMessages, newMessage]);
        }
      });

      socket.on('reactionAdded', (newReaction: Reaction) => {
        setMessages((prevMessages) =>
          prevMessages.map((msg) =>
            msg.id === newReaction.messageId
              ? { ...msg, reactions: [...(msg.reactions || []), newReaction] }
              : msg
          )
        );
      });

      socket.on('reactionRemoved', ({ messageId, reactionId }: { messageId: string; reactionId: string }) => {
        setMessages((prevMessages) =>
          prevMessages.map((msg) =>
            msg.id === messageId
              ? { ...msg, reactions: (msg.reactions || []).filter((r) => r.id !== reactionId) }
              : msg
          )
        );
      });
    }

    // Cleanup: leave previous room and remove listener
    return () => {
      if (selectedChannelId) {
        socket.emit('leaveRoom', selectedChannelId);
        socket.off('newMessage');
        socket.off('reactionAdded');
        socket.off('reactionRemoved');
      }
    };
  }, [selectedChannelId]);

  const handleSendMessage = (text: string) => {
    if (selectedChannelId) {
      const userId = 'user1'; // Assuming 'user1' exists in your backend seed data

      fetch(`/api/channels/${selectedChannelId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, userId }),
      })
        .then((res) => res.json())
        .then((newMessage: Message) => {
          // Message is added to state via Socket.IO listener, no need to set here
        })
        .catch((error) => console.error('Error sending message:', error));
    }
  };

  const handleAddReaction = (messageId: string, emoji: string) => {
    const userId = 'user1'; // Assuming 'user1' exists in your backend seed data

    fetch(`/api/messages/${messageId}/reactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ emoji, userId }),
    })
      .then((res) => res.json())
      .then((newReaction: Reaction) => {
        // Reaction is added to state via Socket.IO listener, no need to set here
      })
      .catch((error) => console.error('Error adding reaction:', error));
  };

  return (
    <div className="App">
      <aside>
        <ChannelList channels={channels} onSelectChannel={setSelectedChannelId} />
      </aside>
      <main>
        {selectedChannelId ? (
          <>
            <MessageList messages={messages} onAddReaction={handleAddReaction} />
            <MessageInput onSendMessage={handleSendMessage} />
          </>
        ) : (
          <p>Select a channel to start chatting.</p>
        )}
      </main>
    </div>
  );
}

export default App;