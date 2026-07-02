import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../entities/payment.entity';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepo: Repository<Payment>,
  ) {}

  async create(paymentData: Partial<Payment>) {
    const payment = this.paymentRepo.create(paymentData);
    return await this.paymentRepo.save(payment);
  }

  async findAll() {
    return await this.paymentRepo.find({
      relations: {
        order: {
          purchased_items: {
            product: true,
          },
          user: true,
        },
      },
      order: {
        createdAt: 'DESC', // 🔹 đơn hàng mới nhất lên đầu
      },
    });
  }

  async findAllByUserId(userId: number) {
    return await this.paymentRepo.find({
      relations: {
        order: {
          purchased_items: {
            product: true,
          },
          user: true,
        },
      },
      where: {
        order: {
          user: {
            id: userId,
          },
        },
      },
      order: {
        createdAt: 'DESC', // 🔹 đơn hàng mới nhất lên đầu
      },
    });
  }

  async findByCode(code: string) {
    const formattedCode = code.trim().toUpperCase();
    return await this.paymentRepo.findOne({
      where: { code: formattedCode },
      relations: [
        'order',
        'order.purchased_items',
        'order.purchased_items.product',
      ],
    });
  }

  async updateStatus(id: number, status: string): Promise<Payment> {
    const payment = await this.paymentRepo.findOne({ where: { id } });

    if (!payment) {
      throw new NotFoundException('Không tìm thấy thanh toán');
    }

    payment.paymentStatus = status;
    return await this.paymentRepo.save(payment);
  }

  // Thêm hàm update để sửa đổi payment (ví dụ trạng thái)
  async update(id: number, updateData: Partial<Payment>): Promise<Payment> {
    const payment = await this.paymentRepo.findOne({ where: { id } });
    if (!payment) {
      throw new NotFoundException('Không tìm thấy thanh toán');
    }
    Object.assign(payment, updateData);
    return await this.paymentRepo.save(payment);
  }
  // payments.service.ts
  async getDashboardStats() {
    const payments = await this.paymentRepo.find();

    // Doanh thu tháng
    const monthlyEarnings = payments
      .filter(p => {
        const date = new Date(p.createdAt);
        return (
          date.getMonth() === new Date().getMonth() &&
          date.getFullYear() === new Date().getFullYear()
        );
      })
      .reduce((sum, p) => sum + Number(p.totalAmount), 0);

    // Doanh thu năm
    const annualEarnings = payments
      .filter(p => {
        const date = new Date(p.createdAt);
        return date.getFullYear() === new Date().getFullYear();
      })
      .reduce((sum, p) => sum + Number(p.totalAmount), 0);

    // Số lượng đơn hàng (thanh toán)
    const totalPayments = payments.length;

    // Nhiệm vụ ví dụ (có thể đổi thành logic thật)
    const tasksCompleted = 50; // Hoặc tính dựa vào status

    return {
      monthlyEarnings,
      annualEarnings,
      tasksCompleted,
      totalPayments
    };
  }
    async getChartData() {
    const payments = await this.paymentRepo.find();
    
    const monthlyData = Array(12).fill(0); // 12 tháng

    payments.forEach(p => {
      const date = new Date(p.createdAt);
      if (date.getFullYear() === new Date().getFullYear()) {
        monthlyData[date.getMonth()] += Number(p.totalAmount);
      }
    });

    return {
      labels: [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ],
      datasets: [
        {
          label: 'Doanh thu',
          data: monthlyData,
          backgroundColor: '#4e73df'
        }
      ]
    };
  }
   async getDoughnutData() {
  // Lấy dữ liệu thực tế từ DB
  const payments = await this.paymentRepo.find();

  // Giả sử phân loại theo phương thức thanh toán
    const codCount = payments.filter(p => p.paymentMethod === 'cod').length;
    const bankCount = payments.filter(p => p.paymentMethod === 'bank').length;
    const eWalletCount = payments.filter(
      (p) => p.paymentMethod === 'momo',
    ).length;

    return {
      labels: ['COD', 'Chuyển khoản', 'Ví điện tử'],
      values: [codCount, bankCount, eWalletCount],
      colors: ['#36A2EB', '#FFCE56', '#FF6384']
    };
  }
  async getTopCustomers(limit = 5) {
    const payments = await this.paymentRepo.find({
      relations: { order: { user: true } },
    });
    const map: Record<string, { name: string; total: number }> = {};

    payments.forEach(p => {
      if (!p.order?.user) return;
      const id = p.order.user.id;
      if (!map[id]) {
        map[id] = { name: p.order.user.fullName, total: 0 };
      }
      map[id].total += Number(p.totalAmount) || 0;
    });

    return Object.values(map)
      .sort((a, b) => b.total - a.total)
      .slice(0, limit);
  }

  // === Tỷ lệ đơn hàng thành công / thất bại ===
  async getOrderSuccessFailRate() {
    const payments = await this.paymentRepo.find();
    const success = payments.filter(
      (p) => this.normalizeText(p.paymentStatus) === 'confirmed',
    ).length;
    const fail = payments.filter(
      (p) => this.normalizeText(p.paymentStatus) === 'cancelled',
    ).length;

    return {
      labels: ['Thành công', 'Thất bại'],
      values: [success, fail],
      colors: ['#4BC0C0', '#FF6384']
    };
  }
  private normalizeText(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD') // tách dấu ra
      .replace(/[\u0300-\u036f]/g, ''); // xóa dấu
  }


  // === Top sản phẩm bán chạy ===
  async getTopSellingProducts(limit = 5) {
    const payments = await this.paymentRepo.find({
      relations: { order: { purchased_items: { product: true } } }
    });

    const map: Record<string, { name: string; quantity: number }> = {};

    payments.forEach(p => {
      p.order?.purchased_items?.forEach((item) => {
        if (!item.product) return;
        const id = item.product.id;
        if (!map[id]) {
          map[id] = { name: item.product.name, quantity: 0 };
        }
        map[id].quantity += item.quantity || 0;
      });
    });

    return Object.values(map)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, limit);
  }
  async findAllIncludingCancelled() {
    return await this.paymentRepo.find({
      relations: {
        order: {
          purchased_items: {
            product: true,
          },
          user: true,
        },
      },
      order: {
        createdAt: 'DESC', // mới nhất lên đầu
      },
    });
  }
  async getRevenueDeliveredOrders() {
    const payments = await this.paymentRepo.find();

    // Lọc đơn hàng đã giao thành công
    const deliveredPayments = payments.filter(
      (p) => this.normalizeText(p.paymentStatus) === 'delivered'
    );

    const totalRevenue = deliveredPayments.reduce(
      (sum, p) => sum + Number(p.totalAmount),
      0
    );

    return totalRevenue;
  }
}
