import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { authClient } from "@shared/lib/auth-client";
import { Loader2, UserCircle } from "lucide-react";
import noDataAnim from "@/assets/lottie/no-data.lottie";
import { LottieEmptyState } from "@/components/partner/shared/lottie-state";
import { PartnerPageHeader } from "@/components/partner/shared/page-header";
import ProfileHeader from "@/components/partner/profile/profile-header";
import PersonalDetailsCard from "@/components/partner/profile/personal-details-card";
import MetricsCard from "@/components/partner/profile/metrics-card";
import PartnerReviewsSection from "@/components/partner/profile/partner-reviews-section";
import WorkAreaCard from "@/components/partner/profile/work-area-card";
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
        <Loader2 className="h-7 w-7 animate-spin text-[#2B49F8]" />
        <p className="text-xs font-bold uppercase tracking-wider">
          Loading partner workspace…
        </p>
      </div>
    );
  }

  if (!myProfile) {
    return (
      <div className="py-12">
        <LottieEmptyState
          animationData={noDataAnim}
          title="Partner profile not found"
          description="Your partner workspace details are not initialized yet."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PartnerPageHeader
        icon={UserCircle}
        title="Partner Workspace"
        description="Manage your availability status, personal profile, and KYC documents."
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
          <WorkAreaCard
            postalCode={myProfile.postalCode}
            myProfileQueryKey={myProfileQuery.queryKey}
          />
          <DocumentsSection />
        </div>

        <div className="space-y-6">
          <PartnerReviewsSection partnerId={myProfile.id} />
        </div>
      </div>
    </div>
  );
}

export default PartnerProfilePage;
