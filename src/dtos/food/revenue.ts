export interface RevenueLinePoint {
  label: string;
  revenue: number;
  cost?: number;
  profit?: number;
  orderCount?: number;
}

export interface AdminRevenue {
  totalAgents: number;
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  lineChart: RevenueLinePoint[];
  pieChart: { label: string; value: number }[];
}
