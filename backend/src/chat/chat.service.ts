import { Injectable } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import { ConversationsService } from '../conversations/conversations.service';

@Injectable()
export class ChatService {
  private anthropic: Anthropic;

  constructor(private readonly conversationsService: ConversationsService) {
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async sendMessageToClaude(
    conversationId: string,
    userMessage: string,
    userId: string,
    onChunk: (chunk: string) => void,
    onComplete: (fullResponse: string, tokens: number) => void,
  ) {
    await this.conversationsService.createMessage(
      conversationId,
      'user',
      userMessage,
    );

    let fullResponse = '';
    let inputTokens = 0;
    let outputTokens = 0;

    const stream = await this.anthropic.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: userMessage,
        },
      ],
    });

    stream.on('text', (text) => {
      fullResponse += text;
      onChunk(text);
    });

    stream.on('message', (message) => {
      if (message.usage) {
        inputTokens = message.usage.input_tokens || 0;
        outputTokens = message.usage.output_tokens || 0;
      }
    });

    await stream.finalMessage();

    await this.conversationsService.createMessage(
      conversationId,
      'assistant',
      fullResponse,
      inputTokens + outputTokens,
    );

    onComplete(fullResponse, inputTokens + outputTokens);
  }
}
