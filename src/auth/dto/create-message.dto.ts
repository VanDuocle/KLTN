// src/messages/dto/create-message.dto.ts
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateMessageDto {
  @IsInt()
  @Min(1)
  receiverId: number;

  @IsString()
  @IsNotEmpty()
  content: string;
}
