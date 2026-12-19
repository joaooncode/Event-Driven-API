import { OrderItemDto } from '../dto/create-order-dt.js';

export type OrderStatus = 'pending' | 'confirmed' | 'failed';

export class Order {
  orderId!: string;
  userId!: string;
  items!: OrderItemDto[];
  total!: number;
  status!: OrderStatus;
  createdAt!: Date;
}
