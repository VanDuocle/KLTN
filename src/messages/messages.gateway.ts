import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger, Injectable } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from '../auth/dto/create-message.dto';

@WebSocketGateway({ namespace: '/chat', cors: { origin: '*' } })
@Injectable()
export class MessagesGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;
  private logger = new Logger(MessagesGateway.name);

  constructor(private readonly messagesService: MessagesService) {}

  private chatRoom(user1: number, user2: number) {
    const [minId, maxId] = [user1, user2].sort((a, b) => a - b);
    return `chat:${minId}:${maxId}`;
  }

  private userRoom(userId: number) {
    return `user:${userId}`;
  }

  async handleConnection(client: Socket) {
    const userId = Number(client.handshake.query.userId);
    if (!userId) return client.disconnect();

    client.data.userId = userId;
    await client.join(this.userRoom(userId)); // join room notification

    this.logger.log(`Client ${client.id} connected as user ${userId}`);
    client.emit('connected', { userId });
  }

  async handleDisconnect(client: Socket) {
    this.logger.log(`Client ${client.id} disconnected`);
  }

  // @SubscribeMessage('message.join')
  // async onJoin(
  //   @ConnectedSocket() client: Socket,
  //   @MessageBody() otherUserId: number,
  // ) {
  //   const userId = client.data.userId as number;
  //   const room = this.chatRoom(userId, otherUserId);
  //   await client.join(room);
  //   this.logger.log(`User ${userId} joined room chat with ${otherUserId}`);
  // }
  @SubscribeMessage('message.join')
  async onJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() otherUserId: number,
  ) {
    const userId = client.data.userId as number;
    if (!userId || !otherUserId) return;

    const room = this.chatRoom(userId, otherUserId);
    await client.join(room);

    this.logger.log(`User ${userId} joined room chat:${userId}-${otherUserId}`);

    // gửi event confirm lại FE để biết room id
    client.emit('message.joined', { room, otherUserId });
  }


  // @SubscribeMessage('message.send')
  // async onSend(
  //   @ConnectedSocket() client: Socket,
  //   @MessageBody() payload: CreateMessageDto,
  // ) {
  //   const senderId = client.data.userId as number;
  //   if (!senderId) return;

  //   // Lưu message
  //   const saved = await this.messagesService.sendMessage(senderId, payload);

  //   const room = this.chatRoom(senderId, payload.receiverId);

  //   // emit message cho cả sender + receiver trong room
  //   this.server.to(room).emit('message.received', {
  //     id: saved.id,
  //     content: saved.content,
  //     senderId: saved.sender.id,
  //     senderName: saved.sender.name,
  //     receiverId: saved.receiver.id,
  //     receiverName: saved.receiver.name, // 👈 tên người nhận
  //     createdAt: saved.createdAt,
  //   });

  //   // emit thông báo "tin nhắn chưa đọc" cho người nhận
  //   this.server
  //     .to(this.userRoom(payload.receiverId))
  //     .emit('message.unread.bump', {
  //       fromUserId: senderId,
  //       fromUserName: saved.sender.name, // 👈 gửi luôn tên người gửi
  //       messageId: saved.id,
  //     });

  //   return saved; // trả về cho sender
  // }
  @SubscribeMessage('message.send')
  async onSend(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: CreateMessageDto,
  ) {
    const senderId = client.data.userId as number;
    if (!senderId) return;

    // Lưu message vào DB
    const saved = await this.messagesService.sendMessage(senderId, payload);

    const room = this.chatRoom(senderId, payload.receiverId);

    // emit cho cả 2 user trong room
    this.server.to(room).emit('message.received', {
      id: saved.id,
      content: saved.content,
      senderId: saved.sender.id,
      senderName: saved.sender.name,
      receiverId: saved.receiver.id,
      receiverName: saved.receiver.name,
      createdAt: saved.createdAt,
    });

    // emit thông báo tin nhắn chưa đọc cho receiver
    this.server
      .to(this.userRoom(payload.receiverId))
      .emit('message.unread.bump', {
        fromUserId: senderId,
        fromUserName: saved.sender.name,
        messageId: saved.id,
      });

    return saved;
  }


  @SubscribeMessage('message.read')
  async onRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { otherUserId: number },
  ) {
    const userId = client.data.userId as number;
    const res = await this.messagesService.markAsRead(
      userId,
      payload.otherUserId,
    );
    const room = this.chatRoom(userId, payload.otherUserId);

    this.server.to(room).emit('message.read.confirm', {
      byUserId: userId,
      affected: res.affected,
    });

    return res;
  }
}
