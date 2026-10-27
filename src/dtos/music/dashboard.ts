export interface DashboardSummary {
  totalViews: number;
  totalLikes: number;
  totalUsers: number;
  last30DaysViews: number;
  last30DaysLikes: number;
  last30DaysUsers: number;
}

export interface DashboardTrend {
  date: string;
  views: number;
  likes: number;
  users: number;
}
