import React from 'react';
import type { HealthyProgramIconKey } from '../../data/healthyProgramsData';

export type DayMealIconKey =
  | 'morning_bowl'
  | 'protein_grill'
  | 'green_detox'
  | 'energy_grain'
  | 'hydration_fuel'
  | 'champion_feast';

interface IconProps {
  className?: string;
}

export const HealthyProgramIcon: React.FC<IconProps & { iconKey: HealthyProgramIconKey }> = ({
  iconKey,
  className = 'w-6 h-6',
}) => {
  switch (iconKey) {
    case 'weight_loss':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="basitGlowSlim" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FF3BCF" />
              <stop offset="1" stopColor="#F5B335" />
            </linearGradient>
          </defs>
          <path
            d="M9 5h14M9 27h14M10.5 5c0 5.5 5.5 7 5.5 11s-5.5 5.5-5.5 11M21.5 5c0 5.5-5.5 7-5.5 11s5.5 5.5 5.5 11"
            stroke="url(#basitGlowSlim)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="2.2" fill="#F5B335" />
        </svg>
      );

    case 'advanced_weight':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="basitGlowFlame" x1="6" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F5B335" />
              <stop offset="1" stopColor="#FF3BCF" />
            </linearGradient>
          </defs>
          <path
            d="M16.5 4.5c.8 4.2-2.8 6.4-2.8 10 0 2.1 1.5 3.8 3.6 3.8 2.4 0 3.7-2.2 3.2-4.8 2.6 2 4 4.8 4 7.7 0 4.5-3.8 7.8-8.5 7.8S7.5 25.7 7.5 21.2c0-4.9 3.6-8.4 9-16.7Z"
            stroke="url(#basitGlowFlame)"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="8" r="2.4" fill="#F5B335" />
        </svg>
      );

    case 'healthy_lifestyle':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="basitGlowHeart" x1="4" y1="6" x2="28" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FF3BCF" />
              <stop offset="1" stopColor="#F5B335" />
            </linearGradient>
          </defs>
          <path
            d="M16 26.5s-9.5-5.7-9.5-12.7A5.6 5.6 0 0 1 16 10.1a5.6 5.6 0 0 1 9.5 3.7c0 7-9.5 12.7-9.5 12.7Z"
            stroke="url(#basitGlowHeart)"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 16h3.2l1.8-3.4 2.5 6.4 1.8-3h3.7"
            stroke="#F5B335"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'performance_fitness':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="basitGlowBolt" x1="6" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F5B335" />
              <stop offset="1" stopColor="#FF3BCF" />
            </linearGradient>
          </defs>
          <path
            d="M17.5 4.5 8.5 17h7l-1.5 10.5L23.5 15h-7l1-10.5Z"
            stroke="url(#basitGlowBolt)"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="12" stroke="#D000A8" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="3 3" />
        </svg>
      );

    case 'muscle_building':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="basitGlowDumbbell" x1="3" y1="9" x2="29" y2="23" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FF3BCF" />
              <stop offset="1" stopColor="#F5B335" />
            </linearGradient>
          </defs>
          <path
            d="M5 13v6M8.5 10.5v11M23.5 10.5v11M27 13v6M8.5 16h15"
            stroke="url(#basitGlowDumbbell)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'elite_strength':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="basitGlowCrown" x1="4" y1="6" x2="28" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F5B335" />
              <stop offset="0.55" stopColor="#FF3BCF" />
              <stop offset="1" stopColor="#F5B335" />
            </linearGradient>
          </defs>
          <path
            d="M5.5 23.5h21M6 20l2-10 5 4.5L16 7l3 7.5 5-4.5 2 10H6Z"
            stroke="url(#basitGlowCrown)"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="5.5" r="1.5" fill="#F5B335" />
        </svg>
      );
  }
};

export const HealthyDayMealIcon: React.FC<IconProps & { iconKey: DayMealIconKey }> = ({
  iconKey,
  className = 'w-5 h-5',
}) => {
  switch (iconKey) {
    case 'morning_bowl':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 12h16a8 8 0 0 1-16 0Z" stroke="#F5B335" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M8 8.5c0-1.5 1.5-2 1.5-3.5M12 8.5c0-1.5 1.5-2 1.5-3.5M16 8.5c0-1.5 1.5-2 1.5-3.5" stroke="#FF3BCF" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'protein_grill':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" stroke="#FF3BCF" strokeWidth="1.8" />
          <path d="M8.5 10.5 15.5 13.5M9.5 14l5-4" stroke="#F5B335" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'green_detox':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M19 5c-6.5 0-12 3.5-12 10a4 4 0 0 0 4 4c6.5 0 8-6.5 8-14Z" stroke="#F5B335" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M7 19c2.5-3 5.5-6 9-8.5" stroke="#FF3BCF" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'energy_grain':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3v18M12 8l4-3M12 12l4-3M12 16l4-3M12 8L8 5M12 12L8 9M12 16L8 13" stroke="#F5B335" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'hydration_fuel':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3.5s5.5 6.3 5.5 10.2a5.5 5.5 0 1 1-11 0C6.5 9.8 12 3.5 12 3.5Z" stroke="#FF3BCF" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M10 14.5a2.5 2.5 0 0 0 2.5 2.5" stroke="#F5B335" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'champion_feast':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="m12 3.5 2.4 5 5.5.8-4 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-4-3.8 5.5-.8L12 3.5Z" stroke="#F5B335" strokeWidth="1.9" strokeLinejoin="round" />
        </svg>
      );
  }
};
