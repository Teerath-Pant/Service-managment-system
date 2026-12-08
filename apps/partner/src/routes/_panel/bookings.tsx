import { createFileRoute } from '@tanstack/react-router'
import AssignmentsList from "@/components/partner/booking/assignments-list";

export const Route = createFileRoute('/_panel/bookings')({
  component: AssignmentsList,
});
