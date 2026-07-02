// src/messages/dto/mark-read.dto.ts
import { IsInt, Min } from 'class-validator';

export class MarkReadDto {
  @IsInt()
  @Min(1)
  otherUserId: number;
}
