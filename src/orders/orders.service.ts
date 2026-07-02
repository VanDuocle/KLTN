// import {
//   BadRequestException,
//   Injectable,
//   NotFoundException,
// } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository, DataSource } from 'typeorm';
// import { Order } from '../entities/orders.enity';
// import { OrderItem } from 'src/entities/order_items.enity';
// import { PurchasedItem } from '../entities/purchased-item.entity';
// import { OrderGateway } from './order.gateway';
// import * as nodemailer from 'nodemailer';
// import * as PDFDocument from 'pdfkit';
// import * as fs from 'fs';
// import * as path from 'path';

// @Injectable()
// export class OrdersService {
//   constructor(
//     @InjectRepository(Order)
//     private ordersRepository: Repository<Order>,
//     @InjectRepository(PurchasedItem)
//     private purchasedRepository: Repository<PurchasedItem>,
//     private dataSource: DataSource,
//     private orderGateway: OrderGateway,
//   ) {}

//   findAll(): Promise<Order[]> {
//     return this.ordersRepository.find({ relations: ['user', 'payment'] });
//   }

//   async findOrdersWithPurchasedItemsByUserId(userId: number): Promise<Order[]> {
//     return this.ordersRepository.find({
//       where: { user: { id: userId } },
//       relations: ['user', 'order_items.product', 'purchased_items.product'],
//     });
//   }

//   async findOne(id: number): Promise<Order> {
//     if (!id || isNaN(id)) {
//       throw new BadRequestException(`Invalid order ID: ${id}`);
//     }

//     const order = await this.ordersRepository.findOne({
//       where: { id },
//       relations: ['user', 'items', 'order_items.product'],
//     });

//     if (!order) {
//       throw new NotFoundException(`Order with id ${id} not found`);
//     }

//     return order;
//   }

//   findByUserId(userId: number): Promise<Order[]> {
//     return this.ordersRepository.find({
//       where: { user: { id: userId } },
//       relations: ['user', 'items', 'items.product'],
//     });
//   }

//   /** Tạo đơn hàng & gửi hóa đơn PDF qua email */
//   async create(orderData: Partial<Order>, userId: number): Promise<Order> {
//     return await this.dataSource.transaction(async (manager) => {
//       // Chuẩn bị items
//       const orderItemsWithUser: Partial<OrderItem>[] =
//         orderData.items?.map(
//           (item): Partial<OrderItem> => ({
//             ...item,
//             user_id: userId,
//           }),
//         ) || [];

//       // Tạo order
//       const newOrder = manager.create(Order, {
//         ...orderData,
//         items: orderItemsWithUser,
//         user_id: userId,
//       });

//       const savedOrder = await manager.save(newOrder);

//       // Load lại order đầy đủ
//       const fullOrder = await manager.findOne(Order, {
//         where: { id: savedOrder.id },
//         relations: ['user', 'items', 'items.product'],
//       });

//       if (!fullOrder) {
//         throw new BadRequestException('Không tìm thấy đơn hàng sau khi lưu');
//       }

//       // Gửi thông báo WebSocket tới admin
//       this.orderGateway.sendNewOrderNotification({
//         id: fullOrder.id,
//         userName: fullOrder.user?.name || 'ẩn danh',
//         message: `User ${fullOrder.user?.name || 'ẩn danh'} vừa đặt đơn hàng #${fullOrder.id}`,
//       });

//       // Gửi email hóa đơn PDF cho khách
//       await this.sendInvoiceEmailWithPDF(fullOrder);

//       return fullOrder;
//     });
//   }

//   /** Tạo & gửi hóa đơn PDF */
//   private async sendInvoiceEmailWithPDF(order: Order) {
//     if (!order.user?.email) return;

//     // 1. Tạo file PDF
//     const pdfPath = path.join(process.cwd(), `invoice_${order.id}.pdf`);
//     await this.generateInvoicePDF(order, pdfPath);

//     // 2. Cấu hình SMTP
//     const transporter = nodemailer.createTransport({
//       service: 'gmail',
//       auth: {
//         user: 'levanduoc1004@gmail.com', // Thay bằng email của bạn
//         pass: 'tkds aies vmgr ftzs', // App Password Gmail
//       },
//     });

