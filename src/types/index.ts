export interface User {
  id: number;
  keycloakUserId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}

export interface Address {
  id?: number;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  productCount: number;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  imageUrl?: string;
  price: number;
  stockQuantity: number;
  categoryId: number;
  categoryName?: string;
}

export interface ProductFilters {
  search?: string;
  categoryId?: number;
  inStock?: boolean;
  sort?: string;
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface OrderItem {
  id?: number;
  productId: number;
  productName?: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: number;
  userId: string;
  customerEmail?: string;
  shippingAddress?: string;
  orderStatus: OrderStatus;
  nextStatuses: OrderStatus[];
  totalAmount: number;
  createdAt: string;
  orderItems: OrderItem[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CreateOrderRequest {
  items: { productId: number; quantity: number }[];
  addressId?: number;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  page: number;
  last: boolean;
}
