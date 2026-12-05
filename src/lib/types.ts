export type ListingType = 'pet' | 'product' | 'service';
export type ListingStatus = 'pending_review' | 'pending_payment' | 'active' | 'expired' | 'rejected' | 'sold';
export type FreeFrame = 'paw' | 'heart' | 'cloud' | 'ears' | 'flower';
export type PaidFrame = 'gold' | 'stars' | 'rainbow' | 'hearts' | 'vip';
export type Frame = FreeFrame | PaidFrame;

export interface ListingImage {
  url: string;
  publicId: string;
}

export interface Payment {
  id: string;
  listingId: string | null;
  kind: 'new' | 'renew';
  amount: number;
  breakdown: { label: string; amount: number }[];
  referenceCode: string;
  status: 'pending' | 'confirmed' | 'rejected';
  note: string | null;
  createdAt: string;
  listingTitle?: string;
}

export interface Listing {
  id: string;
  userId: string;
  type: ListingType;
  category: string;
  animal: string | null;
  title: string;
  description: string;
  breed: string | null;
  ageMonths: number | null;
  gender: 'male' | 'female' | null;
  vaccinated: boolean;
  hasDocuments: boolean;
  price: number | null;
  district: string;
  contactPhone: string;
  frame: Frame;
  isPaidFrame: boolean;
  status: ListingStatus;
  rejectReason: string | null;
  expiresAt: string | null;
  views: number;
  createdAt: string;
  sellerName?: string;
  cover: string | null;
  attrs: ListingAttrs;
  deletedAt?: string | null;
  deletedBy?: 'user' | 'admin' | null;
  images?: ListingImage[];
  isOwner?: boolean;
  pendingPayment?: Payment | null;
}

/** Бараа / үйлчилгээний нэмэлт талбар */
export interface ListingAttrs {
  // бараа
  condition?: 'new' | 'like_new' | 'used';
  forAnimal?: string;
  sellerType?: 'individual' | 'shop';
  delivery?: boolean;
  negotiable?: boolean;
  // үйлчилгээ
  tags?: string[];
  hours?: string;
  address?: string;
  byAppointment?: boolean;
  homeVisit?: boolean;
  emergency?: boolean;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface LostFound {
  id: string;
  userId: string;
  kind: 'lost' | 'found';
  animal: string;
  petName: string | null;
  description: string;
  district: string;
  locationText: string;
  eventDate: string;
  contactPhone: string;
  imageUrl: string | null;
  status: 'active' | 'resolved' | 'hidden';
  createdAt: string;
  isOwner?: boolean;
  sightingsCount?: number;
}

export interface BankInfo {
  bank: string;
  account: string;
  holder: string;
  note: string;
}

export interface Meta {
  prices: { listing: number; product: number; service: number; adopt: number; days: number; frames: Partial<Record<PaidFrame, number>> };
  bank: BankInfo;
  frames: { free: FreeFrame[]; paid: PaidFrame[] };
  categories: Record<ListingType, string[]>;
  animals: string[];
  districts: string[];
}

export interface User {
  id: string;
  name: string;
  phone: string;
}
