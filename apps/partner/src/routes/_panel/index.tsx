import { createFileRoute } from '@tanstack/react-router';
import PartnerProfilePage from "@/routes/_panel/profile";

export const Route = createFileRoute('/_panel/')({
  component: PartnerProfilePage,
});
