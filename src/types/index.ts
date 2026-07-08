// ─── Auth ─────────────────────────────────────────────────────────────────────
export type Role = 'customer' | 'vendor' | 'driver' | 'admin' | 'super_admin'

export interface User {
  id: string
  first_name: string
  last_name: string
  email: string
  phone: string
  role: Role
  is_email_verified: boolean
  is_active: boolean
  profile_image_url: string
  created_at: string
}

export interface TokenPair {
  access_token: string
  refresh_token: string
  expires_at: string
}

export interface AuthState {
  user: User | null
  tokens: TokenPair | null
  isAuthenticated: boolean
}

// ─── Restaurant ───────────────────────────────────────────────────────────────
export type RestaurantStatus = 'pending' | 'approved' | 'suspended' | 'rejected'

export interface Restaurant {
  id: string
  owner_id: string
  name: string
  description: string
  phone: string
  email: string
  address_line1: string
  city: string
  province: string
  postal_code: string
  latitude: number
  longitude: number
  logo_url: string
  banner_url: string
  status: RestaurantStatus
  is_open: boolean
  delivery_radius_km: number
  min_order_amount: number
  avg_prep_time_mins: number
  commission_rate: number
  rating: number
  total_reviews: number
  is_featured: boolean
  is_sponsored: boolean
  subscription_tier: 'basic' | 'premium'
  created_at: string
}

// ─── Menu ─────────────────────────────────────────────────────────────────────
export interface Category {
  id: string
  restaurant_id: string
  name: string
  description: string
  image_url: string
  sort_order: number
  is_active: boolean
  created_at: string
}

export interface MenuItem {
  id: string
  category_id: string
  restaurant_id: string
  name: string
  description: string
  price: number
  image_url: string
  is_available: boolean
  is_popular: boolean
  calories: number
  prep_time_mins: number
  tags: string[]
  sort_order: number
  extra_groups?: ExtraGroup[]
}

export interface ExtraGroup {
  id: string
  menu_item_id: string
  name: string
  is_required: boolean
  min_selections: number
  max_selections: number
  extras: Extra[]
}

export interface Extra {
  id: string
  extra_group_id: string
  name: string
  price: number
  is_available: boolean
}

// ─── Orders ───────────────────────────────────────────────────────────────────
export type OrderStatus =
  | 'pending' | 'accepted' | 'preparing' | 'ready'
  | 'driver_assigned' | 'en_route' | 'delivered'
  | 'cancelled' | 'refunded'

export interface Order {
  id: string
  customer_id: string
  restaurant_id: string
  driver_id?: string
  status: OrderStatus
  subtotal: number
  delivery_fee: number
  discount_amount: number
  total_amount: number
  promo_code: string
  special_note: string
  delivery_address: string
  estimated_time_mins: number
  cancel_reason: string
  created_at: string
  items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  menu_item_id: string
  name: string
  quantity: number
  unit_price: number
  total_price: number
  special_note: string
}

// ─── Analytics ────────────────────────────────────────────────────────────────
export interface Analytics {
  today_sales: number
  weekly_sales: number
  monthly_sales: number
  total_orders: number
  avg_order_value: number
  avg_rating: number
  total_reviews: number
  top_items: { name: string; units_sold: number }[]
}

// ─── Admin ────────────────────────────────────────────────────────────────────
export interface AdminStats {
  users: number
  vendors: number
  drivers: number
  total_orders: number
  today_orders: number
  today_revenue: number
  monthly_revenue: number
  platform_earnings: number
  pending_vendors: number
  pending_drivers: number
  active_orders: number
}

export interface DriverProfile {
  id: string
  user_id: string
  status: 'pending' | 'approved' | 'online' | 'offline' | 'suspended'
  vehicle_type: string
  vehicle_make: string
  vehicle_model: string
  vehicle_plate: string
  id_document_url: string
  license_url: string
  name: string
  email: string
  phone: string
  rating: number
  total_deliveries: number
  wallet_balance: number
  created_at: string
}

// ─── API helpers ──────────────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean
  message?: string
  data?: T
  error?: string
}

export interface PaginatedResponse<T> {
  success: boolean
  data: T[]
  meta: {
    page: number
    per_page: number
    total: number
    total_pages: number
  }
}

export interface PromoCode {
  id: string
  code: string
  description: string
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  min_order_amount: number
  max_discount_amount: number
  max_uses: number
  used_count: number
  is_active: boolean
  expires_at?: string
  created_at: string
}
