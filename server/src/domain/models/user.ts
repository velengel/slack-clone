type UserProps = {
  id: string;
  name: string;
};

export class User {
  public readonly id: string;
  public readonly name: string;

  constructor(props: UserProps) {
    if (!props.name || props.name.trim().length === 0) {
      throw new Error('User name cannot be empty.');
    }
    this.id = props.id;
    this.name = props.name;
  }
}
