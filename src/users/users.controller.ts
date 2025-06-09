import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from '../entities/users.enity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ChangePasswordDto } from '../auth/dto/change-password.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@Req() req: { user: { id: number | string } }) {
    const userId = Number(req.user.id);
    if (isNaN(userId)) {
      throw new Error('Invalid user id');
    }
    return this.usersService.findOne(userId);
  }

  @Get()
  findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<User | null> {
    return this.usersService.findOne(+id);
  }

  @Post()
  create(@Body() user: Partial<User>): Promise<User> {
    return this.usersService.create(user);
  }

  @Delete(':id')
  remove(@Param('id') id: number): Promise<void> {
    return this.usersService.remove(+id);
  }


  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @Req() req: { user: { id: number | string } },
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    const userId = Number(req.user.id);
    return this.usersService.changePassword(userId, changePasswordDto);
  }
}
