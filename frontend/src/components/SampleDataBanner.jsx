import { Info } from 'lucide-react';

export default function SampleDataBanner({ compact = false, message }) {
  const defaultMsg =
    'Sample city dataset for Tumakuru. Timings, indicative ranges, and availability are illustrative—always verify locally before travel.';

  if (compact) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-mint/70 px-3 py-1 text-xs font-medium text-forest">
        <Info className="h-3.5 w-3.5 shrink-0" />
        Sample Data
      </span>
    );
  }

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-forest/15 bg-mint-light px-4 py-3 text-sm text-forest">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
      <p className="leading-relaxed">
        <span className="font-semibold">Sample Data Notice:</span>{' '}
        {message || defaultMsg}
      </p>
    </div>
  );
}
