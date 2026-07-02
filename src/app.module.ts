import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductModule } from './product/product.module';
import { CategoriesModule } from './categories/categories.module';
import { OrdersModule } from './orders/orders.module';
import { UsersModule } from './users/users.module';
import { OrderItemsModule } from './order_items/order_items.module';
import { AuthModule } from './auth/auth.module';
import { PaymentsModule } from './payment/payments.module';
import { ProductSubModule } from './product-sub/product-sub.module';
import { PurchasedItemModule } from './orders/purchased-item/purchased-item.module';
import { ConfigModule } from '@nestjs/config';
import { ChatModule } from './chat-ai/chat-ai.module';
import { DiscountCodesService } from './discount-codes/discount-codes.service';
import { DiscountCodesController } from './discount-codes/discount-codes.controller';
import { DiscountCodesModule } from './discount-codes/discount-codes.module';
import { UserDiscountCodeModule } from './user-discount-code/user-discount-code.module';
import { CheckoutModule } from './checkout/checkout.module';
import { MessagesModule } from './messages/messages.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'postgres',
      database: 'shop',
      synchronize: false,
      logging: true,
      entities: ['dist/entities/*.js'],
      migrations: ['dist/migrations/*.js'],
      migrationsRun: true,
      autoLoadEntities: true,
    }),
    ProductModule,
    CategoriesModule,
    OrdersModule,
    OrderItemsModule,
    UsersModule,
    AuthModule,
    PaymentsModule,
    ProductSubModule,
    PurchasedItemModule,
    ChatModule,
    DiscountCodesModule,
    UserDiscountCodeModule,
    CheckoutModule,
    MessagesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
