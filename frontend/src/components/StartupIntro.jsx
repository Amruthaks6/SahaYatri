import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { SAHAYATRI_EASE } from './motion/MotionPrimitives';
import {
  isSoundEnabled,
  setSoundEnabled,
  playIntroChime,
} from '../utils/soundEffects';

export default function StartupIntro({ show, onComplete }) {
  const [stage, setStage] = useState(1);
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const [needsGesture, setNeedsGesture] = useState(false);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  const runSequence = () => {
    clearTimers();
    setStage(1);
    timersRef.current.push(setTimeout(() => setStage(2), 450));
    timersRef.current.push(setTimeout(() => setStage(3), 950));
    timersRef.current.push(
      setTimeout(() => {
        sessionStorage.setItem('sahayatri_intro_seen', 'true');
        onComplete();
      }, 2700)
    );
  };

  useEffect(() => {
    if (!show) return;
    setNeedsGesture(false);
    setStage(1);

    if (!isSoundEnabled()) {
      runSequence();
      return () => clearTimers();
    }

    playIntroChime().then((played) => {
      if (played) {
        runSequence();
      } else {
        // Browser blocked autoplay before user gesture: hold on logo with explicit Enable Sound CTA
        setNeedsGesture(true);
      }
    });

    return () => clearTimers();
  }, [show]);

  const handleEnableSoundAndEnter = async () => {
    setSoundEnabled(true);
    setSoundOn(true);
    setNeedsGesture(false);
    await playIntroChime();
    runSequence();
  };

  const handleContinueMuted = () => {
    setSoundEnabled(false);
    setSoundOn(false);
    setNeedsGesture(false);
    runSequence();
  };

  const toggleSound = async () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) {
      setNeedsGesture(false);
      await playIntroChime();
      if (stage < 2) runSequence();
    }
  };

  const handleSkip = () => {
    clearTimers();
    sessionStorage.setItem('sahayatri_intro_seen', 'true');
    onComplete();
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.5, ease: SAHAYATRI_EASE }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-teal-950 to-indigo-950 px-6 text-white"
        >
          {/* Ambient travel glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 bottom-1/4 h-80 w-80 rounded-full bg-coral/20 blur-3xl"
          />

          {/* Top-right controls */}
          <div className="absolute right-6 top-6 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundOn ? 'Mute intro sound' : 'Enable intro sound'}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-sky-100 backdrop-blur-sm transition hover:bg-white/20"
            >
              {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              {soundOn ? 'Sound On' : 'Muted'}
            </button>
            <button
              type="button"
              onClick={handleSkip}
              className="rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-white/25"
            >
              Skip
            </button>
          </div>

          {/* Center logo + orbital ring + title + tagline */}
          <div className="relative flex flex-col items-center text-center">
            <div className="relative flex items-center justify-center">
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1.32, opacity: 0.45 }}
                transition={{ duration: 1.0, ease: SAHAYATRI_EASE }}
                className="absolute h-24 w-24 rounded-full border border-coral/60"
              />
              <motion.div
                initial={{ scale: 0.65, opacity: 0, rotate: -30 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ duration: 0.65, ease: SAHAYATRI_EASE }}
                className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-teal-500/30 to-sky-500/20 shadow-soft ring-1 ring-white/25 backdrop-blur-md"
              >
                <Compass className="h-12 w-12 text-coral" />
              </motion.div>
            </div>

            {needsGesture ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: SAHAYATRI_EASE }}
                className="mt-7 flex flex-col items-center"
              >
                <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                  SahaYatri
                </h1>
                <p className="mt-2 text-sm font-medium text-sky-200 sm:text-base">
                  Your Journey, Your Way.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleEnableSoundAndEnter}
                    className="inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3 text-sm font-bold text-slate-950 shadow-soft transition hover:bg-coral-dark hover:text-white active:scale-95"
                  >
                    <Volume2 className="h-4 w-4" />
                    Enable Sound & Enter
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleContinueMuted}
                    className="rounded-full border border-white/25 bg-white/10 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/20"
                  >
                    Continue Muted
                  </button>
                </div>
              </motion.div>
            ) : (
              <>
                {stage >= 2 && (
                  <motion.h1
                    initial={{ opacity: 0, y: 14, letterSpacing: '0.08em' }}
                    animate={{ opacity: 1, y: 0, letterSpacing: '-0.02em' }}
                    transition={{ duration: 0.5, ease: SAHAYATRI_EASE }}
                    className="mt-7 text-4xl font-extrabold text-white sm:text-5xl"
                  >
                    SahaYatri
                  </motion.h1>
                )}

                {stage >= 3 && (
                  <>
                    <motion.svg
                      viewBox="0 0 180 12"
                      className="mt-2 h-3 w-44 overflow-visible"
                      aria-hidden="true"
                    >
                      <motion.path
                        d="M 4 6 Q 90 1 176 6"
                        fill="none"
                        stroke="#ED956F"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.6, ease: SAHAYATRI_EASE }}
                      />
                    </motion.svg>
                    <motion.p
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, ease: SAHAYATRI_EASE }}
                      className="mt-2 text-sm font-medium tracking-wide text-sky-200 sm:text-base"
                    >
                      Your Journey, Your Way.
                    </motion.p>
                  </>
                )}
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
