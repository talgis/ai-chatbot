'use client';

import React, { useEffect, useRef } from 'react';
import { useChatStore } from '@/lib/store';
import { MessageBubble } from './MessageBubble';
import { ScrollArea } from '@/components/ui/scroll-area';

export function MessageList() {
  const { currentConversation, isStreaming, streamingMessage } = useChatStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentConversation?.messages, streamingMessage]);

  const messages = currentConversation?.messages || [];

  return (
    <ScrollArea className="h-full">
      <div ref={scrollRef} className="p-4 space-y-4 max-w-4xl mx-auto">
        {messages.length === 0 && !isStreaming && (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <p>No messages yet. Start the conversation!</p>
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {isStreaming && (
          <MessageBubble
            message={{
              id: 'streaming',
              role: 'assistant',
              content: streamingMessage || '',
              created_at: new Date().toISOString(),
            }}
            isStreaming
          />
        )}
      </div>
    </ScrollArea>
  );
}
