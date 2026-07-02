// src/messages/dto/message-response.dto.ts
export class MessageResponseDto {
  id: number;
  content: string;
  createdAt: Date;
  senderId: number;
  senderName: string;   // 👈 tên người gửi
  receiverId: number;
  receiverName?: string; // nếu muốn hiển thị luôn tên người nhận
}
