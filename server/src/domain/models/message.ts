import { Reaction } from './reaction.js';

type MessageProps = {
  id: string;
  text: string;
  userId: string;
  channelId: string;
  createdAt: Date;
  reactions?: Reaction[]; // Optional reactions property
};

export class Message {
  public readonly id: string;
  public readonly text: string;
  public readonly userId: string;
  public readonly channelId: string;
  public readonly createdAt: Date;
  public readonly reactions?: Reaction[];

  constructor(props: MessageProps) {
    if (!props.text || props.text.trim().length === 0) {
      throw new Error('Message text cannot be empty.');
    }
    this.id = props.id;
    this.text = props.text;
    this.userId = props.userId;
    this.channelId = props.channelId;
    this.createdAt = props.createdAt;
    this.reactions = props.reactions; // Assign reactions
  }
}
