import { createFileRoute } from '@tanstack/react-router';
import PartnerProfilePage from "./profile";

export const Route = createFileRoute('/partner/')({
  component: PartnerProfilePage,
});
