import {
  Controller,
  Post,
  Body,
  Get,
  Query,
  Res,
  BadRequestException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import * as qs from 'qs';
import { Response } from 'express';

@Controller('checkout')
export class CheckoutController {
  private vnp_Url = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
  private vnp_TmnCode = 'UX8XECUL';
  private vnp_HashSecret = 'YJRI7EXKCX2R6EB99M1KRRPYLWRUXVQI';

  @Post('vnpay')
  async createVNPayUrl(
    @Body() body: { totalAmount: number; returnUrl: string },
  ) {
    const orderId = `DH${Date.now()}`;
    const amount = Math.floor((body.totalAmount || 0) * 100); // VNPay nhân 100
    if (amount <= 0) throw new BadRequestException('Tổng tiền không hợp lệ');

    const date = new Date();
    const vnp_CreateDate =
      date.getFullYear().toString() +
      ('0' + (date.getMonth() + 1)).slice(-2) +
      ('0' + date.getDate()).slice(-2) +
      ('0' + date.getHours()).slice(-2) +
      ('0' + date.getMinutes()).slice(-2) +
      ('0' + date.getSeconds()).slice(-2);

    const vnp_Params = {
      vnp_Version: '2.1.0',
      vnp_Command: 'pay',
      vnp_TmnCode: this.vnp_TmnCode,
      vnp_Amount: amount,
      vnp_CurrCode: 'VND',
      vnp_TxnRef: orderId,
      vnp_OrderInfo: `Thanh toán đơn hàng ${orderId}`,
      vnp_OrderType: 'billpayment',
      vnp_Locale: 'vn',
      vnp_ReturnUrl: body.returnUrl, // lấy từ frontend
      vnp_CreateDate
    };

    const sortedParams = Object.keys(vnp_Params).sort().reduce((acc: any, key) => {
      acc[key] = vnp_Params[key];
      return acc;
    }, {});

    const signData = qs.stringify(sortedParams, { encode: false });
    const hmac = crypto.createHmac('sha512', this.vnp_HashSecret);
    const vnp_SecureHash = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    const vnp_PaymentUrl = this.vnp_Url + '?' + qs.stringify({ ...sortedParams, vnp_SecureHash });

    console.log('VNPay URL:', vnp_PaymentUrl);
    return { vnp_PaymentUrl };
  }

  @Get('vnpay-return')
  handleVNPayReturn(@Query() query: any, @Res() res: Response) {
    const secureHash = query.vnp_SecureHash;
    delete query.vnp_SecureHash;
    delete query.vnp_SecureHashType;

    const sortedParams = Object.keys(query).sort().reduce((acc: any, key) => {
      acc[key] = query[key];
      return acc;
      }, {});

    const signData = qs.stringify(sortedParams, { encode: false });
    const hmac = crypto.createHmac('sha512', this.vnp_HashSecret);
    const checkHash = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    console.log('VNPay callback query:', query);
    console.log('HMAC check:', secureHash === checkHash);

    if (secureHash === checkHash && query.vnp_ResponseCode === '00') {
      console.log('VNPay thanh toán thành công', query);
      res.redirect('/order-success');
    } else {
      console.log('VNPay thanh toán thất bại', query);
      res.redirect('/order-failed');
    }
  }
  @Post('cod')
  async codCheckout(@Body() body: { userId: number; cart: any }) {
    // Lưu đơn hàng COD vào DB
    console.log('COD order payload:', body);
    return { status: 'success', method: 'cod', orderId: `COD${Date.now()}` };
  }

}
