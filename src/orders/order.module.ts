import { Module } from '@nestjs/common';

import { OrdersController } from './order.controller.js';
import { OrdersService } from './order.service.js';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
