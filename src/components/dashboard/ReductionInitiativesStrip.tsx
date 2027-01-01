import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Leaf,
  Zap,
  Flame,
  Bike,
  Droplets,
  Recycle,
  Check,
} from 'lucide-react';
import { QUICK_WINS_CATALOG } from '../../utils/quickWins';
import { ActivityStreamKey, formatEmissionMass, UnitSystem } from '../../utils/calculations';
import { shimmerDelayStyle } from '../ui/bentoMotion';

interface ReductionInitiativesStripProps {
  adoptedQuickWins: string[];
  onToggleQuickWin: (id: string) => void;
  unitSystem: UnitSystem;
  locale: string;
}

const STREAM_ICON_MAP: Record<ActivityStreamKey, React.ComponentType<{ className?: string }>> = {
  electricity: Zap,
  cookingGas: Flame,
  petrol: Bike,
  diesel: Leaf,
  airTravel: Leaf,
  naturalGas: Flame,
  water: Droplets,
  waste: Recycle,
};

export const ReductionInitiativesStrip: React.FC<ReductionInitiativesStripProps> = ({
  adoptedQuickWins,
  onToggleQuickWin,
  unitSystem,
  locale,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const unitShort = unitSystem === 'imperial' ? 'lbs' : 'kg';

  const scrollByAmount = (dir: -1 | 1) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section
      style={shimmerDelayStyle(300)}
      className="v22-card v22-shimmer rounded-[26px] p-6 space-y-5"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-[17px] font-bold tracking-tight">Reduction Initiatives</h2>
          <button
            type="button"
            onClick={() => navigate('/recommendations')}
            className="text-xs font-semibold v22-accent-text hover:underline hidden sm:inline"
          >
            View all →
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll initiatives left"
            className="w-8 h-8 rounded-full bg-[#f6f4ee] dark:bg-white/10 hover:bg-[#e9e6dc] dark:hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll initiatives right"
            className="w-8 h-8 rounded-full bg-[#f6f4ee] dark:bg-white/10 hover:bg-[#e9e6dc] dark:hover:bg-white/20 flex items-center justify-center transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
      >
        {QUICK_WINS_CATALOG.map((qw) => {
          const Icon = STREAM_ICON_MAP[qw.stream] || Leaf;
          const isAdopted = adoptedQuickWins.includes(qw.id);
          const conciseTitle = qw.title.split('→')[0].trim();

          return (
            <div
              key={qw.id}
              className={`snap-start shrink-0 w-[290px] sm:w-[305px] rounded-2xl border p-4 flex items-start gap-3.5 transition-colors ${
                isAdopted
                  ? 'bg-[#c4f153]/18 border-[#7bb63c]/50'
                  : 'bg-[#fcfbf8] dark:bg-white/[0.04] border-[#ece9e0] dark:border-white/10 hover:border-[#7bb63c]/50'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-[#c4f153] text-[#113b25] flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-5 h-5 stroke-[2]" />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium v22-muted">Did you know that..?</span>
                  <button
                    type="button"
                    onClick={() => onToggleQuickWin(qw.id)}
                    aria-label={isAdopted ? `Remove ${conciseTitle}` : `Adopt ${conciseTitle}`}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors ${
                      isAdopted
                        ? 'bg-[#1b5e3c] text-[#c4f153]'
                        : 'bg-[#f1eee6] dark:bg-white/10 hover:bg-[#c4f153] hover:text-[#113b25]'
                    }`}
                  >
                    {isAdopted && <Check className="w-2.5 h-2.5" />}
                    {isAdopted ? 'Adopted' : 'Adopt'}
                  </button>
                </div>

                <p className="text-[12.5px] font-bold leading-snug line-clamp-2">
                  {conciseTitle}
                </p>

                <p className="text-[11.5px] font-semibold v22-accent-text font-mono tabular-nums">
                  Saves ~{formatEmissionMass(qw.monthlyKgSaved, unitSystem, locale)} {unitShort} CO₂/mo
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