//     // 3. Gửi email
//     await transporter.sendMail({
//       from: 'your_email@gmail.com',
//       to: order.user.email,
//       subject: `Hóa đơn đơn hàng #${order.id}`,
//       text: `Xin chào ${order.user?.name}, đây là hóa đơn của đơn hàng #${order.id}.`,
//       attachments: [
//         {
//           filename: `invoice_${order.id}.pdf`,
//           path: pdfPath,
//         },
//       ],
//     });

//     // 4. Xóa file tạm sau khi gửi
//     fs.unlinkSync(pdfPath);
//   }

 
// private async generateInvoicePDF(order: Order, filePath: string) {
//   return new Promise<void>((resolve, reject) => {
//     const doc = new PDFDocument({ size: 'A4', margin: 50 });
//     const stream = fs.createWriteStream(filePath);
//     doc.pipe(stream);

//     /** Font hỗ trợ tiếng Việt */
//     // Sử dụng process.cwd() để đường dẫn luôn chính xác cả dev và production
//     const fontPath = path.join(
//         process.cwd(),
//       'src',
//       'fonts',
//       'DejaVuSans.ttf',
//     );

//     if (!fs.existsSync(fontPath)) {
//       reject(new Error(`Không tìm thấy font DejaVuSans.ttf tại ${fontPath}`));
//       return;
//     }

//     // Đăng ký và chọn font
//     doc.registerFont('DejaVu', fontPath);
//     doc.font('DejaVu');

//     // ==== HEADER ====
//     doc.fontSize(20).text('HÓA ĐƠN MUA HÀNG', { align: 'center' });
//     doc.moveDown();
//     doc.fontSize(12).text(`Mã đơn hàng: ${order.id}`);
//     doc.text(`Tên khách hàng: ${order.user?.name || ''}`);
//     doc.text(`Email: ${order.user?.email || ''}`);
//     doc.text(`Ngày đặt: ${new Date().toLocaleDateString('vi-VN')}`);
//     doc.moveDown(2);

//     // ==== TABLE HEADER ====
//     const tableTop = doc.y;
//     const colX = [50, 120, 250, 320, 400]; // Ảnh | Tên SP | Size | SL | Giá
//     doc.fontSize(12)
//       .text('Ảnh', colX[0], tableTop)
//       .text('Tên sản phẩm', colX[1], tableTop)
//       .text('Size', colX[2], tableTop)
//       .text('SL', colX[3], tableTop)
//       .text('Giá', colX[4], tableTop);

//       doc
//         .moveTo(50, doc.y + 5)
//         .lineTo(550, doc.y + 5)
//         .stroke();

//     // ==== TABLE ROWS ====
//     let y = doc.y + 10;

//       order.items?.forEach((item) => {
//         if (item.product?.thumbnail) {
//           const thumbnailFile = decodeURIComponent(item.product.thumbnail);
//           const imagePath = path.join(
//             __dirname,
//             '..',
//             '..',
//             'uploads',
//             thumbnailFile,
//           );

//           if (!fs.existsSync(imagePath)) {
//             console.error(`Image not found at: ${imagePath}`);
//             doc.rect(colX[0], y - 5, 50, 50).stroke();
//           } else {
//             try {
//               doc.image(imagePath, colX[0], y - 5, { width: 50, height: 50 });
//             } catch (err) {
//               console.error(`Error loading image: ${imagePath}`, err);
//               doc.rect(colX[0], y - 5, 50, 50).stroke();
//             }
//           }
//         } else {
//           doc.rect(colX[0], y - 5, 50, 50).stroke();
//         }


//       /** TEXT */
//       doc.text(item.product?.name || '', colX[1], y, { width: 120 });
//       doc.text(item.size || '-', colX[2], y);
//       doc.text(item.quantity?.toString() || '0', colX[3], y);
//       doc.text(`${item.price?.toLocaleString('vi-VN') || '0'} ₫`, colX[4], y);

//       y += 60;
//     });

//     // ==== TỔNG CỘNG ====
//     const total =
//         order.items?.reduce(
//           (sum, i) => sum + (i.price || 0) * (i.quantity || 0),
//           0,
//         ) || 0;
//     doc.moveDown(2);
//     doc.fontSize(14).text(`Tổng cộng: ${total.toLocaleString('vi-VN')} ₫`, {
//       align: 'right',
//     });

//     doc.end();
//     stream.on('finish', () => resolve());
//     stream.on('error', (err) => reject(err));
//   });
// }



//   async remove(id: number): Promise<void> {
//     if (!id || isNaN(id)) {
//       throw new NotFoundException(`Invalid order ID: ${id}`);
//     }

