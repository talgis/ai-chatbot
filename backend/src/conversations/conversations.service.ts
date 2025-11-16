import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class ConversationsService {
  constructor(private readonly supabase: SupabaseService) {}

  async getUserConversations(userId: string) {
    const client = this.supabase.getClient();

    const { data, error } = await client
      .from('conversations')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) {
      throw new Error('Failed to fetch conversations');
    }

    return data || [];
  }

  async getConversationWithMessages(conversationId: string, userId: string) {
    const client = this.supabase.getClient();

    const { data: conversation, error: convError } = await client
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .eq('user_id', userId)
      .maybeSingle();

    if (convError || !conversation) {
      throw new NotFoundException('Conversation not found');
    }

    const { data: messages, error: msgError } = await client
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (msgError) {
      throw new Error('Failed to fetch messages');
    }

    return {
      ...conversation,
      messages: messages || [],
    };
  }

  async createConversation(userId: string, title?: string) {
    const client = this.supabase.getClient();

    const { data, error } = await client
      .from('conversations')
      .insert({
        user_id: userId,
        title: title || 'New Conversation',
      })
      .select()
      .single();

    if (error || !data) {
      throw new Error('Failed to create conversation');
    }

    return data;
  }

  async deleteConversation(conversationId: string, userId: string) {
    const client = this.supabase.getClient();

    const { data: conversation } = await client
      .from('conversations')
      .select('user_id')
      .eq('id', conversationId)
      .maybeSingle();

    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }

    if (conversation.user_id !== userId) {
      throw new ForbiddenException('Access denied');
    }

    const { error } = await client
      .from('conversations')
      .delete()
      .eq('id', conversationId);

    if (error) {
      throw new Error('Failed to delete conversation');
    }

    return { message: 'Conversation deleted successfully' };
  }

  async exportConversation(
    conversationId: string,
    userId: string,
    format: 'json' | 'markdown',
  ) {
    const conversation = await this.getConversationWithMessages(
      conversationId,
      userId,
    );

    if (format === 'json') {
      return {
        content: JSON.stringify(conversation, null, 2),
      };
    } else {
      let markdown = `# ${conversation.title}\n\n`;
      markdown += `Created: ${new Date(conversation.created_at).toLocaleString()}\n\n`;
      markdown += `---\n\n`;

      for (const message of conversation.messages) {
        markdown += `## ${message.role === 'user' ? 'User' : 'Assistant'}\n\n`;
        markdown += `${message.content}\n\n`;
        if (message.tokens) {
          markdown += `*Tokens: ${message.tokens}*\n\n`;
        }
        markdown += `---\n\n`;
      }

      return { content: markdown };
    }
  }

  async createMessage(
    conversationId: string,
    role: 'user' | 'assistant',
    content: string,
    tokens?: number,
  ) {
    const client = this.supabase.getClient();

    const { data, error } = await client
      .from('messages')
      .insert({
        conversation_id: conversationId,
        role,
        content,
        tokens: tokens || 0,
      })
      .select()
      .single();

    if (error || !data) {
      throw new Error('Failed to create message');
    }

    await client
      .from('conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    return data;
  }
}
