import { getCompanyProfile } from "@/lib/actions/profile";
import { CompanyProfileForm } from "@/components/profile/CompanyProfileForm";

export default async function ProfilePage() {
  const profile = await getCompanyProfile();

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Company Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          Save your branding, statutory compliance docs, past projects, and team once. BidDesk
          injects them into every proposal, tender, and grant automatically.
        </p>
      </div>

      <CompanyProfileForm initialProfile={profile} />
    </div>
  );
}
