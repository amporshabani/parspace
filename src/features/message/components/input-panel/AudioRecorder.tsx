import { Button } from "@/shared/components/ui/button";
import { formatTime } from "@/shared/libs/date";
import { Send, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import RecordPlugin from "wavesurfer.js/plugins/record";

interface AudioRecorderProps {
  onCancel: () => void;
  onSend: (audioBlob: Blob, duration: number, waveformData: number[]) => void;
}

const AudioRecorder = ({ onCancel, onSend }: AudioRecorderProps) => {
  const [recordingTime, setRecordingTime] = useState(0);
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const recordPluginRef = useRef<any>(null);
  const timerRef = useRef<number | null>(null);
  const recordingTimeRef = useRef(0);
  const onCancelRef = useRef(onCancel);

  const volumeHistoryRef = useRef<number[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    let ws: WaveSurfer | null = null;
    let record: any = null;
    let cancelled = false;

    const initAudio = async () => {
      try {
        if (!waveformRef.current) return;
        await new Promise((resolve) => setTimeout(resolve, 50));
        if (!waveformRef.current || cancelled) {
          return;
        }

        ws = WaveSurfer.create({
          container: waveformRef.current,
          waveColor: "#A8B5E0",
          progressColor: "#00b2b3", 
          cursorWidth: 2,
          cursorColor: "#6a7a31",
          barWidth: 3,
          barRadius: 3,
          barGap: 2,
          height: 40,
          fillParent: true,
          autoScroll: true,
        });

        record = ws.registerPlugin(
          RecordPlugin.create({
            renderRecordedAudio: false,
            continuousWaveform: true,
            scrollingWaveform: true,
            scrollingWaveformWindow: 6,
          }),
        );

        wavesurferRef.current = ws;
        recordPluginRef.current = record;

        record.on("record-start", () => {
          volumeHistoryRef.current = [];

          if (timerRef.current) clearInterval(timerRef.current);
          setRecordingTime(0);
          recordingTimeRef.current = 0;
          timerRef.current = window.setInterval(() => {
            setRecordingTime((prev) => {
              const nextTime = prev + 1;
              recordingTimeRef.current = nextTime;
              return nextTime;
            });
          }, 1000);

          try {
            const stream = record.stream;
            if (stream) {
              const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
              const source = audioContext.createMediaStreamSource(stream);
              const analyzer = audioContext.createAnalyser();
              analyzer.fftSize = 256;
              source.connect(analyzer);

              audioContextRef.current = audioContext;
              analyzerRef.current = analyzer;

              const bufferLength = analyzer.frequencyBinCount;
              const dataArray = new Uint8Array(bufferLength);

              const collectVolume = () => {
                if (!analyzerRef.current) return;
                analyzerRef.current.getByteFrequencyData(dataArray);
                
                let total = 0;
                for (let i = 0; i < bufferLength; i++) {
                  total += dataArray[i];
                }
                const averageVolume = total / bufferLength;
                
                volumeHistoryRef.current.push(averageVolume);
                
                animationFrameRef.current = requestAnimationFrame(collectVolume);
              };
              
              collectVolume();
            }
          } catch (e) {
            console.error("Failed to start audio analyzer:", e);
          }
        });

        if (cancelled) {
          cleanupAudioNodes();
          try { record.stopRecording?.(); } catch (e) {}
          try { record.stopMic?.(); } catch (e) {}
          ws.destroy();
          return;
        }

        await record.startRecording();
      } catch (err) {
        onCancelRef.current();
      }
    };

    const cleanupAudioNodes = () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current) {
        try { audioContextRef.current.close(); } catch(e){}
      }
      audioContextRef.current = null;
      analyzerRef.current = null;
    };

    initAudio();

    return () => {
      cancelled = true;
      cleanupAudioNodes();
      if (timerRef.current) clearInterval(timerRef.current);
      if (record) {
        try {
          if (record.isRecording?.()) {
            record.stopRecording();
          }
        } catch (e) { console.log(e); }
        try { record.stopMic?.(); } catch (e) { console.log(e); }
      }
      if (ws) ws.destroy();
    };
  }, []);

  const handleStopAndSend = () => {
    const record = recordPluginRef.current;
    if (!record) return;

    record.once("record-end", (blob: Blob) => {
      if (blob) {
        let waveformData: number[] = [];
        const rawVolumes = volumeHistoryRef.current;

        if (rawVolumes.length > 0) {
          const targetLength = 38;
          const sampledVolumes: number[] = [];
          
          for (let i = 0; i < targetLength; i++) {
            const index = Math.floor((i / targetLength) * rawVolumes.length);
            sampledVolumes.push(rawVolumes[index] || 0);
          }

          let smoothed = sampledVolumes.map((vol, index) => {
            const prev = sampledVolumes[index - 1] || vol;
            const next = sampledVolumes[index + 1] || vol;
            return (prev + vol + next) / 3;
          });

          const maxVolume = Math.max(...smoothed, 5); 
          
          waveformData = smoothed.map((vol) => {
            const normalized = vol / maxVolume;
            const enhanced = Math.pow(normalized, 0.8);
            const scaled = enhanced * 26 + 6; 
            return Math.round(scaled);
          });
        }

        waveformData = waveformData.slice(0, 35);
        if (waveformData.length === 0) {
          waveformData = Array.from({ length: 35 }, () => Math.floor(Math.random() * 12) + 10);
        }

        onSend(blob, recordingTimeRef.current, waveformData);
      }
      
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current) {
        try { audioContextRef.current.close(); } catch(e){}
      }
      try { record.stopMic?.(); } catch (e) {}
    });
    
    record.stopRecording();
  };

  return (
    <div className="absolute inset-0 flex items-center justify-between px-3 z-10 gap-3">
      <div className="shrink-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={onCancel}
          className="text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="h-5 w-5" />
        </Button>
      </div>
      <div className="flex-1 flex items-center gap-3 bg-muted border rounded-md px-3 h-10 w-full min-w-0">
        <span className="text-xs font-mono text-muted-foreground select-none shrink-0">
          {formatTime(recordingTime)}
        </span>
        <div className="flex-1 h-full relative flex items-center min-w-0">
          <div ref={waveformRef} className="w-full h-10 overflow-hidden" />
        </div>
      </div>
      <div className="shrink-0">
        <Button onClick={handleStopAndSend} size="icon" className="bg-primary hover:bg-primary/90">
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default AudioRecorder;