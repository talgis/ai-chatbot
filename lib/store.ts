import { create } from 'zustand';

interface User {
  id: string;
  email: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  tokens?: number;
  created_at: string;
}

interface Conversation {
  id: string;
  title: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  messages?: Message[];
}

interface ChatStore {
  user: User | null;
  accessToken: string | null;
  conversations: Conversation[];
  currentConversation: Conversation | null;
  isLoading: boolean;
  isStreaming: boolean;
  streamingMessage: string;

  setUser: (user: User | null) => void;
  setAccessToken: (token: string | null) => void;
  setConversations: (conversations: Conversation[]) => void;
  setCurrentConversation: (conversation: Conversation | null) => void;
  setIsLoading: (loading: boolean) => void;
  setIsStreaming: (streaming: boolean) => void;
  setStreamingMessage: (message: string) => void;
  appendToStreamingMessage: (chunk: string) => void;
  addMessage: (message: Message) => void;
  clearStreamingMessage: () => void;
  logout: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  user: null,
  accessToken: null,
  conversations: [],
  currentConversation: null,
  isLoading: false,
  isStreaming: false,
  streamingMessage: '',

  setUser: (user) => set({ user }),
  setAccessToken: (token) => set({ accessToken: token }),
  setConversations: (conversations) => set({ conversations }),
  setCurrentConversation: (conversation) => set({ currentConversation: conversation }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setIsStreaming: (streaming) => set({ isStreaming: streaming }),
  setStreamingMessage: (message) => set({ streamingMessage: message }),
  appendToStreamingMessage: (chunk) =>
    set((state) => ({ streamingMessage: state.streamingMessage + chunk })),
  clearStreamingMessage: () => set({ streamingMessage: '' }),

  addMessage: (message) =>
    set((state) => {
      if (!state.currentConversation) return state;
      return {
        currentConversation: {
          ...state.currentConversation,
          messages: [...(state.currentConversation.messages || []), message],
        },
      };
    }),

  logout: () =>
    set({
      user: null,
      accessToken: null,
      conversations: [],
      currentConversation: null,
    }),
}));
