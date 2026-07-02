import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Category } from './categories.enity';
import { OrderItem } from './order_items.enity';
import { ProductImage } from './product-image.entity';
import { ProductColor } from './product-color.entity';
import { ProductSize } from './product-size.entity';
import { ProductStock } from './product-stock.entity';
import { ProductReview } from './product-review.entity';
import { PurchasedItem } from './purchased-item.entity';
@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  thumbnail: string;

  @Column({ type: 'float', nullable: true })
  price: number;

  @Column({ type: 'int', nullable: true })
  quantity: number;

  @ManyToOne(() => Category, (Category) => Category.products, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column({ type: 'int', nullable: true })
  category_id: number;

  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
    nullable: true,
  })
  created_at: Date;

  @Column({ type: 'int', default: 0, nullable: true })
  view: number;
  @OneToMany(() => OrderItem, (orderItem) => orderItem.product)
  orderItems: OrderItem[];
  @OneToMany(() => ProductImage, (image) => image.product)
  images: ProductImage[];

  @OneToMany(() => ProductColor, (color) => color.product)
  colors: ProductColor[];

  @OneToMany(() => ProductSize, (size) => size.product)
  sizes: ProductSize[];

  @OneToMany(() => ProductStock, (stock) => stock.product)
  stocks: ProductStock[];
  @OneToMany(() => ProductReview, (review) => review.product)
  reviews: ProductReview[];
  // @ManyToOne(() => User, (user) => user.purchased_items)
  // @JoinColumn({ name: 'user_id' })
  // user: User;
  @OneToMany(() => PurchasedItem, (item) => item.product)
  purchased_items: PurchasedItem[];

  

}
