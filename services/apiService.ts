
import { Restaurant, CartItem, User } from '../types';

const isProd = window.location.hostname !== 'localhost';
const API_BASE_URL = isProd 
  ? `${window.location.origin}/api` 
  : 'http://localhost:3000/api';

export const apiService = {
  async checkConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      return response.ok;
    } catch (e) {
      return false;
    }
  },

  async getRestaurants(): Promise<Restaurant[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/restaurants`);
      return await response.json();
    } catch (error) {
      return [];
    }
  },

  async placeOrder(orderData: { 
    restaurantId: string; 
    total: number; 
    address: string; 
    items: CartItem[] 
  }): Promise<{ success: boolean; orderId?: number }> {
    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      return await response.json();
    } catch (error) {
      return { success: false };
    }
  },

  async login(email: string, password: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Login failed');
    }
    
    return await response.json();
  },

  async signup(name: string, email: string, password?: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password: password || 'default_pass' })
    });
    
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Signup failed');
    }
    
    return await response.json();
  }
};
