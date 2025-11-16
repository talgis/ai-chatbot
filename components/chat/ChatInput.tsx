'use client';

import React, { useState, useEffect } from 'react';
import { useChatStore } from '@/lib/store';
import { connectSocket, getSocket } from '@/lib/socket';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { VoiceRecorder } from './VoiceRecorder';

export function ChatInput() {
  const [input, setInput] = useState('');
  const {
    currentConversation,
    user,
    isStreaming,
    setIsStreaming,
    setStreamingMessage,
    appendToStreamingMessage,
    clearStreamingMessage,
    addMessage,
  } = useChatStore();

  useEffect(() => {
    const socket = connectSocket();

    socket.on('message_start', () => {
      setIsStreaming(true);
      clearStreamingMessage();
    });

    socket.on('message_chunk', (data: { chunk: string }) => {
      appendToStreamingMessage(data.chunk);
    });

    socket.on('message_complete', (data: { fullResponse: string; tokens: number }) => {
      setIsStreaming(false);
      addMessage({
        id: Date.now().toString(),
        role: 'assistant',
        content: data.fullResponse,
        tokens: data.tokens,
        created_at: new Date().toISOString(),
      });
      clearStreamingMessage();
    });

    socket.on('message_error', (data: { error: string }) => {
      setIsStreaming(false);
      clearStreamingMessage();
      toast.error(data.error || 'An error occurred');
    });

    return () => {
      socket.off('message_start');
      socket.off('message_chunk');
      socket.off('message_complete');
      socket.off('message_error');
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim() || !currentConversation || isStreaming) return;

    const message = input.trim();
    setInput('');

    addMessage({
      id: Date.now().toString(),
      role: 'user',
      content: message,
      created_at: new Date().toISOString(),
    });

    const socket = getSocket();
    socket.emit('send_message', {
      conversationId: currentConversation.id,
      message,
      userId: user?.id,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleTranscription = (text: string) => {
    setInput((prev) => (prev ? `${prev} ${text}` : text));
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type your message... (Shift + Enter for new line)"
        className="min-h-[60px] max-h-[200px] resize-none"
        disabled={isStreaming}
      />
      <div className="flex flex-col gap-2">
        <VoiceRecorder
          onTranscriptionComplete={handleTranscription}
          disabled={isStreaming}
        />
        <Button
          type="submit"
          size="icon"
          disabled={!input.trim() || isStreaming}
          className="h-[60px] w-[60px]"
        >
          {isStreaming ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Send className="h-5 w-5" />
          )}
        </Button>
      </div>
    </form>
  );
}
