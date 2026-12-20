import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateOrderDto } from './dto/create-order-dt.js';
import { Order } from './enitties/order.entity.js';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ORDER_EVENTS } from './events/order-events.constants.js';
import { OrderCreatedEvent } from './events/order-created.event.js';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  private readonly orders: Order[] = [];

  constructor(private readonly eventEmmitter: EventEmitter2) {}

  create(dto: CreateOrderDto): Order {
    const total = dto.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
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

    this.eventEmmitter.emit(
      ORDER_EVENTS.CREATED,
      new OrderCreatedEvent(
        order.orderId,
        order.userId,
        order.items,
        order.total,
      ),
    );

    return order;
  }

  findById(id: string): Order | undefined {
    return this.orders.find((order) => order.orderId == id);
  }

  findAll(): Order[] {
    return this.orders;
  }
}
