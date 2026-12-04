import { Star, Percent } from "lucide-react";

interface MetricsCardProps {
  myProfile: {
    averageRating: string;
    completedJobs: number;
    commissionPercentage: string;
  };
}

const MetricsCard = ({ myProfile }: MetricsCardProps) => (
  <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50 pb-2">
      Metrics Summary
    </h3>
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-500">
          <Star size={16} fill="currentColor" />
        </div>
        <div>
          <p className="text-[10px] text-slate-400 font-semibold">Rating</p>
          <p className="text-sm font-bold text-slate-800">
            {myProfile.averageRating}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-[10px] text-slate-400 font-semibold">
          Completed Jobs
        </p>
        <p className="text-sm font-bold text-slate-700">
          {myProfile.completedJobs}
        </p>
      </div>
    </div>
    <div className="flex items-center gap-2 pt-2 border-t border-slate-50">
      <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500">
        <Percent size={16} />
      </div>
      <div>
        <p className="text-[10px] text-slate-400 font-semibold">
          Platform Margin
        </p>
        <p className="text-sm font-bold text-slate-800">
          {myProfile.commissionPercentage}%
        </p>
      </div>
    </div>
  </div>
);

export default MetricsCard;
