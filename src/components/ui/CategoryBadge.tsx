import React from 'react';
import {
  Zap,
  Flame,
  Fuel,
  Truck,
  Plane,
  Factory,
  Droplets,
  Recycle,
} from 'lucide-react';
import { ActivityStreamKey, STREAM_METADATA } from '../../utils/calculations';

interface CategoryBadgeProps {
  streamKey: ActivityStreamKey;
  showUnit?: boolean;
  sharePercent?: number;
  size?: 'sm' | 'md';
}

export const STREAM_ICON_MAP: Record<ActivityStreamKey, React.FC<{ className?: string }>> = {
  electricity: Zap,
  cookingGas: Flame,
  petrol: Fuel,
  diesel: Truck,
  airTravel: Plane,
  naturalGas: Factory,
  water: Droplets,
  waste: Recycle,
};

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  streamKey,
  showUnit = false,
  sharePercent,
  size = 'sm',
}) => {
  const meta = STREAM_METADATA[streamKey] || STREAM_METADATA.electricity;
  const Icon = STREAM_ICON_MAP[streamKey] || Zap;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap ${
        size === 'sm' ? 'text-xs' : 'text-sm'
      }`}
    >
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: meta.color }}
        aria-hidden="true"
      />
      <Icon className="w-3.5 h-3.5 opacity-75 shrink-0" />
      <span>{meta.shortLabel}</span>
      {typeof sharePercent === 'number' && (
        <span className="v22-muted font-mono tabular-nums">{sharePercent}%</span>
      )}
      {showUnit && (
        <span className="v22-muted font-mono tabular-nums">{meta.unitMetric}</span>
      )}
    </span>
  );
};
