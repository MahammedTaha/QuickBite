
export interface Dish {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  calories?: number;
}

export interface Restaurant {
  id: string;
  name: string;
  rating: number;
  deliveryTime: string;
  minOrder: number;
  image: string;
  categories: string[];
  menu: Dish[];
  isPromoted?: boolean;
}

export interface CartItem extends Dish {
  restaurantId: string;
  restaurantName: string;
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  avatar?: string;
}
