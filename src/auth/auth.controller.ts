import {
  Controller,
  Post,
  Body,
  Get,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  register(
    @Body()
    body: {
      email: string;
      password: string;
      role?: string;
      name: string;
    },
  ) {
    const { email, password, role, name } = body;
    return this.authService.register(email, password, role, name);
  }

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    const user = await this.authService.validateUser(body.email, body.password);
    return this.authService.login(user);
  }
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleLogin() {
    // Passport sẽ redirect tới Google
  }

  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    // Google trả về user profile
    const userProfile = req.user;

    // 1. Tạo hoặc cập nhật user trong DB
    const user = await this.authService.loginGoogleUser(userProfile);

    // 2. Tạo JWT (hoặc session)
    const token = await this.authService.createJwt(user);

    // 3. Redirect về frontend kèm token (hoặc lưu cookie)
    res.redirect(`http://localhost:4200/login-success?token=${token}`);
  }
  @Post('login-face')
    async loginByFace(@Body() body: { imageData: string }) {
      return this.authService.loginByFace(body.imageData);
    }

}
