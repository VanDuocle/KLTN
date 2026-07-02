// src/messages/messages.controller.ts
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from '../auth/dto/create-message.dto';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post('send/:senderId')
  sendMessage(
    @Param('senderId') senderId: number,
    @Body() dto: CreateMessageDto,
  ) {
    return this.messagesService.sendMessage(senderId, dto);
  }

  @Get('conversation/:userId/:otherUserId')
  getConversation(
    @Param('userId') userId: number,
    @Param('otherUserId') otherUserId: number,
  ) {
    return this.messagesService.getConversation(userId, otherUserId);
  }

  @Get('threads/:userId')
  getRecentThreads(@Param('userId') userId: number) {
    return this.messagesService.recentThreads(userId);
  }
}
