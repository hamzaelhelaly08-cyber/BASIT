import React from 'react';
import type { HealthyProgramIconKey } from '../../data/healthyProgramsData';

import rashaqaCoverImg from '../../assets/images/program_rashaqa_fit_1797153736059.jpg';
import rashaqaPlusCoverImg from '../../assets/images/program_rashaqa_plus_1797153735457.jpg';
import fitLifeCoverImg from '../../assets/images/program_fit_life_1797153734494.jpg';
import fitLifePlusCoverImg from '../../assets/images/program_fit_life_plus_1797153734788.jpg';
import powerCoverImg from '../../assets/images/program_power_muscle_1797153736222.jpg';
import powerMaxCoverImg from '../../assets/images/program_power_max_1797153735277.jpg';

import healthyBowlImg from '../../assets/images/sector_basit_healthy_1795835812014.jpg';
import charcoalGrillImg from '../../assets/images/succulent_charcoal_grills_1795443029475.jpg';
import avocadoImg from '../../assets/images/ripe_hass_avocados_1795834650780.jpg';
import fruitsImg from '../../assets/images/fresh_3d_fruits_collection_1795563668485.jpg';
import datesImg from '../../assets/images/basit_dates_collection_grade_a_1795846885412.jpg';
import canteenPlatterImg from '../../assets/images/canteen_hot_meals_platter_1794852898424.jpg';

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

const PROGRAM_PHOTO_MAP: Record<HealthyProgramIconKey, { src: string; alt: string }> = {
  weight_loss: { src: rashaqaCoverImg, alt: 'برنامج رشاقة' },
  advanced_weight: { src: rashaqaPlusCoverImg, alt: 'برنامج رشاقة بلس' },
  healthy_lifestyle: { src: fitLifeCoverImg, alt: 'برنامج فيت لايف' },
  performance_fitness: { src: fitLifePlusCoverImg, alt: 'برنامج فيت لايف بلس' },
  muscle_building: { src: powerCoverImg, alt: 'برنامج باور' },
  elite_strength: { src: powerMaxCoverImg, alt: 'برنامج باور ماكس' },
};

const DAY_MEAL_PHOTO_MAP: Record<DayMealIconKey, { src: string; alt: string }> = {
  morning_bowl: { src: healthyBowlImg, alt: 'وجبة صباحية متوازنة' },
  protein_grill: { src: charcoalGrillImg, alt: 'وجبة بروتين مشوي' },
  green_detox: { src: avocadoImg, alt: 'سلطة خضراء ودهون صحية' },
  energy_grain: { src: fruitsImg, alt: 'طاقة وحبوب وفواكه طازجة' },
  hydration_fuel: { src: datesImg, alt: 'تمور وطاقة طبيعية' },
  champion_feast: { src: canteenPlatterImg, alt: 'وجبة الأبطال المتكاملة' },
};

export const HealthyProgramIcon: React.FC<IconProps & { iconKey: HealthyProgramIconKey }> = ({
  iconKey,
  className = 'w-6 h-6',
}) => {
  const item = PROGRAM_PHOTO_MAP[iconKey] || PROGRAM_PHOTO_MAP.weight_loss;
  return (
    <img
      src={item.src}
      alt={item.alt}
      loading="lazy"
      decoding="async"
      className={`${className} rounded-full object-cover shrink-0 shadow-xs`}
    />
  );
};

export const HealthyDayMealIcon: React.FC<IconProps & { iconKey: DayMealIconKey }> = ({
  iconKey,
  className = 'w-5 h-5',
}) => {
  const item = DAY_MEAL_PHOTO_MAP[iconKey] || DAY_MEAL_PHOTO_MAP.morning_bowl;
  return (
    <img
      src={item.src}
      alt={item.alt}
      loading="lazy"
      decoding="async"
      className={`${className} rounded-full object-cover shrink-0`}
    />
  );
};
