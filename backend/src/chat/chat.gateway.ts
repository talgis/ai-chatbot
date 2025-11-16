import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
})
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  constructor(private readonly chatService: ChatService) {}

  @SubscribeMessage('send_message')
  async handleMessage(
    @MessageBody() data: { conversationId: string; message: string; userId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      client.emit('message_start');

      await this.chatService.sendMessageToClaude(
        data.conversationId,
        data.message,
        data.userId,
        (chunk: string) => {
          client.emit('message_chunk', { chunk });
        },
        (fullResponse: string, tokens: number) => {
          client.emit('message_complete', { fullResponse, tokens });
        },
      );
    } catch (error) {
      client.emit('message_error', {
        error: error.message || 'An error occurred',
      });
    }
  }
}
