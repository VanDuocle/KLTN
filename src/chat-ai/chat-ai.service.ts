import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.enity'; // đổi path nếu khác


@Injectable()
export class ChatAiService {
  private readonly logger = new Logger(ChatAiService.name);

  private readonly API_URL =
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent';
  private readonly API_KEY = process.env.GEMINI_API_KEY;

   constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async chat(userQuestion: string): Promise<string> {
    try {
      // Lấy 5 sản phẩm mới nhất có ảnh
      const products = await this.productRepo.find({
        order: { created_at: 'DESC' },
        select: ['name', 'price', 'description', 'thumbnail'],
      });

      // Format thông tin sản phẩm: ảnh để riêng một dòng
      const productInfo = products
        .map(
          (p, index) =>
            `${index + 1}. ${p.name} - ${p.price?.toLocaleString()} VND\n` +
            `Mô tả: ${p.description || 'Không có mô tả'}\n` +
            `${p.thumbnail ? `${p.thumbnail}` : ''}\n`
        )
        .join('\n');

      const prompt = `
Bạn là trợ lý bán hàng. Đây là danh sách sản phẩm mới nhất:
${productInfo}

Khách hàng hỏi: "${userQuestion}"

→ Trả lời rõ ràng, thân thiện, nếu phù hợp thì đề xuất 1-2 sản phẩm.
→ Khi hiển thị ảnh sản phẩm, chỉ in link ảnh ra một dòng riêng, không thêm chữ hoặc ký tự gì.
`;

      const response = await axios.post(
        `${this.API_URL}?key=${this.API_KEY}`,
        {
          contents: [{ parts: [{ text: prompt }] }],
        },
        {
          headers: { 'Content-Type': 'application/json' },
        },
      );

      let result =
        response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        'Không có phản hồi.';

      // Làm sạch kết quả: đưa link ảnh về dạng một dòng riêng
      result = result.replace(/https?:\/\/\S+\.(jpg|jpeg|png|gif|webp|svg)(\?\S*)?/gi, (match) => {
        return `\n${match}\n`;
        },
      );

      return result.trim();
    } catch (error) {
      this.logger.error('Lỗi khi gọi Gemini API:', error?.response?.data || error.message);
      throw new Error(
        'Lỗi khi gọi Gemini API: ' +
          (error?.response?.data?.error?.message || error.message),
      );
    }
  }
}