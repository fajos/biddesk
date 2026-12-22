import { getCompanyProfile } from "@/lib/actions/profile";
import { NewProposalWizard } from "@/components/proposals/NewProposalWizard";

export default async function NewProposalPage() {
  const profile = await getCompanyProfile();

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          New Proposal, Tender or Grant
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload an RFP PDF or paste a client brief. BidDesk extracts every requirement and drafts a
          structured, submission-ready document.
        </p>
      </div>

      <NewProposalWizard profile={profile} />
    </div>
  );
}
