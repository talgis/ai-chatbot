'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, Square, Loader2 } from 'lucide-react';
import { useVoiceRecording } from '@/hooks/use-voice-recording';
import { transcribeAudio } from '@/lib/whisper';
import { toast } from 'sonner';

interface VoiceRecorderProps {
  onTranscriptionComplete: (text: string) => void;
  disabled?: boolean;
}

export function VoiceRecorder({ onTranscriptionComplete, disabled }: VoiceRecorderProps) {
  const { isRecording, duration, startRecording, stopRecording, error } = useVoiceRecording();
  const [isTranscribing, setIsTranscribing] = useState(false);

  React.useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartRecording = async () => {
    try {
      await startRecording();
    } catch (err) {
      toast.error('Failed to start recording');
    }
  };

  const handleStopRecording = async () => {
    try {
      setIsTranscribing(true);
      const audioBlob = await stopRecording();

      if (!audioBlob) {
        toast.error('No audio recorded');
        return;
      }

      const text = await transcribeAudio(audioBlob);
      onTranscriptionComplete(text);
      toast.success('Audio transcribed successfully');
    } catch (err: any) {
      toast.error(err.message || 'Failed to transcribe audio');
    } finally {
      setIsTranscribing(false);
    }
  };

  if (isTranscribing) {
    return (
      <Button type="button" size="icon" variant="outline" disabled>
        <Loader2 className="h-5 w-5 animate-spin" />
      </Button>
    );
  }

  if (isRecording) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-2 bg-destructive/10 rounded-lg">
          <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
          <span className="text-sm font-mono text-destructive">{formatDuration(duration)}</span>
        </div>
        <Button
          type="button"
          size="icon"
          variant="destructive"
          onClick={handleStopRecording}
        >
          <Square className="h-5 w-5" />
        </Button>
      </div>
    );
  }

  return (
    <Button
      type="button"
      size="icon"
      variant="outline"
      onClick={handleStartRecording}
      disabled={disabled}
    >
      <Mic className="h-5 w-5" />
    </Button>
  );
}
