import { ShieldCheck, AlertTriangle, Calculator, Info } from 'lucide-react';

export default function VerificationBadge({ status = 'Needs Verification' }) {
  if (status === 'Verified') {
    return (
      <span
        title="Checked against a reliable source"
        className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-bold text-forest"
      >
        <ShieldCheck className="h-3 w-3" />
        Verified
      </span>
    );
  }
  if (status === 'Estimated') {
    return (
      <span
        title="Calculated travel estimate, not an official schedule"
        className="inline-flex items-center gap-1 rounded-full bg-ivory-dark px-2.5 py-0.5 text-[11px] font-bold text-forest"
      >
        <Calculator className="h-3 w-3" />
        Estimated
      </span>
    );
  }
  if (status === 'Sample') {
    return (
      <span
        title="Demonstration data only"
        className="inline-flex items-center gap-1 rounded-full bg-ivory-dark px-2.5 py-0.5 text-[11px] font-bold text-charcoal"
      >
        <Info className="h-3 w-3" />
        Sample
      </span>
    );
  }
  return (
    <span
      title="Information is incomplete or awaiting confirmation"
      className="inline-flex items-center gap-1 rounded-full bg-coral/25 px-2.5 py-0.5 text-[11px] font-bold text-charcoal"
    >
      <AlertTriangle className="h-3 w-3 text-coral-dark" />
      Needs Verification
    </span>
  );
}
