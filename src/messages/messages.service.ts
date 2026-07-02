// src/messages/messages.service.ts
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Message } from '../entities/messages.entity';
import { User } from '../entities/users.enity';
import { CreateMessageDto } from '../auth/dto/create-message.dto';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message) private readonly msgRepo: Repository<Message>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  async sendMessage(senderId: number, dto: CreateMessageDto) {
    if (senderId === dto.receiverId) {
      throw new BadRequestException('Cannot send message to yourself');
    }

    const [sender, receiver] = await Promise.all([
      this.userRepo.findOne({ where: { id: senderId } }),
      this.userRepo.findOne({ where: { id: dto.receiverId } }),
    ]);

    if (!sender) throw new NotFoundException('Sender not found');
    if (!receiver) throw new NotFoundException('Receiver not found');

    // Chỉ user ↔ admin
    if (sender.role === 'user' && receiver.role !== 'admin')
      throw new BadRequestException('User can only chat with admin');
    if (sender.role === 'admin' && receiver.role !== 'user')
      throw new BadRequestException('Admin can only chat with user');

    const message = this.msgRepo.create({
      sender,
      receiver,
      content: dto.content.trim(),
    });

    return this.msgRepo.save(message); // trả về có cả sender + receiver
  }

  async getConversation(
    userId: number,
    otherUserId: number,
    limit = 50,
    offset = 0,
  ) {
    if (userId === otherUserId) return [];

    return this.msgRepo.find({
      where: [
        { sender: { id: userId }, receiver: { id: otherUserId } },
        { sender: { id: otherUserId }, receiver: { id: userId } },
      ],
      relations: ['sender', 'receiver'],
      order: { createdAt: 'ASC' },
      take: Math.min(limit, 200),
      skip: Math.max(offset, 0),
    });
  }

  async markAsRead(userId: number, otherUserId: number) {
    const res = await this.msgRepo
      .createQueryBuilder()
      .update(Message)
      .set({ isRead: true })
      .where('receiver_id = :userId', { userId })
      .andWhere('sender_id = :otherUserId', { otherUserId })
      .andWhere('is_read = false')
      .execute();

    return { affected: res.affected ?? 0 };
  }

  async recentThreads(userId: number, limit = 20) {
    const allMessages = await this.msgRepo.find({
      where: [{ sender: { id: userId } }, { receiver: { id: userId } }],
      relations: ['sender', 'receiver'],
      order: { createdAt: 'DESC' },
    });

    const threadMap = new Map<number, Message>();

    for (const msg of allMessages) {
      const otherId =
        msg.sender.id === userId ? msg.receiver.id : msg.sender.id;
      if (!threadMap.has(otherId)) threadMap.set(otherId, msg);
      if (threadMap.size >= limit) break;
    }

    const results = Array.from(threadMap.entries()).map(
      ([otherUserId, lastMessage]) => ({
        otherUserId,
        lastMessage: {
          id: lastMessage.id,
          content: lastMessage.content,
          senderId: lastMessage.sender.id,
          senderName: lastMessage.sender.name,
          receiverId: lastMessage.receiver.id,
          receiverName: lastMessage.receiver.name,
          createdAt: lastMessage.createdAt,
        },
        unreadCount: 0,
      }));

    if (results.length) {
      const otherIds = results.map((r) => r.otherUserId);
      const unreadMessages = await this.msgRepo.find({
        where: {
          sender: { id: In(otherIds) },
          receiver: { id: userId },
          isRead: false,
        },
        relations: ['sender'],
      });

      const unreadMap = new Map<number, number>();
      for (const m of unreadMessages) {
        unreadMap.set(m.sender.id, (unreadMap.get(m.sender.id) ?? 0) + 1);
      }
      results.forEach(
        (r) => (r.unreadCount = unreadMap.get(r.otherUserId) ?? 0),
      );
    }

    return results;
  }
}
