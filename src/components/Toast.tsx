interface Props {
  msg: string | null;
}

export default function Toast({ msg }: Props) {
  return (
    <div className={`toast${msg ? ' show' : ''}`} role="status">
      {msg || ''}
    </div>
  );
}
