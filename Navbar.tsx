import { motion } from "motion/react";
import { ArrowRight, Star } from "lucide-react";
import { Statistics } from "../types";

interface HeroProps {
  stats: Statistics;
  onExplore: () => void;
  onViewFolders: () => void;
}

export default function Hero({ stats, onExplore, onViewFolders }: HeroProps) {
  return (
    <div className="relative overflow-hidden bg-[#121212] py-24 sm:py-32 border-b border-white/5">
      
      {/* Decorative ambient background glows */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-96 h-96 rounded-full bg-[#6C4DFF]/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 translate-x-1/2 w-96 h-96 rounded-full bg-[#FFB86B]/5 blur-[120px] pointer-events-none" />
      
      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />
  
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto">
          
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-white/60 tracking-wider uppercase mb-6"
          >
            <Star className="w-3.5 h-3.5 fill-[#FFB86B]/30 text-[#FFB86B]" />
            Newton Sir's Premium Notes
          </motion.div>
  
          {/* Heading */}
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display font-bold text-4xl sm:text-6xl tracking-tight text-white mb-6 leading-tight"
          >
            A World Of{" "}
            <span className="text-[#6C4DFF]">
              Newton Sir's
            </span>{" "}
            All Notes
          </motion.h1>
  
          {/* Subtitle */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-white/60 text-lg sm:text-xl leading-relaxed font-light mb-10 max-w-2xl mx-auto"
          >
            Browse, view, and download study notes, lecture sheets, and educational materials. Carefully curated and structured into subjects and topics.
          </motion.p>
  
          {/* Call to actions */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={onExplore}
              className="w-full sm:w-auto px-8 py-4 rounded-full violet-gradient text-white font-semibold hover:opacity-90 transition-all shadow-lg shadow-violet-500/20 cursor-pointer flex items-center justify-center gap-2 group"
            >
              Explore Gallery
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={onViewFolders}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-white/5 border border-white/10 text-white/80 hover:text-white font-semibold hover:bg-white/10 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              Browse Albums
            </button>
          </motion.div>
  
        </div>
  
      </div>
    </div>
  );
}
