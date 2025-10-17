import React from 'react';

interface Reaction {
  id: string;
  emoji: string;
  userId: string;
  messageId: string;
  createdAt: Date;
}

interface Message {
  id: string;
  text: string;
  userId: string;
  channelId: string;
  createdAt: Date;
  reactions?: Reaction[];
}

interface MessageListProps {
  messages: Message[];
  onAddReaction: (messageId: string, emoji: string) => void;
}

const MessageList: React.FC<MessageListProps> = ({ messages, onAddReaction }) => {
  return (
    <div className="message-list">
      <h2>Messages</h2>
      <ul>
        {messages.map((message) => (
          <li key={message.id}>
            <strong>{message.userId}:</strong> {message.text}
            <span> ({new Date(message.createdAt).toLocaleString()})</span>
            <div className="reactions">
              {message.reactions && message.reactions.map((reaction) => (
                <span key={reaction.id} className="reaction-emoji">
                  {reaction.emoji}
                </span>
              ))}
              <button onClick={() => onAddReaction(message.id, '👍')}>👍</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MessageList;