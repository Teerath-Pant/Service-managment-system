import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { authClient } from "@shared/lib/auth-client";
import { Loader2, UserCircle } from "lucide-react";
import { PartnerPageHeader } from "@/components/partner/shared/page-header";
import ProfileHeader from "@/components/partner/profile/profile-header";
import PersonalDetailsCard from "@/components/partner/profile/personal-details-card";
import MetricsCard from "@/components/partner/profile/metrics-card";
import LocationSection from "@/components/partner/profile/location-section";
import PartnerReviewsSection from "@/components/partner/profile/partner-reviews-section";
import DocumentsSection from "@/components/partner/profile/documents-section";

export const Route = createFileRoute("/_panel/profile")({
  component: PartnerProfilePage,
});

function PartnerProfilePage() {
  const { data: sessionData } = authClient.useSession();
  const myProfileQuery = rpc.partners.profile.getMy.queryOptions();
  const { data: myProfile, isLoading } = useQuery(myProfileQuery);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-slate-400">
        <Loader2 className="h-7 w-7 animate-spin text-[#ff8c00]" />
        <p className="text-xs font-bold uppercase tracking-wider">
          Loading partner workspace…
        </p>
      </div>
    );
  }

  if (!myProfile) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
          <UserCircle size={22} />
        </div>
        <p className="text-sm font-bold text-slate-800">
          Partner profile not found
        </p>
        <p className="mt-1 text-xs font-medium text-slate-400">
          Your partner workspace details are not initialized yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PartnerPageHeader
        icon={UserCircle}
        title="Partner Workspace"
        description="Manage your availability status, personal profile, KYC documents, and service area."
      />

      <ProfileHeader
        myProfile={myProfile}
        sessionData={sessionData}
        myProfileQueryKey={myProfileQuery.queryKey}
      />

      <MetricsCard myProfile={myProfile} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <PersonalDetailsCard
            myProfile={myProfile}
            sessionData={sessionData}
            myProfileQueryKey={myProfileQuery.queryKey}
          />
          <DocumentsSection />
        </div>

        <div className="space-y-6">
          <LocationSection />
          <PartnerReviewsSection partnerId={myProfile.id} />
        </div>
      </div>
    </div>
  );
}

export default PartnerProfilePage;
