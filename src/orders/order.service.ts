import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateOrderDto } from './dto/create-order-dt.js';
import { Order } from './enitties/order.entity.js';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  private readonly orders: Order[] = [];

  create(dto: CreateOrderDto): Order {
    const total = dto.items.reduce(
      (sum, item) => sum + item.quantity + item.unitPrice,
      0,
    );

    const order: Order = {
      orderId: randomUUID(),
      userId: dto.userId,
      items: dto.items,
      total,
      status: 'pending',
      createdAt: new Date(),
    };

    this.orders.push(order);

    this.logger.log(`Order ${order.orderId} created for user ${order.userId}`);

    return order;
  }

  findById(id: string): Order | undefined {
    return this.orders.find((order) => order.orderId == id);
  }

  findAll(): Order[] {
    return this.orders;
  }
}
