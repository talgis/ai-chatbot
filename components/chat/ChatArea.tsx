'use client';

import React from 'react';
import { useChatStore } from '@/lib/store';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { Button } from '@/components/ui/button';
import { Download, Trash2 } from 'lucide-react';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function ChatArea() {
  const { currentConversation, accessToken, setCurrentConversation } = useChatStore();

  const handleExport = async (format: 'json' | 'markdown') => {
    if (!currentConversation || !accessToken) return;

    try {
      const { content } = await api.exportConversation(
        currentConversation.id,
        accessToken,
        format,
      );

      const blob = new Blob([content], {
        type: format === 'json' ? 'application/json' : 'text/markdown',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentConversation.title}.${format === 'json' ? 'json' : 'md'}`;
      a.click();
      URL.revokeObjectURL(url);

      toast.success(`Conversation exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to export conversation');
    }
  };

  const handleClearConversation = () => {
    setCurrentConversation(null);
  };

  if (!currentConversation) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-semibold">Welcome to Claude AI Chat</h2>
          <p className="text-muted-foreground">
            Select a conversation or start a new one to begin chatting
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 overflow-hidden">
        <MessageList />
      </div>

      <div className="border-t p-4 space-y-4">
        <div className="flex items-center justify-end gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport('json')}>
                Export as JSON
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('markdown')}>
                Export as Markdown
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="outline"
            size="sm"
            onClick={handleClearConversation}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear
          </Button>
        </div>

        <ChatInput />
      </div>
    </div>
  );
}
