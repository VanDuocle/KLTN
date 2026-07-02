// src/messages/messages.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { MessagesGateway } from './messages.gateway';
import { Message } from '../entities/messages.entity';
import { User } from '../entities/users.enity';
// import { JwtModule } from '@nestjs/jwt'; // nếu bạn muốn JWT trong gateway

@Module({
  imports: [
    TypeOrmModule.forFeature([Message, User]),
    // JwtModule.register({ secret: process.env.JWT_SECRET }), // nếu dùng JWT
  ],
  providers: [MessagesService, MessagesGateway],
  controllers: [MessagesController],
  exports: [MessagesService],
})
export class MessagesModule {}
