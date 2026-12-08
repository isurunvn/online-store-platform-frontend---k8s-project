import api from '../axios';
import { Order, OrderStatus, CreateOrderRequest } from '../../types';

export const orderService = {
  createOrder: async (data: CreateOrderRequest): Promise<Order> => {
    const response = await api.post<Order>('/api/orders', data);
    return response.data;
  },
  getMyOrders: async (): Promise<Order[]> => {
    const response = await api.get<Order[]>('/api/orders');
    return response.data;
  },
  cancelOrder: async (id: number): Promise<Order> => {
    const response = await api.put<Order>(`/api/orders/${id}/cancel`);
    return response.data;
  },
  getAllOrders: async (): Promise<Order[]> => {
    const response = await api.get<Order[]>('/api/orders/admin');
    return response.data;
  },
  updateStatus: async (id: number, status: OrderStatus): Promise<Order> => {
    const response = await api.put<Order>(`/api/orders/${id}/status`, { status });
    return response.data;
  },
};
