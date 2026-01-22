export type UserRole = 'requester' | 'provider' | 'admin';

export interface AppUser {
  uid: string;
  name: string;
  phone?: string;
  ward?: string; // e.g., "Ward 6, TVM"
  roles: UserRole[];
  skills?: string[];
  verified?: boolean;
  createdAt: number;
}

export type RequestStatus = 'open' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';

export interface HelpRequest {
  id: string;
  requesterId: string;
  title: string;
  description: string;
  category: 'emergency' | 'errand' | 'skilled';
  ward?: string;
  budgetINR?: number;
  scheduledAt?: number;
  status: RequestStatus;
  createdAt: number;
  acceptedBy?: string;
  location?: { lat: number; lng: number };
  structuredQuery?: {
    intent: string;        // e.g., "find_work" or "post_request"
    entities: string[];    // extracted skills/items
    urgency?: 'low' | 'medium' | 'high';
  };
}
