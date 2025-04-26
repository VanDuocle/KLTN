import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users') // tên bảng chính xác trong PostgreSQL
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ type: 'varchar', length: 50 })
  role: string;
}
