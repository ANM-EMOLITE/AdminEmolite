export interface FoodActivityLogSearchParams {
  keyword?: string | null;
  action?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
}

export interface FoodActivityLog {
  id: number;
  stt?: number;
  actorType: string;
  actorTypeLabel?: string;
  actorId?: number;
  actorName?: string;
  action: string;
  actionLabel?: string;
  description: string;
  createdAt?: string;
}
