import { createFileRoute } from '@tanstack/react-router'
import AssignmentsList from "@/components/partner/booking/assignments-list";

export const Route = createFileRoute('/partner/bookings')({
  component: AssignmentsList,
});
