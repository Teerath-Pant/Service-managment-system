import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { authClient } from "@shared/lib/auth-client";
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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#ff8f00]" />
      </div>
    );
  }

  if (!myProfile) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm text-center max-w-sm border border-slate-100">
          <p className="text-slate-500 font-medium">
            No partner profile data found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 py-2 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-4">
        {/* <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Profile Management
        </h1> */}

        <ProfileHeader
          myProfile={myProfile}
          sessionData={sessionData}
          myProfileQueryKey={myProfileQuery.queryKey}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <PersonalDetailsCard
              myProfile={myProfile}
              sessionData={sessionData}
              myProfileQueryKey={myProfileQuery.queryKey}
            />
            <DocumentsSection />
            {/* <DocumentsSection />
            <BankAccountsSection />
            <AvailabilitySection /> */}
          </div>

          <div className="space-y-6">
            <MetricsCard myProfile={myProfile} />
            <LocationSection />
            <PartnerReviewsSection partnerId={myProfile.id} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default PartnerProfilePage;
