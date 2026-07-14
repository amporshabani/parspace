import { useActiveAudioStore } from "@/features/message/store/useActiveAudioStore";
import { Button } from "@/shared/components/ui/button";
import { formatTime } from "@/shared/libs/date";
import { cn } from "@/shared/libs/utils";
import { Loader2, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useMemo } from "react";

interface VoiceMessagePlayerProps {
  voiceUrl: string;
  waveform?: number[];
  isOwnMessage?: boolean;
  duration?: number;
}

const VoiceMessagePlayer = ({
  voiceUrl,
  waveform = [],
  isOwnMessage = false,
  duration,
}: VoiceMessagePlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const activeAudioUrl = useActiveAudioStore((state) => state.activeAudioUrl);
  const setActiveAudioUrl = useActiveAudioStore((state) => state.setActiveAudioUrl);

  useEffect(() => {
    if (activeAudioUrl !== voiceUrl && isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    }
  }, [activeAudioUrl, voiceUrl, isPlaying]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      if (activeAudioUrl === voiceUrl) setActiveAudioUrl(null);
    } else {
      setActiveAudioUrl(voiceUrl);

      if (audioRef.current.readyState === 0) {
        setIsLoading(true);
        audioRef.current.load();
      }
      audioRef.current.play().catch(() => setIsLoading(false));
    }
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    const current = audioRef.current.currentTime;
    const duration = audioRef.current.duration || 1;
    setProgress((current / duration) * 100);
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setProgress(0);
    if (audioRef.current) audioRef.current.currentTime = 0;
  };

  const bars = useMemo(() => {
    return waveform.length > 0
      ? waveform
      : Array.from({ length: 28 }, () => Math.floor(Math.random() * 16) + 6);
  }, [waveform]);

  return (
    <div
      className={cn(
        "flex items-center gap-3 p-2  sm:w-full select-none rounded-lg",
        isOwnMessage
          ? "dark:bg-secondary dark:text-secondary-foreground bg-primary text-primary-foreground"
          : "bg-card text-card-foreground/80",
      )}
      style={{ direction: "ltr" }}
    >
      <audio
        ref={audioRef}
        src={voiceUrl}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleAudioEnded}
        onPlay={() => {
          setIsPlaying(true);
          setIsLoading(false);
        }}
        onPause={() => setIsPlaying(false)}
        onWaiting={() => setIsLoading(true)}
        onCanPlay={() => setIsLoading(false)}
        preload="none"
      />

      <Button
        onClick={togglePlay}
        size="icon"
        disabled={isLoading}
        className={cn(
          "h-8 w-8 rounded-full shrink-0 transition-transform hover:scale-105 flex items-center justify-center shadow-xs",
          isOwnMessage
            ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90"
            : "bg-primary text-primary-foreground hover:bg-primary/90",
        )}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isPlaying ? (
          <Pause className="h-4 w-4 fill-current" />
        ) : (
          <Play className="h-4 w-4 fill-current ml-0.5" />
        )}
      </Button>

      <div className="flex items-center gap-[2px] h-8 flex-1 px-1">
        {bars.map((height, index) => {
          const barProgressThreshold = (index / bars.length) * 100;
          const isPlayed = progress >= barProgressThreshold;

          return (
            <div
              key={index}
              className="w-[3px] rounded-full transition-all duration-300 ease-out"
              style={{
                height: `${Math.min(Math.max(height, 4), 28)}px`,
                backgroundColor: isPlayed
                  ? isOwnMessage
                    ? "#ffffff"
                    : "var(--primary)"
                  : "currentColor",
                opacity: isPlayed ? 1 : isOwnMessage ? 0.35 : 0.2,
              }}
            />
          );
        })}
      </div>
      <span className="text-xs"> {formatTime(Number(duration))}</span>
    </div>
  );
};

export default VoiceMessagePlayer;
