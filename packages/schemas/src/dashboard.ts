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

export const staffPersonalOverviewSchema = z.object({
  todayUnassignedBookings: z.number().int(),
  totalPendingBookings: z.number().int(),
  openTickets: z.number().int(),
  pendingPartnerVerifications: z.number().int(),
  myAssignedToday: z.number().int(),
  myTicketsClosedToday: z.number().int(),
});

export type StaffPersonalOverview = z.output<
  typeof staffPersonalOverviewSchema
>;
