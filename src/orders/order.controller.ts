import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';

import { CreateOrderDto } from './dto/create-order-dt.js';
import { OrdersService } from './order.service.js';
import { Order } from './enitties/order.entity.js';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Body() dto: CreateOrderDto) {
    return this.ordersService.create(dto);
  }

  @Get()
  findAll(): Order[] {
    return this.ordersService.findAll();
  }

  @Get(':orderId')
  findById(@Param('orderId') orderId: string): Order {
    const order = this.ordersService.findById(orderId);

    if (!order) {
      throw new NotFoundException();
    }

    return order;
  }
}
