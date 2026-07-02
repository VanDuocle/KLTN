import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../entities/users.enity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  findAll(): Promise<User[]> {
    return this.repo.find();
  }

  findOne(id: number): Promise<User | null> {
    return this.repo.findOne({
      where: { id },
      select: [
      'id',
      'email',
      'name',
      'role',
      'thumbnail',
      'phone',
      'gender',
      'birthDate',
      'city',
      'district',
      'address',
    ],
    });
  }

  async create(user: Partial<User>): Promise<User> {
    const newUser = this.repo.create(user);
    return this.repo.save(newUser);
  }

  async remove(id: number): Promise<void> {
    await this.repo.delete(id);
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const user = await this.repo.findOne({ where: { email } });
    return user === null ? undefined : user;
  }

  async createUser(
    email: string,
    password: string,
    role: string = 'user',
    name: string,
  ) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = this.repo.create({
      email,
      password: hashedPassword,
      role,
      name,
    });
    return this.repo.save(user);
  }

  async changePassword(
    userId: number,
    dto: { oldPassword: string; newPassword: string },
  ) {
    const user = await this.repo.findOne({
      where: { id: userId },
      select: ['id', 'password'],
    });

    if (!user) {
      throw new Error('User not found');
    }

    const isMatch = await bcrypt.compare(dto.oldPassword, user.password);
    if (!isMatch) {
      throw new Error('Old password is incorrect');
    }

    user.password = dto.newPassword;
    return this.repo.save(user);
}
  async updateRole(id: number, role: string): Promise<User> {
  const user = await this.repo.findOneBy({ id });
    if (!user) throw new NotFoundException('User not found');

  user.role = role;
    return this.repo.save(user);
}
  async updateUser(id: number, updateData: Partial<User>): Promise<User> {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    Object.assign(user, updateData);
    return this.repo.save(user);
  }


}
