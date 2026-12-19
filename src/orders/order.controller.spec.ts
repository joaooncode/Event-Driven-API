import { NotFoundException } from '@nestjs/common';
import { OrdersController } from './order.controller.js';
import { OrdersService } from './order.service.js';

describe('OrdersController.findById', () => {
  const service = new OrdersService();
  const controller = new OrdersController(service);

  it('returns the order with the given id', () => {
    const order = service.create({ userId: 'user-1', items: [] });

    expect(controller.findById(order.orderId)).toBe(order);
  });

  it('throws NotFoundException for an unknown id', () => {
    expect(() => controller.findById('unknown')).toThrow(NotFoundException);
  });
});
