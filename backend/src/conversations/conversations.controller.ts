import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateConversationDto, ExportConversationDto } from './dto/conversation.dto';

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Get()
  async getConversations(@Request() req) {
    return this.conversationsService.getUserConversations(req.user.id);
  }

  @Get(':id')
  async getConversation(@Param('id') id: string, @Request() req) {
    return this.conversationsService.getConversationWithMessages(
      id,
      req.user.id,
    );
  }

  @Post()
  async createConversation(
    @Body() dto: CreateConversationDto,
    @Request() req,
  ) {
    return this.conversationsService.createConversation(req.user.id, dto.title);
  }

  @Delete(':id')
  async deleteConversation(@Param('id') id: string, @Request() req) {
    return this.conversationsService.deleteConversation(id, req.user.id);
  }

  @Post(':id/export')
  async exportConversation(
    @Param('id') id: string,
    @Body() dto: ExportConversationDto,
    @Request() req,
  ) {
    return this.conversationsService.exportConversation(
      id,
      req.user.id,
      dto.format,
    );
  }
}
