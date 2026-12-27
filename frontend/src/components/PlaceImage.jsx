import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Compass } from 'lucide-react';
import { SAHAYATRI_EASE } from './motion/MotionPrimitives';

/**
 * Validated attraction/place image with:
 * - Optional centre-out split-curtain reveal (`centreReveal`)
 * - Bespoke architectural placeholder when no authentic photo is available or on load error
 */
export default function PlaceImage({
  src,
  alt,
  locality = '',
  source = '',
  className = 'h-full w-full object-cover',
  centreReveal = false,
  layoutId,
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-forest via-forest-dark to-charcoal p-6 text-center text-ivory">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-coral/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-mint/10 blur-2xl"
        />
        <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-ivory/10 shadow-soft ring-1 ring-ivory/25">
          <Compass className="h-6 w-6 text-coral" />
        </span>
        <p className="relative mt-3 text-base font-extrabold tracking-tight text-white">
          {alt}
        </p>
        {locality && (
          <p className="relative mt-1 inline-flex items-center gap-1 text-xs text-mint/90">
            <MapPin className="h-3 w-3 text-coral" />
            {locality}
          </p>
        )}
        <span className="relative mt-3 rounded-full border border-ivory/15 bg-ivory/10 px-3 py-0.5 text-[10px] font-semibold text-mint">
          Verified landmark · Photo pending
        </span>
      </div>
    );
  }

  const imgProps = {
    src,
    alt,
    onError: () => setFailed(true),
    className,
  };

  if (centreReveal) {
    return (
      <motion.div
        initial={{ clipPath: 'inset(0 50% 0 50%)', opacity: 0.7 }}
        animate={{ clipPath: 'inset(0 0% 0 0%)', opacity: 1 }}
        transition={{ duration: 0.6, ease: SAHAYATRI_EASE }}
        className="relative h-full w-full"
      >
        <motion.img layoutId={layoutId} {...imgProps} />
        {source && (
          <span className="absolute right-3 top-3 rounded-full bg-charcoal/70 px-2.5 py-0.5 text-[10px] font-medium text-ivory backdrop-blur-sm">
            {source}
          </span>
        )}
      </motion.div>
    );
  }

  return (
    <div className="relative h-full w-full">
      {layoutId ? (
        <motion.img layoutId={layoutId} {...imgProps} />
      ) : (
        <img {...imgProps} />
      )}
    </div>
  );
}
