export type Role = "ATTENDEE" | "ORGANIZER" | "ADMIN";

export type AuthResponse = {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  userId: string;
  fullName: string;
  email: string;
  role: Role;
};

export type EventItem = {
  id: string;
  title: string;
  description: string | null;
  venue: string;
  city: string;
  startsAt: string;
  organizerId: string;
  createdAt: string;
};

export type TicketType = {
  id: string;
  eventId: string;
  name: string;
  price: number;
  quantityTotal: number;
  quantitySold: number;
  quantityAvailable: number;
};

export type OrderStatus = "PENDING" | "PAID" | "CANCELLED" | "EXPIRED";

export type OrderItem = {
  ticketTypeId: string;
  ticketTypeName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type Order = {
  id: string;
  eventId: string;
  eventTitle: string;
  status: OrderStatus;
  totalAmount: number;
  currency: string;
  createdAt: string;
  expiresAt: string;
  items: OrderItem[];
};

export type PaymentStart = {
  orderId: string;
  txRef: string;
  checkoutUrl: string;
  amount: number;
  currency: string;
};

export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | "NEEDS_REFUND";

export type PaymentVerification = {
  orderId: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
};

export type TicketStatus = "VALID" | "CHECKED_IN" | "VOID";

export type Ticket = {
  id: string;
  code: string;
  status: TicketStatus;
  orderId: string;
  eventId: string;
  eventTitle: string;
  venue: string;
  city: string;
  startsAt: string;
  ticketTypeName: string;
  itemIndex: number;
  checkedInAt: string | null;
};