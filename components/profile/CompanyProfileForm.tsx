"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import {
  Building2,
  CheckCircle2,
  Loader2,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { saveCompanyProfile } from "@/lib/actions/profile";
import {
  DEFAULT_COMPLIANCE_DOCS,
  type CompanyProfileData,
  type ComplianceDocStatus,
  type PastProject,
  type TeamMember,
} from "@/lib/types";

const COMPLIANCE_LABELS: { key: keyof ComplianceDocStatus; label: string; hint: string }[] = [
  { key: "cac", label: "CAC Certificate", hint: "Corporate Affairs Commission registration" },
  { key: "tin", label: "TIN", hint: "FIRS Tax Identification Number" },
  { key: "tcc", label: "Tax Clearance (TCC)", hint: "Current 3-year Tax Clearance Certificate" },
  { key: "pencom", label: "PenCom", hint: "Pension Compliance Certificate" },
  { key: "nsitf", label: "NSITF", hint: "Nigeria Social Insurance Trust Fund" },
  { key: "itf", label: "ITF", hint: "Industrial Training Fund Compliance" },
  { key: "bpp", label: "BPP IRR", hint: "Bureau of Public Procurement Interim Registration" },
];

export function CompanyProfileForm({
  initialProfile,
}: {
  initialProfile: CompanyProfileData | null;
}) {
  const [name, setName] = useState(initialProfile?.name || "");
  const [tagline, setTagline] = useState(initialProfile?.tagline || "");
  const [website, setWebsite] = useState(initialProfile?.website || "");
  const [email, setEmail] = useState(initialProfile?.email || "");
  const [phone, setPhone] = useState(initialProfile?.phone || "");
  const [address, setAddress] = useState(initialProfile?.address || "");
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(
    initialProfile?.logoDataUrl || null
  );
  const [brandColor, setBrandColor] = useState(initialProfile?.brandColor || "#0f766e");
  const [registrationNumber, setRegistrationNumber] = useState(
    initialProfile?.registrationNumber || ""
  );
  const [taxId, setTaxId] = useState(initialProfile?.taxId || "");
  const [complianceDocs, setComplianceDocs] = useState<ComplianceDocStatus>(
    initialProfile?.complianceDocs || DEFAULT_COMPLIANCE_DOCS
  );
  const [overview, setOverview] = useState(initialProfile?.overview || "");
  const [servicesText, setServicesText] = useState((initialProfile?.services || []).join(", "));
  const [pastProjects, setPastProjects] = useState<PastProject[]>(
    initialProfile?.pastProjects || []
  );
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(initialProfile?.teamMembers || []);

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      setError("Logo must be under 1.5MB (PNG or JPG recommended).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLogoDataUrl(typeof reader.result === "string" ? reader.result : null);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    setError(null);

    const services = servicesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await saveCompanyProfile({
      name,
      tagline,
      website,
      email,
      phone,
      address,
      logoDataUrl,
      brandColor,
      registrationNumber,
      taxId,
      complianceDocs,
      overview,
      services,
      pastProjects,
      teamMembers,
    });

    setSaving(false);
    if (!res.success) {
      setError(res.error || "Failed to save profile.");
    } else {
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Brand & Identity */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <Building2 className="h-5 w-5 text-teal-700" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Brand & Contact Identity</h2>
            <p className="text-xs text-slate-500">
              Appears on your exported DOCX & PDF cover pages and document headers.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Company / Organization Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Crestline Advisory & Tech Ltd"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Tagline</label>
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. Digital Transformation & Enterprise Delivery"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="bids@company.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234 800 000 0000"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Website</label>
            <input
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://yourcompany.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Office Address
            </label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Victoria Island, Lagos, Nigeria"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Logo & Brand Color */}
        <div className="grid gap-5 pt-2 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Company Logo (PNG/JPG for Cover Page)
            </label>
            <div className="flex items-center gap-4">
              {logoDataUrl ? (
                <img
                  src={logoDataUrl}
                  alt="Company logo"
                  className="h-12 w-12 rounded-xl border border-slate-200 object-contain bg-white p-1"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                  <Upload className="h-5 w-5" />
                </div>
              )}
              <label className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
                Upload Logo
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
              {logoDataUrl && (
                <button
                  type="button"
                  onClick={() => setLogoDataUrl(null)}
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Brand Accent Color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={brandColor}
                onChange={(e) => setBrandColor(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-lg border border-slate-300 p-1"
              />
              <input
                value={brandColor}
                onChange={(e) => setBrandColor(e.target.value)}
                className="w-32 rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono uppercase"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Statutory & Compliance */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <ShieldCheck className="h-5 w-5 text-teal-700" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Statutory & Tender Compliance Readiness
            </h2>
            <p className="text-xs text-slate-500">
              Used automatically in Corporate/Government Tender bids and Grant applications.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              CAC Registration Number (RC / BN)
            </label>
            <input
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
              placeholder="e.g. RC 1849203"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Tax Identification Number (TIN)
            </label>
            <input
              value={taxId}
              onChange={(e) => setTaxId(e.target.value)}
              placeholder="e.g. 23456789-0001"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COMPLIANCE_LABELS.map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 hover:bg-slate-50 transition-colors"
            >
              <input
                type="checkbox"
                checked={complianceDocs[item.key]}
                onChange={(e) =>
                  setComplianceDocs((prev) => ({ ...prev, [item.key]: e.target.checked }))
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <div>
                <p className="text-xs font-bold text-slate-900">{item.label}</p>
                <p className="text-[11px] text-slate-500">{item.hint}</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* Capability, Past Projects & Team */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Company Overview & Value Proposition
          </label>
          <textarea
            rows={4}
            value={overview}
            onChange={(e) => setOverview(e.target.value)}
            placeholder="Briefly describe your firm's track record, core strengths, and industries served..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Core Services (comma-separated)
          </label>
          <input
            value={servicesText}
            onChange={(e) => setServicesText(e.target.value)}
            placeholder="Software Development, Procurement Consulting, Digital Marketing, Solar Installation"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        {/* Past Projects */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Past Projects & Case Studies
            </label>
            <button
              type="button"
              onClick={() =>
                setPastProjects((prev) => [
                  ...prev,
                  { id: uuidv4(), title: "", client: "", year: "2025", outcome: "" },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Project
            </button>
          </div>

          {pastProjects.map((proj, idx) => (
            <div
              key={proj.id}
              className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 md:grid-cols-4"
            >
              <input
                value={proj.title}
                onChange={(e) =>
                  setPastProjects((prev) =>
                    prev.map((p, i) => (i === idx ? { ...p, title: e.target.value } : p))
                  )
                }
                placeholder="Project Title"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                value={proj.client}
                onChange={(e) =>
                  setPastProjects((prev) =>
                    prev.map((p, i) => (i === idx ? { ...p, client: e.target.value } : p))
                  )
                }
                placeholder="Client Name"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                value={proj.outcome}
                onChange={(e) =>
                  setPastProjects((prev) =>
                    prev.map((p, i) => (i === idx ? { ...p, outcome: e.target.value } : p))
                  )
                }
                placeholder="Key Outcome / Value"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <div className="flex items-center gap-2">
                <input
                  value={proj.year}
                  onChange={(e) =>
                    setPastProjects((prev) =>
                      prev.map((p, i) => (i === idx ? { ...p, year: e.target.value } : p))
                    )
                  }
                  placeholder="Year"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setPastProjects((prev) => prev.filter((_, i) => i !== idx))}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Team Members */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Key Personnel / Team Bios
            </label>
            <button
              type="button"
              onClick={() =>
                setTeamMembers((prev) => [...prev, { id: uuidv4(), name: "", role: "", bio: "" }])
              }
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Member
            </button>
          </div>

          {teamMembers.map((member, idx) => (
            <div
              key={member.id}
              className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 md:grid-cols-3"
            >
              <input
                value={member.name}
                onChange={(e) =>
                  setTeamMembers((prev) =>
                    prev.map((m, i) => (i === idx ? { ...m, name: e.target.value } : m))
                  )
                }
                placeholder="Full Name"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                value={member.role}
                onChange={(e) =>
                  setTeamMembers((prev) =>
                    prev.map((m, i) => (i === idx ? { ...m, role: e.target.value } : m))
                  )
                }
                placeholder="Role (e.g. Project Lead)"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <div className="flex items-center gap-2">
                <input
                  value={member.bio}
                  onChange={(e) =>
                    setTeamMembers((prev) =>
                      prev.map((m, i) => (i === idx ? { ...m, bio: e.target.value } : m))
                    )
                  }
                  placeholder="Short credentials / years experience"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setTeamMembers((prev) => prev.filter((_, i) => i !== idx))}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
      )}

      <div className="flex items-center justify-end gap-4">
        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Company Profile saved!
          </span>
        )}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 transition-colors"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Company Profile
        </button>
      </div>
    </form>
  );
}
