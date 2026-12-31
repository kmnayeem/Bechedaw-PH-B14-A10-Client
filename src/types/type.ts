export type UserRole = "admin" | "user" | "seller";

export type SellerApprovalStatus = "pending" | "approved" | "rejected";

export type ListingCondition = "new" | "like-new" | "used" | "refurbished";

export type ListingStatus = "pending" | "approved" | "rejected" | "sold";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus = "pending" | "unpaid" | "paid" | "failed" | "refunded";

export interface AppUser {
  _id: string;
  id?: string;
  name: string;
  email: string;
  image?: string | null;
  profileImage?: string | null;
  phone?: string;
  address?: string;
  role: UserRole;
  sellerStatus?: SellerApprovalStatus | null;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  banReason?: string;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
  listingCount?: number;
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  images?: string[];
  price: number;
  categoryId: string;
  category?: { _id: string; name: string; image?: string } | null;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  seller?: {
    _id: string;
    name: string;
    businessName?: string;
    profileImage?: string;
  } | null;
  status: ListingStatus | string;
  quantity?: number;
  isFeatured?: boolean;
  views?: number;
  rejectionReason?: string;
  createdAt?: string;
}

export interface Order {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: OrderStatus | string;
  paymentStatus: PaymentStatus | string;
  shippingAddress?: string;
  listing?: {
    _id: string;
    title: string;
    price: number;
    images?: string[];
    condition?: string;
    location?: string;
  } | null;
  buyer?: { _id: string; name: string; email: string } | null;
  seller?: {
    _id: string;
    name: string;
    email: string;
    businessName?: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaymentRecord {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  currency?: string;
  method: string;
  status: PaymentStatus | string;
  createdAt?: string;
  order?: Order | null;
}

export interface Review {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment: string;
  reviewer?: { _id: string; name: string; profileImage?: string } | null;
  createdAt?: string;
}

export interface SellerApplication {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument?: string;
  status: SellerApprovalStatus | string;
  createdAt?: string;
  applicant?: { name: string; email: string } | null;
}

export interface NotificationItem {
  _id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt?: string;
}

export interface MonthlyMetric {
  month: string;
  value: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalResults: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface AdminDashboardData {
  stats: {
    totalUsers: number;
    totalSellers: number;
    pendingSellers: number;
    approvedSellers: number;
    totalListings: number;
    pendingListings?: number;
    approvedListings?: number;
    soldListings?: number;
    totalOrders: number;
    totalRevenue: number;
    successfulPayments?: number;
    grossPaymentVolume?: number;
    totalRefunds?: number;
    netPaymentRevenue?: number;
  };
  listingStatusDistribution: Record<string, number>;
  paymentStatusDistribution?: Record<string, number>;
  sellerApplicationStatusDistribution?: Record<string, number>;
  monthlyRevenue: MonthlyMetric[];
  monthlyOrders: MonthlyMetric[];
  monthlyListings: MonthlyMetric[];
  popularCategories: {
    categoryId: string;
    name?: string;
    listingCount: number;
  }[];
  sellerApprovalTrends: MonthlyMetric[];
}

export interface SellerDashboardData {
  stats: {
    totalListings: number;
    activeListings: number;
    pendingListings: number;
    soldListings: number;
    totalOrdersReceived: number;
    totalSalesRevenue: number;
    pendingShipments: number;
    totalViews: number;
  };
  monthlySales: MonthlyMetric[];
  recentOrders: Order[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  listings?: Listing[];
}

export interface ChatResponse {
  reply: string;
  listings?: Listing[];
  aiUnavailable?: boolean;
}
