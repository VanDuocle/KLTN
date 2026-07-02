import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { ChatAiService } from './chat-ai.service';

@Controller()
export class ChatAiController {
  constructor(private readonly chatAiService: ChatAiService) {}

  @Post('chat-ai')
  @HttpCode(200) // 👈 cần dòng này
  async chat(@Body('prompt') prompt: string) {
    const result = await this.chatAiService.chat(prompt);
    return { response: result };
  }
}
