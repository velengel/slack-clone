import React from 'react';

interface Channel {
  id: string;
  name: string;
}

interface ChannelListProps {
  channels: Channel[];
  onSelectChannel: (channelId: string) => void;
}

const ChannelList: React.FC<ChannelListProps> = ({ channels, onSelectChannel }) => {
  return (
    <nav className="channel-list">
      <h2>Channels</h2>
      <ul>
        {channels.map((channel) => (
          <li key={channel.id}>
            <a href="#" onClick={(e) => {
              e.preventDefault();
              onSelectChannel(channel.id);
            }}>{channel.name}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default ChannelList;