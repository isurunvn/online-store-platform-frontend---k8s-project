import api from '../axios';
import { User, Address } from '../../types';

export const userService = {
  // Also creates the profile on a customer's first visit, so call it before the address APIs.
  getMe: async (): Promise<User> => {
    const response = await api.get<User>('/api/users/me');
    return response.data;
  },
  updateMe: async (data: Partial<User>): Promise<User> => {
    const response = await api.put<User>('/api/users/me', data);
    return response.data;
  },
  getAddresses: async (): Promise<Address[]> => {
    const response = await api.get<Address[]>('/api/users/address');
    return response.data;
  },
  addAddress: async (data: Address): Promise<Address> => {
    const response = await api.post<Address>('/api/users/address', data);
    return response.data;
  },
  deleteAddress: async (id: number): Promise<void> => {
    await api.delete(`/api/users/address/${id}`);
  },
};
