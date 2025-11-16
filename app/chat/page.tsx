'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useChatStore } from '@/lib/store';
import { ChatLayout } from '@/components/chat/ChatLayout';

export default function ChatPage() {
  const router = useRouter();
  const { accessToken } = useChatStore();

  useEffect(() => {
    if (!accessToken) {
      router.push('/auth');
    }
  }, [accessToken, router]);

  if (!accessToken) {
    return null;
  }

  return <ChatLayout />;
}
