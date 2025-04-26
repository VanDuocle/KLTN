import { DataSource } from 'typeorm';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'postgres',
  database: 'shop',
  entities: ['src/entities/**/*.ts'],
  migrations: ['src/migration/**/*.ts'],
  synchronize: false,
  logging: true,
});
