'use client';

import React, { useEffect } from 'react';
import { useChatStore } from '@/lib/store';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquarePlus, LogOut, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

export function Sidebar() {
  const {
    conversations,
    currentConversation,
    accessToken,
    setConversations,
    setCurrentConversation,
    logout,
  } = useChatStore();

  useEffect(() => {
    if (accessToken) {
      loadConversations();
    }
  }, [accessToken]);

  const loadConversations = async () => {
    try {
      const data = await api.getConversations(accessToken!);
      setConversations(data);
    } catch (error) {
      toast.error('Failed to load conversations');
    }
  };

  const handleNewChat = async () => {
    try {
      const conversation = await api.createConversation(accessToken!);
      setConversations([conversation, ...conversations]);
      setCurrentConversation({ ...conversation, messages: [] });
    } catch (error) {
      toast.error('Failed to create conversation');
    }
  };

  const handleSelectConversation = async (id: string) => {
    try {
      const conversation = await api.getConversation(id, accessToken!);
      setCurrentConversation(conversation);
    } catch (error) {
      toast.error('Failed to load conversation');
    }
  };

  const handleDeleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.deleteConversation(id, accessToken!);
      setConversations(conversations.filter((c) => c.id !== id));
      if (currentConversation?.id === id) {
        setCurrentConversation(null);
      }
      toast.success('Conversation deleted');
    } catch (error) {
      toast.error('Failed to delete conversation');
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/auth';
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b space-y-2">
        <Button onClick={handleNewChat} className="w-full" size="sm">
          <MessageSquarePlus className="h-4 w-4 mr-2" />
          New Chat
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {conversations.map((conversation) => (
            <button
              key={conversation.id}
              onClick={() => handleSelectConversation(conversation.id)}
              className={`w-full text-left p-3 rounded-lg hover:bg-accent transition-colors group ${
                currentConversation?.id === conversation.id ? 'bg-accent' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{conversation.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(conversation.updated_at), {
                      addSuffix: true,
                    })}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => handleDeleteConversation(conversation.id, e)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t">
        <Button onClick={handleLogout} variant="outline" className="w-full" size="sm">
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
}
