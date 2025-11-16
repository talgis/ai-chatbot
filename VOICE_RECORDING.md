# Voice Recording Feature

This document describes the voice recording functionality integrated into the chat application.

## Features

- **Audio Recording**: Record audio using the Web Audio API (MediaRecorder)
- **Real-time Feedback**: Visual recording indicator with duration timer
- **Speech-to-Text**: Automatic transcription using OpenAI Whisper API
- **Seamless Integration**: Transcribed text appears in the input field for editing
- **Error Handling**: Graceful handling of microphone permissions and API failures

## Components

### 1. VoiceRecorder Component
Location: `components/chat/VoiceRecorder.tsx`

Features:
- Microphone button with icon
- Recording state with pulsing red dot animation
- Duration timer in MM:SS format
- Stop recording button
- Loading state during transcription
- Toast notifications for errors

### 2. useVoiceRecording Hook
Location: `hooks/use-voice-recording.ts`

Provides:
- `isRecording`: Boolean recording state
- `duration`: Recording duration in seconds
- `startRecording()`: Start audio capture
- `stopRecording()`: Stop and return audio blob
- `error`: Error messages
- Automatic cleanup of media streams

### 3. Whisper Integration
Location: `lib/whisper.ts`

- Sends audio blob to OpenAI Whisper API
- Uses whisper-1 model
- Returns transcribed text as JSON
- Handles API errors gracefully

## Usage

### Setup

1. Add your OpenAI API key to `.env`:
```env
NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here
```

2. The voice recording button appears next to the send button in the chat input area.

### Recording Flow

1. Click the microphone button to start recording
2. Speak your message
3. The timer shows recording duration with a pulsing red dot
4. Click the stop (square) button to finish
5. Wait for transcription (loading spinner appears)
6. Transcribed text appears in the input field
7. Edit if needed and send

## Technical Details

### Audio Format
- Recording format: WebM (audio/webm)
- MediaRecorder API with default codec
- Compatible with Whisper API

### API Integration
- Endpoint: `https://api.openai.com/v1/audio/transcriptions`
- Method: POST with multipart/form-data
- Model: whisper-1
- Response format: JSON

### Error Handling
- Microphone permission denied
- MediaRecorder not supported
- Network failures
- API errors
- All errors display as toast notifications

### Browser Compatibility
Requires:
- MediaDevices API
- MediaRecorder API
- Modern browsers (Chrome 49+, Firefox 25+, Edge 79+, Safari 14.1+)

## UI/UX Design

### States
1. **Idle**: Microphone button visible
2. **Recording**: Timer + pulsing red dot + stop button
3. **Transcribing**: Loading spinner
4. **Complete**: Text in input field

### Visual Elements
- Microphone icon (Lucide React)
- Red pulsing dot during recording
- Timer in monospace font
- Destructive (red) stop button
- Loading spinner during transcription

## Code Example

```typescript
// Using the hook directly
const { isRecording, duration, startRecording, stopRecording } = useVoiceRecording();

// Start recording
await startRecording();

// Stop and get audio
const audioBlob = await stopRecording();

// Transcribe
const text = await transcribeAudio(audioBlob);
```

## Limitations

- Maximum recording duration: Browser-dependent (typically unlimited)
- Audio quality: Depends on device microphone
- Transcription accuracy: Depends on audio quality and language
- Requires internet connection for transcription
- OpenAI API costs apply per transcription

## Future Enhancements

Possible improvements:
- Visual waveform during recording
- Audio playback before transcription
- Support for multiple languages
- Local storage of recordings
- Offline transcription fallback
- Custom audio quality settings
