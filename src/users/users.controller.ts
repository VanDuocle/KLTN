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
  Put,
  UseInterceptors,
  UploadedFile,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from '../entities/users.enity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ChangePasswordDto } from '../auth/dto/change-password.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

// Định nghĩa interface cho req có user
interface AuthRequest extends Request {
  user?: {
    id: number | string;
  };
}

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@Req() req: AuthRequest) {
    if (!req.user) {
      throw new UnauthorizedException('User not found in request');
    }
    const userId = Number(req.user.id);
    if (isNaN(userId)) {
      throw new UnauthorizedException('Invalid user id');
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
    @Req() req: AuthRequest,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    if (!req.user) {
      throw new UnauthorizedException('User not found in request');
    }
    const userId = Number(req.user.id);
    return this.usersService.changePassword(userId, changePasswordDto);
  }

  @Patch(':id')
  updateUserRole(@Param('id') id: number, @Body() body: { role: string }) {
    return this.usersService.updateRole(+id, body.role);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @Req() req: AuthRequest,
    @Body() updateData: Partial<User>,
  ) {
    if (!req.user) {
      throw new UnauthorizedException('User not found in request');
    }
    const userId = Number(req.user.id);
    return this.usersService.updateUser(userId, updateData);
  }
@Post('upload-avatar')
@UseGuards(JwtAuthGuard)
@UseInterceptors(
  FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/avatars',
      filename: (req, file, callback) => {
        const request = req as unknown as AuthRequest;
        if (!request.user) {
          return callback(new Error('User info not found'), '');
        }
        const userId = request.user.id;
        const uniqueSuffix = Date.now();
        const ext = extname(file.originalname);
        const filename = `avatar_${userId}_${uniqueSuffix}${ext}`;
        callback(null, filename);
      },
    }),
    fileFilter: (req, file, callback) => {
  if (!file.mimetype.startsWith('image/')) {
    return callback(new Error('Only image files are allowed!'), false);
  }
  callback(null, true);
},


    limits: {
      fileSize: 2 * 1024 * 1024, // 2MB
    },
  }),
)
async uploadAvatar(
  @Req() req: AuthRequest,
  @UploadedFile() file: Express.Multer.File,
) {
  if (!req.user) {
    throw new UnauthorizedException('User not found in request');
  }
  if (!file) {
    throw new Error('File not uploaded');
  }

  const userId = Number(req.user.id);
  if (isNaN(userId)) {
    throw new UnauthorizedException('Invalid user id');
  }

  const avatarFilename = file.filename;

  const updatedUser = await this.usersService.updateUser(userId, {
    thumbnail: avatarFilename,
  });

  return {
    message: 'Avatar uploaded successfully',
    avatarUrl: `/uploads/avatars/${avatarFilename}`,
    user: updatedUser,
  };
}
}