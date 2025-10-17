type ChannelProps = {
  id: string;
  name: string;
};

export class Channel {
  public readonly id: string;
  public readonly name: string;

  constructor(props: ChannelProps) {
    if (!props.name || props.name.trim().length === 0) {
      throw new Error('Channel name cannot be empty.');
    }
    this.id = props.id;
    this.name = props.name;
  }
}