//     const order = await this.ordersRepository.findOne({ where: { id } });
//     if (!order) {
//       throw new NotFoundException(`Order with id ${id} not found`);
//     }

//     await this.ordersRepository.delete(id);
//   }

//   async createCart(userId: number): Promise<Order> {
//     const randomCode = `CART_${Math.floor(100000 + Math.random() * 900000)}`;
//     const cart = this.ordersRepository.create({
//       code: randomCode,
//       status: 'cart',
//       user: { id: userId },
//     });
//     return this.ordersRepository.save(cart);
//   }

//   async update(id: number, updateData: Partial<Order>): Promise<Order> {
//     const order = await this.ordersRepository.findOne({ where: { id } });
//     if (!order) {
//       throw new NotFoundException(`Order with ID ${id} not found`);
//     }
//     const updatedOrder = Object.assign(order, updateData);
//     return await this.ordersRepository.save(updatedOrder);
//   }
// }
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order } from '../entities/orders.enity';
import { OrderItem } from 'src/entities/order_items.enity';
import { PurchasedItem } from '../entities/purchased-item.entity';
import { OrderGateway } from './order.gateway';
import * as nodemailer from 'nodemailer';
import * as PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(PurchasedItem)
    private purchasedRepository: Repository<PurchasedItem>,
    private dataSource: DataSource,
    private orderGateway: OrderGateway,
  ) {}

  findAll(): Promise<Order[]> {
    return this.ordersRepository.find({ relations: ['user', 'payment'] });
  }

  async findOrdersWithPurchasedItemsByUserId(userId: number): Promise<Order[]> {
    return this.ordersRepository.find({
      where: { user: { id: userId } },
      relations: ['user', 'order_items.product', 'purchased_items.product'],
    });
  }

  async findOne(id: number): Promise<Order> {
    if (!id || isNaN(id)) {
      throw new BadRequestException(`Invalid order ID: ${id}`);
    }

    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ['user', 'items', 'order_items.product'],
    });

    if (!order) {
      throw new NotFoundException(`Order with id ${id} not found`);
    }

    return order;
  }

  findByUserId(userId: number): Promise<Order[]> {
    return this.ordersRepository.find({
      where: { user: { id: userId } },
      relations: ['user', 'items', 'items.product'],
    });
  }

  /** Tạo đơn hàng & gửi hóa đơn PDF qua email */
  async create(orderData: Partial<Order>, userId: number): Promise<Order> {
    return await this.dataSource.transaction(async (manager) => {
      // Chuẩn bị items
      const orderItemsWithUser: Partial<OrderItem>[] =
        orderData.items?.map((item) => ({
          ...item,
          user_id: userId,
        })) || [];

      // Tạo order
      const newOrder = manager.create(Order, {
        ...orderData,
        items: orderItemsWithUser,
        user_id: userId,
      });

      const savedOrder = await manager.save(newOrder);

      // Load lại order đầy đủ
      const fullOrder = await manager.findOne(Order, {
        where: { id: savedOrder.id },
        relations: ['user', 'items', 'items.product'],
      });

      if (!fullOrder) {
        throw new BadRequestException('Không tìm thấy đơn hàng sau khi lưu');
      }

      // Gửi thông báo WebSocket tới admin
      this.orderGateway.sendNewOrderNotification({
        id: fullOrder.id,
        userName: fullOrder.user?.name || 'ẩn danh',
        message: `User ${fullOrder.user?.name || 'ẩn danh'} vừa đặt đơn hàng #${fullOrder.id}`,
      });

      // Gửi email hóa đơn PDF cho khách (nếu lỗi vẫn cho qua)
      try {
        await this.sendInvoiceEmailWithPDF(fullOrder);
      } catch (err) {
        console.error('❌ Lỗi gửi mail:', err.message);
      }

      return fullOrder;
    });
  }

  /** Tạo & gửi hóa đơn PDF */
  private async sendInvoiceEmailWithPDF(order: Order) {
    if (!order.user?.email) return;

    // 1. Tạo file PDF
    const pdfPath = path.join(process.cwd(), `invoice_${order.id}.pdf`);
    await this.generateInvoicePDF(order, pdfPath);

    // 2. Cấu hình SMTP
    const transporter = nodemailer.createTransport({
      host: 'levanduoc1004@gmail.com',
      port: 465, // hoặc 587
      secure: true, // true cho 465, false cho 587
      auth: {
        user: process.env.SMTP_USER, // đặt trong .env
        pass: process.env.SMTP_PASS, // app password
      },
    });

    // 3. Gửi email
    await transporter.sendMail({
      from: `"Shop Online" <${process.env.SMTP_USER}>`,
      to: order.user.email,
      subject: `Hóa đơn đơn hàng #${order.id}`,
      text: `Xin chào ${order.user?.name}, đây là hóa đơn của đơn hàng #${order.id}.`,
      attachments: [
        {
          filename: `invoice_${order.id}.pdf`,
          path: pdfPath,
        },
      ],
    });

    // 4. Xóa file tạm sau khi gửi
    fs.unlinkSync(pdfPath);
  }

  /** Sinh file PDF hóa đơn */
  private async generateInvoicePDF(order: Order, filePath: string) {
    return new Promise<void>((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // Font tiếng Việt
      const fontPath = path.join(
        process.cwd(),
        'src',
        'fonts',
        'DejaVuSans.ttf',
      );
      if (fs.existsSync(fontPath)) {
        doc.registerFont('DejaVu', fontPath);
        doc.font('DejaVu');
      }

      // Header
      doc.fontSize(20).text('HÓA ĐƠN MUA HÀNG', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Mã đơn hàng: ${order.id}`);
      doc.text(`Tên khách hàng: ${order.user?.name || ''}`);
      doc.text(`Email: ${order.user?.email || ''}`);
      doc.text(`Ngày đặt: ${new Date().toLocaleDateString('vi-VN')}`);
      doc.moveDown(2);

      // Bảng
      const tableTop = doc.y;
      const colX = [50, 120, 250, 320, 400];
      doc.fontSize(12)
        .text('Ảnh', colX[0], tableTop)
        .text('Tên sản phẩm', colX[1], tableTop)
        .text('Size', colX[2], tableTop)
        .text('SL', colX[3], tableTop)
        .text('Giá', colX[4], tableTop);
      doc
        .moveTo(50, doc.y + 5)
        .lineTo(550, doc.y + 5)
        .stroke();

      let y = doc.y + 10;
      order.items?.forEach((item) => {
        // Ảnh
        try {
          if (item.product?.thumbnail) {
            const fileName = path.basename(item.product.thumbnail);
            const imagePath = path.join(process.cwd(), 'uploads', fileName);
            if (fs.existsSync(imagePath)) {
              doc.image(imagePath, colX[0], y - 5, { width: 50, height: 50 });
            } else {
              doc.rect(colX[0], y - 5, 50, 50).stroke();
            }
          }
        } catch {
          doc.rect(colX[0], y - 5, 50, 50).stroke();
        }

        // Text
        doc.text(item.product?.name || '', colX[1], y, { width: 120 });
        doc.text(item.size || '-', colX[2], y);
        doc.text(item.quantity?.toString() || '0', colX[3], y);
        doc.text(`${item.price?.toLocaleString('vi-VN') || '0'} ₫`, colX[4], y);

        y += 60;
      });

      // Tổng cộng
      const total =
        order.items?.reduce(
          (sum, i) => sum + (i.price || 0) * (i.quantity || 0),
          0,
        ) || 0;
      doc.moveDown(2);
      doc.fontSize(14).text(`Tổng cộng: ${total.toLocaleString('vi-VN')} ₫`, {
        align: 'right',
      });

      doc.end();
      stream.on('finish', () => resolve());
      stream.on('error', (err) => reject(err));
    });
  }

  async remove(id: number): Promise<void> {
    if (!id || isNaN(id)) {
      throw new NotFoundException(`Invalid order ID: ${id}`);
    }
    const order = await this.ordersRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException(`Order with id ${id} not found`);
    await this.ordersRepository.delete(id);
  }

  async createCart(userId: number): Promise<Order> {
    const randomCode = `CART_${Math.floor(100000 + Math.random() * 900000)}`;
    const cart = this.ordersRepository.create({
      code: randomCode,
      status: 'cart',
      user: { id: userId },
    });
    return this.ordersRepository.save(cart);
  }

  async update(id: number, updateData: Partial<Order>): Promise<Order> {
    const order = await this.ordersRepository.findOne({ where: { id } });
    if (!order) throw new NotFoundException(`Order with ID ${id} not found`);
    return await this.ordersRepository.save({ ...order, ...updateData });
  }
}
