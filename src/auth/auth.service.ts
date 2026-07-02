// import {
//   forwardRef,
//   Inject,
//   Injectable,
//   UnauthorizedException,
// } from '@nestjs/common';
// import { UsersService } from '../users/users.service';
// import { JwtService } from '@nestjs/jwt';
// import { User } from '../entities/users.enity';
// import { OrdersService } from '../orders/orders.service';
// import { Repository } from 'typeorm';
// import { InjectRepository } from '@nestjs/typeorm'; // <-- thêm import này
// import * as faceapi from 'face-api.js';
// import * as canvas from 'canvas';
// import { join } from 'path';
// import { readFileSync } from 'fs';

// @Injectable()
// export class AuthService {
//   constructor(
//     @InjectRepository(User)
//     private readonly userRepository: Repository<User>,
//     private readonly usersService: UsersService,
//     private readonly jwtService: JwtService,
//     @Inject(forwardRef(() => OrdersService))
//     private readonly ordersService: OrdersService,
//   ) {}

//   async validateUser(email: string, password: string): Promise<User> {
//     const user = await this.usersService.findByEmail(email);
//     if (!user) {
//       throw new UnauthorizedException('Invalid credentials');
//     }
//     const isPasswordValid = await user.checkPassword(password);
//     if (!isPasswordValid) {
//       throw new UnauthorizedException('Invalid credentials');
//     }
//     return user;
//   }

//   login(user: User) {
//     const payload = { sub: user.id, email: user.email, role: user.role };
//     return {
//       access_token: this.jwtService.sign(payload),
//       id: user.id,
//       name: user.name,
//       email: user.email,
//       role: user.role,
//       thumbnail: user.thumbnail, // nếu có
//     };
//   }

//   async register(
//     email: string,
//     password: string,
//     role: string | undefined,
//     name: string,
//   ) {
//     role = role || 'user';

//     const existing = await this.usersService.findByEmail(email);
//     if (existing) throw new UnauthorizedException('Email already exists');

//     const user = await this.usersService.createUser(
//       email,
//       password,
//       role,
//       name,
//     );

//     await this.ordersService.createCart(user.id);

//     return this.login(user);
//   }

//   async loginGoogleUser(profile: any) {
//     const email = profile.email;
//     let user = await this.userRepository.findOne({ where: { email } });
//     if (!user) {
//       // Nếu user chưa tồn tại, tạo mới
//       user = await this.userRepository.save({
//         email,
//         name: profile.firstName + ' ' + profile.lastName,
//         role: 'user',
//         avatar: profile.picture,
//       });
//     }
//     return user;
//   }

//   async createJwt(user: any) {
//     return this.jwtService.sign({
//       sub: user.id,
//       email: user.email,
//       role: user.role,
//     });
//   }
// }
import {
  forwardRef,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { User } from '../entities/users.enity';
import { OrdersService } from '../orders/orders.service';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import * as faceapi from 'face-api.js';
import * as canvas from 'canvas';
import { join } from 'path';
import { writeFileSync } from 'fs';

const { Canvas, Image, ImageData } = canvas;

// Monkey patch cho môi trường NodeJS
faceapi.env.monkeyPatch({
  Canvas: Canvas as unknown as typeof HTMLCanvasElement,
  Image: Image as unknown as typeof HTMLImageElement,
  ImageData: ImageData as unknown as typeof globalThis.ImageData, // fix kiểu
});

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @Inject(forwardRef(() => OrdersService))
    private readonly ordersService: OrdersService,
  ) {}

  async validateUser(email: string, password: string): Promise<User> {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isPasswordValid = await user.checkPassword(password);
    if (!isPasswordValid) throw new UnauthorizedException('Invalid credentials');

    return user;
  }

  login(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      thumbnail: user.thumbnail,
    };
  }

  async register(
    email: string,
    password: string,
    role: string | undefined,
    name: string,
  ) {
    role = role || 'user';
    const existing = await this.usersService.findByEmail(email);
    if (existing) throw new UnauthorizedException('Email already exists');

    const user = await this.usersService.createUser(email, password, role, name);
    await this.ordersService.createCart(user.id);
    return this.login(user);
  }

  async loginGoogleUser(profile: any) {
    const email = profile.email;
    let user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      user = await this.userRepository.save({
        email,
        name: profile.firstName + ' ' + profile.lastName,
        role: 'user',
        avatar: profile.picture,
      });
    }
    return user;
  }

  async createJwt(user: any) {
    return this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
  }

  // Load model 1 lần
  private async loadModels() {
    const modelsPath = join(__dirname, '..', 'models');
    await faceapi.nets.ssdMobilenetv1.loadFromDisk(modelsPath);
    await faceapi.nets.faceLandmark68Net.loadFromDisk(modelsPath);
    await faceapi.nets.faceRecognitionNet.loadFromDisk(modelsPath);
  }

  // Login bằng khuôn mặt
  async loginByFace(imageData: string) {
    await this.loadModels();

    // Lưu ảnh tạm từ base64
    const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
    const tempImagePath = join(__dirname, '..', 'temp_face.png');
    writeFileSync(tempImagePath, base64Data, 'base64');

    // Load ảnh từ file
    const img = (await canvas.loadImage(tempImagePath)) as unknown as HTMLImageElement;

    // Detect & lấy descriptor
    const detection = await faceapi
      .detectSingleFace(img)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) {
      throw new UnauthorizedException('Không nhận diện được khuôn mặt');
    }

    // Lấy tất cả user và so khớp
    const users = await this.userRepository.find();
    for (const user of users) {
      if (!user.thumbnail) continue; // bỏ qua nếu không có ảnh

      const userImg = await canvas.loadImage(user.thumbnail);
      const userDetection = await faceapi
        .detectSingleFace(userImg as unknown as HTMLImageElement)
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!userDetection) continue;

      const distance = faceapi.euclideanDistance(
        detection.descriptor,
        userDetection.descriptor,
      );

      if (distance < 0.6) {
        // Match thành công
        return this.login(user);
      }
    }

    throw new UnauthorizedException('Khuôn mặt không trùng khớp');
  }
}
