type Props = {
  names: string[];
};

export function TypingIndicator({ names }: Props) {
  let text = "";

  if (names.length === 1) {
    text = `${names[0]} is typing...`;
  } else if (names.length === 2) {
    text = `${names[0]} and ${names[1]} are typing...`;
  } else if (names.length > 2) {
    text = "Several people are typing...";
  }

  return (
    <div className="h-5 px-4 text-xs text-muted-foreground" aria-live="polite">
      {text}
    </div>
  );
}