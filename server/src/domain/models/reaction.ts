interface ReactionProps {
  id: string;
  emoji: string;
  userId: string;
  messageId: string;
  createdAt: Date;
}

export class Reaction {
  public readonly id: string;
  public readonly emoji: string;
  public readonly userId: string;
  public readonly messageId: string;
  public readonly createdAt: Date;

  constructor(props: ReactionProps) {
    if (!props.emoji || props.emoji.trim().length === 0) {
      throw new Error('Reaction emoji cannot be empty.');
    }
    if (!props.userId || props.userId.trim().length === 0) {
      throw new Error('Reaction userId cannot be empty.');
    }
    if (!props.messageId || props.messageId.trim().length === 0) {
      throw new Error('Reaction messageId cannot be empty.');
    }
    this.id = props.id;
    this.emoji = props.emoji;
    this.userId = props.userId;
    this.messageId = props.messageId;
    this.createdAt = props.createdAt;
  }
}
