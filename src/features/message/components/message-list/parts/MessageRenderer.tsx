import { cn } from "@/shared/libs/utils";

interface MessageRendererProps {
  text: string | undefined;
  isBigEmoji?: boolean;
}
const MessageRenderer = ({ text, isBigEmoji = false }: MessageRendererProps) => {
  if (!text) return null;

  if (!text.includes("<img")) {
    return <>{text}</>;
  }

  const renderedParts: React.ReactNode[] = [];

  const emojiRegex =
    /<img[^>]*src="([^"]+)"[^>]*alt="([^"]+)"[^>]*data-emoji-unicode="([^"]+)"[^>]*>/g;

  let lastIndex = 0;
  let match;

  while ((match = emojiRegex.exec(text)) !== null) {
    const [_fullTag, src, alt, unicode] = match;
    const matchIndex = match.index;

    if (matchIndex > lastIndex) {
      const textPart = text.substring(lastIndex, matchIndex);
      renderedParts.push(<span key={`text-${lastIndex}`}>{textPart}</span>);
    }

    renderedParts.push(
      <img
        key={`emoji-${matchIndex}-${unicode}`}
        src={src}
        alt={alt || "emoji"}
        className={cn(
          "inline-block select-none transition-all mx-0.5",
          isBigEmoji ? "w-14 h-14 align-bottom" : "w-5 h-5 align-text-bottom",
        )}
        loading="lazy"
      />,
    );

    lastIndex = emojiRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    const remainingText = text.substring(lastIndex);
    renderedParts.push(<span key={`text-${lastIndex}`}>{remainingText}</span>);
  }

  return <>{renderedParts}</>;
};

export default MessageRenderer;
