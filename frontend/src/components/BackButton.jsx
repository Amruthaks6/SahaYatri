import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

export default function BackButton({ fallbackTo = '/', label = 'Back' }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    if (location.key && location.key !== 'default' && window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackTo);
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleBack}
      whileTap={{ scale: 0.97 }}
      className="group mb-5 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-forest/15 bg-white px-4 py-2 text-xs font-bold text-forest shadow-sm transition hover:border-forest/30 hover:bg-mint/60"
    >
      <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
      {label}
    </motion.button>
  );
}
