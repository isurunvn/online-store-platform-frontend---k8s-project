import api from '../axios';
import { Product, Category, PagedResponse, ProductFilters } from '../../types';

export const productService = {
  getProducts: async (page = 0, size = 10, filters: ProductFilters = {}): Promise<PagedResponse<Product>> => {
    const query = new URLSearchParams({ page: String(page), size: String(size) });
    if (filters.search) query.set('search', filters.search);
    if (filters.categoryId) query.set('categoryId', String(filters.categoryId));
    if (filters.inStock) query.set('inStock', 'true');
    if (filters.sort) query.set('sort', filters.sort);
    const response = await api.get<PagedResponse<Product>>(`/api/products?${query}`);
    return response.data;
  },
  getProductById: async (id: number | string): Promise<Product> => {
    const response = await api.get<Product>(`/api/products/${id}`);
    return response.data;
  },
  createProduct: async (data: Partial<Product>): Promise<Product> => {
    const response = await api.post<Product>('/api/products', data);
    return response.data;
  },
  updateProduct: async (id: number, data: Partial<Product>): Promise<Product> => {
    const response = await api.put<Product>(`/api/products/${id}`, data);
    return response.data;
  },
  deleteProduct: async (id: number): Promise<void> => {
    await api.delete(`/api/products/${id}`);
  },
  getCategories: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>('/api/categories');
    return response.data;
  },
  createCategory: async (name: string, description?: string): Promise<Category> => {
    const response = await api.post<Category>('/api/categories', description ? { name, description } : { name });
    return response.data;
  },
  updateCategory: async (id: number, name: string, description?: string): Promise<Category> => {
    const response = await api.put<Category>(`/api/categories/${id}`, { name, description });
    return response.data;
  },
  deleteCategory: async (id: number): Promise<void> => {
    await api.delete(`/api/categories/${id}`);
  },
};
