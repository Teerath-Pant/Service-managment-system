import { CheckCircle2, Percent, Star } from "lucide-react";
import { PartnerStatCard } from "@/components/partner/shared/stat-card";

interface MetricsCardProps {
  myProfile: {
    averageRating: string;
    completedJobs: number;
    commissionPercentage: string;
  };
}

const MetricsCard = ({ myProfile }: MetricsCardProps) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
    <PartnerStatCard
      label="Customer Rating"
      value={`${myProfile.averageRating} ★`}
      note="Average score across rated jobs"
      badge="Quality"
      icon={Star}
      tone="amber"
      to="/reviews"
    />
    <PartnerStatCard
      label="Completed Jobs"
      value={myProfile.completedJobs}
      note="Total successfully finished bookings"
      badge="Track Record"
      icon={CheckCircle2}
      tone="emerald"
      to="/bookings"
    />
    <PartnerStatCard
      label="Platform Commission"
      value={`${myProfile.commissionPercentage}%`}
      note="Applied to completed job earnings"
      badge="Fee Rate"
      icon={Percent}
      tone="blue"
      to="/wallet"
    />
  </div>
);

export default MetricsCard;
