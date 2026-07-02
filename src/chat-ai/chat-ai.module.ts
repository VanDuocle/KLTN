// src/chat/chat.module.ts
import { Module } from '@nestjs/common';
import { ChatAiService } from './chat-ai.service';
import { ChatAiController } from './chat-ai.controller';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from 'src/entities/product.enity';

@Module({
  imports: [HttpModule, ConfigModule, TypeOrmModule.forFeature([Product])],
  controllers: [ChatAiController],
  providers: [ChatAiService],
})
export class ChatModule {}
