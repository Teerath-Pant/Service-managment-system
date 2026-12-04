import { z } from "zod";

export const adminDashboardStatsSchema = z.object({
  totalCustomers: z.number().int(),
  totalApprovedPartners: z.number().int(),
  totalBookings: z.number().int(),
  pendingBookings: z.number().int(),
  activeBookings: z.number().int(),
  completedBookings: z.number().int(),
  totalRevenue: z.string(),
});

export type AdminDashboardStats = z.output<typeof adminDashboardStatsSchema>;
