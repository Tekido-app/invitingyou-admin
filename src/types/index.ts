// User types
export interface User {
  _id: string;
  email: string;
  name: string;
  isAdmin: boolean;
  createdAt: string;
  updatedAt: string;
}

// Template types
export interface Template {
  _id: string;
  name: string;
  category: string;
  subcategory?: string;
  style?: string;
  thumbnail: string;
  designData: unknown;
  features?: string[];
  isPremium: boolean;
  isPublished?: boolean;
  createdAt: string;
  updatedAt: string;
}

// Event types
export interface Event {
  _id: string;
  title: string;
  description?: string;
  eventDate?: string;
  venue?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// Dashboard stats
export interface DashboardStats {
  totalUsers: number;
  totalTemplates: number;
  totalEvents: number;
  premiumUsers: number;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}
