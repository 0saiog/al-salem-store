export const ORDER_STATUSES = [
  'requested',
  'confirmed',
  'in_production',
  'shipped',
  'completed',
  'cancelled',
] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const SAMPLE_STATUSES = ['requested', 'processing', 'dispatched', 'cancelled'] as const
export type SampleStatus = (typeof SAMPLE_STATUSES)[number]

export const TRADE_STATUSES = ['received', 'reviewing', 'approved', 'declined'] as const
export type TradeStatus = (typeof TRADE_STATUSES)[number]

export const MESSAGE_STATUSES = ['new', 'read', 'replied', 'archived'] as const
export type MessageStatus = (typeof MESSAGE_STATUSES)[number]

export type DeliveryMethod = 'standard' | 'priority' | 'collect'
export type PaymentMethod = 'invoice' | 'trade_credit'

export interface AddressDto {
  addressLine1: string
  addressLine2: string
  city: string
  region: string
  postalCode: string
  country: string
}

export interface OrderCustomerDto {
  customerType: string
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
  vatNumber: string
}

export interface OrderItemDto {
  productId: string
  slug: string
  name: string
  finishId: string
  finishName: string
  quantity: number
  unit: string
  unitPrice: number
  lineTotal: number
}

export interface OrderDto {
  reference: string
  status: OrderStatus
  createdAt: string
  updatedAt: string
  customer: OrderCustomerDto
  shipping: AddressDto
  project: { name: string; stage: string; notes: string }
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
  items: OrderItemDto[]
  subtotal: number
  freight: number
  total: number
  currency: string
}

export interface NewOrder {
  customer: OrderCustomerDto
  shipping: AddressDto
  project: { name: string; stage: string; notes: string }
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
  items: OrderItemDto[]
  subtotalCents: number
  freightCents: number
  totalCents: number
}

export interface SampleContactDto {
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
}

export interface SampleItemDto {
  productId: string
  slug: string
  name: string
  finishId: string
  finishName: string
}

export interface SampleRequestDto {
  reference: string
  status: SampleStatus
  createdAt: string
  updatedAt: string
  contact: SampleContactDto
  shipping: AddressDto
  projectNotes: string
  items: SampleItemDto[]
}

export interface NewSampleRequest {
  contact: SampleContactDto
  shipping: AddressDto
  projectNotes: string
  items: SampleItemDto[]
}

export interface TradeApplicationDto {
  reference: string
  status: TradeStatus
  createdAt: string
  updatedAt: string
  firstName: string
  lastName: string
  email: string
  phone: string
  practiceName: string
  website: string
  country: string
  role: string
  annualSpend: string
  projectTypes: string
  message: string
}

export interface NewTradeApplication {
  firstName: string
  lastName: string
  email: string
  phone: string
  practiceName: string
  website: string
  country: string
  role: string
  annualSpend: string
  projectTypes: string
  message: string
}

export interface ContactMessageDto {
  reference: string
  status: MessageStatus
  createdAt: string
  updatedAt: string
  name: string
  email: string
  company: string
  topic: string
  message: string
}

export interface NewContactMessage {
  name: string
  email: string
  company: string
  topic: string
  message: string
}

export interface ListResult<T> {
  items: T[]
  total: number
}

export interface OverviewDto {
  stats: {
    orders: { total: number; open: number; value: number }
    samples: { total: number; open: number }
    tradeApplications: { total: number; open: number }
    messages: { total: number; open: number }
    subscribers: { total: number }
  }
  recentOrders: OrderDto[]
}
