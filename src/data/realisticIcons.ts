import realAiStudioImg from '../assets/images/real_ai_studio_icon_1797517783724.jpg';
import realRewardsGiftImg from '../assets/images/real_rewards_gift_icon_1797517783063.jpg';
import realCorporateContractImg from '../assets/images/real_corporate_contract_icon_1797517783476.jpg';
import realSchoolHospitalMealImg from '../assets/images/real_school_hospital_meal_icon_1797517783826.jpg';
import realDeliveryVanImg from '../assets/images/real_delivery_van_icon_1797517784728.jpg';
import realProCateringBuffetImg from '../assets/images/real_pro_catering_buffet_icon_1797517786502.jpg';

import basitMicrowaveIcon from '../assets/images/icon_basit_meal_white_1797502198980.jpg';
import basitHealthyWhiteIcon from '../assets/images/icon_basit_healthy_white_1797502197177.jpg';
import basitEmergencyWhiteIcon from '../assets/images/icon_emergency_relief_white_1797502195143.jpg';
import freshSealImg from '../assets/images/icon_fresh_seal_white_1797502197265.jpg';

import chefToqueFactoryImg from '../assets/images/chef_toque_factory_card_1797267472429.jpg';
import factorySystemImg from '../assets/images/sector_factory_system_1795835811281.jpg';
import businessSectorImg from '../assets/images/sector_basit_business_1795835809972.jpg';
import marketplaceImg from '../assets/images/sector_basit_marketplace_1795835808993.jpg';
import ownerFinanceImg from '../assets/images/sector_owner_finance_1795835811089.jpg';
import cateringVipImg from '../assets/images/catering_vip_spread_1794513442775.jpg';
import sevenStarBuffetImg from '../assets/images/basit_catering_buffet_1795841338773.jpg';
import eventsHospitalityImg from '../assets/images/basit_events_hospitality_1794650656648.jpg';
import charcoalGrillsImg from '../assets/images/succulent_charcoal_grills_1795443029475.jpg';
import charityMealsImg from '../assets/images/basit_charity_meals_1795841339828.jpg';
import cashbackImg from '../assets/images/basit_reward_cashback_1797440657943.jpg';
import discountCouponsImg from '../assets/images/basit_discount_coupons_1795562708296.jpg';
import datesCollectionImg from '../assets/images/basit_dates_collection_grade_a_1795846885412.jpg';
import freshFruitsImg from '../assets/images/fresh_3d_fruits_collection_1795563668485.jpg';
import coffeeRoasteryImg from '../assets/images/coffee_nuts_roastery_1794847882208.jpg';
import pizzaMixImg from '../assets/images/pizza_oriental_western_mix_1795443026422.jpg';
import sushiOfferImg from '../assets/images/sushi_platter_offer_1794836175423.jpg';
import alAinRestaurantsImg from '../assets/images/al_ain_restaurants_feast_1794529871083.jpg';
import cinemaImg from '../assets/images/diamond_madinaty_cinema_1794767049039.jpg';
import aquaParkImg from '../assets/images/aqua_park_kids_slides_1794767048596.jpg';
import circusImg from '../assets/images/al_ain_kids_circus_fun_1794529872787.jpg';
import kidsPlayImg from '../assets/images/kids_soft_play_zone_1794767048823.jpg';
import spaImg from '../assets/images/ghazal_spa_lounge_1794836176633.jpg';
import barberImg from '../assets/images/luxury_barber_lounge_1794767049365.jpg';
import saltCaveImg from '../assets/images/therapeutic_salt_cave_room_1795443030309.jpg';
import oudNightImg from '../assets/images/al_ain_oud_oriental_night_1794529872267.jpg';
import rallyImg from '../assets/images/obour_rally_motorsport_1794767048719.jpg';
import baitAlEilaImg from '../assets/images/bait_al_eila_kitchen_prep_1795368109434.jpg';
import hospitalityProgramImg from '../assets/images/program_fit_life_1797153734494.jpg';
import { BASIT_OFFICIAL_LOGO_PNG } from '../components/BasitBrandMark';

/** Official attached BASIT ZERO emblem (render as-is with no border or frame) */
export const BASIT_ZERO_OFFICIAL_EMBLEM = '/assets/aistudio/image.png__3__cbbd644a.png';
export const GNH_OFFICIAL_EMBLEM = '/assets/aistudio/Gemini_Generated_Image_ef6bz4ef6bz4ef6b_bd9c7b43.png';
export const HACCP_OFFICIAL_EMBLEM = '/assets/aistudio/image_51eee4e8.png';

export const REAL_ICON_IMAGES = {
  aiStudio: realAiStudioImg,
  rewardsGift: realRewardsGiftImg,
  corporateContract: realCorporateContractImg,
  schoolHospitalMeal: realSchoolHospitalMealImg,
  deliveryVan: realDeliveryVanImg,
  proCateringBuffet: realProCateringBuffetImg,
  basitMeals: basitMicrowaveIcon,
  basitCard: '/assets/aistudio/image__4__34dded3f.png',
  fridayOffer: '/assets/aistudio/474297cb-ee27-4a13-962e-83e0c4b50ef4_db19e4d4.png',
  basitHealthy: basitHealthyWhiteIcon,
  emergency: basitEmergencyWhiteIcon,
  freshSeal: freshSealImg,
  basitZero: BASIT_ZERO_OFFICIAL_EMBLEM,
  gnh: GNH_OFFICIAL_EMBLEM,
  haccp: HACCP_OFFICIAL_EMBLEM,
  basitLogo: BASIT_OFFICIAL_LOGO_PNG,
  chefKitchen: chefToqueFactoryImg,
  factory: factorySystemImg,
  business: businessSectorImg,
  marketplace: marketplaceImg,
  ownerFinance: ownerFinanceImg,
  hospitality: cateringVipImg,
  buffet: sevenStarBuffetImg,
  events: eventsHospitalityImg,
  grills: charcoalGrillsImg,
  charity: charityMealsImg,
  cashback: cashbackImg,
  coupons: discountCouponsImg,
  dates: datesCollectionImg,
  fruits: freshFruitsImg,
  coffee: coffeeRoasteryImg,
  pizza: pizzaMixImg,
  sushi: sushiOfferImg,
  alAin: alAinRestaurantsImg,
  cinema: cinemaImg,
  aquaPark: aquaParkImg,
  circus: circusImg,
  kids: kidsPlayImg,
  spa: spaImg,
  barber: barberImg,
  salt: saltCaveImg,
  oud: oudNightImg,
  rally: rallyImg,
  homeKitchen: baitAlEilaImg,
  fitness: hospitalityProgramImg,
} as const;

const ICON_KEY_PHOTO_MAP: Record<string, { src: string; contain?: boolean }> = {
  chef: { src: REAL_ICON_IMAGES.chefKitchen },
  kitchens: { src: REAL_ICON_IMAGES.homeKitchen },
  utensils: { src: REAL_ICON_IMAGES.basitMeals, contain: true },
  meals: { src: REAL_ICON_IMAGES.basitMeals, contain: true },
  factory: { src: REAL_ICON_IMAGES.factory },
  schools: { src: REAL_ICON_IMAGES.schoolHospitalMeal, contain: true },
  education: { src: REAL_ICON_IMAGES.schoolHospitalMeal, contain: true },
  hospital: { src: REAL_ICON_IMAGES.schoolHospitalMeal, contain: true },
  hospitals: { src: REAL_ICON_IMAGES.schoolHospitalMeal, contain: true },
  conference: { src: REAL_ICON_IMAGES.proCateringBuffet, contain: true },
  conferences_buffets: { src: REAL_ICON_IMAGES.proCateringBuffet, contain: true },
  banquet: { src: REAL_ICON_IMAGES.proCateringBuffet, contain: true },
  party: { src: REAL_ICON_IMAGES.events },
  parties_events: { src: REAL_ICON_IMAGES.events },
  occasions: { src: REAL_ICON_IMAGES.events },
  christmas_corporate: { src: REAL_ICON_IMAGES.events },
  gift: { src: REAL_ICON_IMAGES.rewardsGift, contain: true },
  daily_rewards: { src: REAL_ICON_IMAGES.rewardsGift, contain: true },
  orders: { src: REAL_ICON_IMAGES.basitMeals, contain: true },
  truck: { src: REAL_ICON_IMAGES.deliveryVan, contain: true },
  delivery: { src: REAL_ICON_IMAGES.deliveryVan, contain: true },
  driver: { src: REAL_ICON_IMAGES.deliveryVan, contain: true },
  courier: { src: REAL_ICON_IMAGES.deliveryVan, contain: true },
  warehouse: { src: REAL_ICON_IMAGES.marketplace },
  products: { src: REAL_ICON_IMAGES.marketplace },
  inventory: { src: REAL_ICON_IMAGES.marketplace },
  layers: { src: REAL_ICON_IMAGES.corporateContract, contain: true },
  coupon: { src: REAL_ICON_IMAGES.coupons },
  offers: { src: REAL_ICON_IMAGES.coupons },
  support: { src: REAL_ICON_IMAGES.corporateContract, contain: true },
  complaints: { src: REAL_ICON_IMAGES.corporateContract, contain: true },
  star: { src: REAL_ICON_IMAGES.buffet },
  portfolio: { src: REAL_ICON_IMAGES.hospitality },
  register: { src: REAL_ICON_IMAGES.basitLogo, contain: true },
  customer: { src: REAL_ICON_IMAGES.basitCard, contain: true },
  user: { src: REAL_ICON_IMAGES.basitCard, contain: true },
  business: { src: REAL_ICON_IMAGES.corporateContract, contain: true },
  companies: { src: REAL_ICON_IMAGES.corporateContract, contain: true },
  merchant: { src: REAL_ICON_IMAGES.marketplace },
  market: { src: REAL_ICON_IMAGES.marketplace },
  store: { src: REAL_ICON_IMAGES.marketplace },
  shopping: { src: REAL_ICON_IMAGES.marketplace },
  sushi: { src: REAL_ICON_IMAGES.sushi },
  shield: { src: REAL_ICON_IMAGES.haccp, contain: true },
  admin: { src: REAL_ICON_IMAGES.ownerFinance },
  receipt: { src: REAL_ICON_IMAGES.corporateContract, contain: true },
  finance: { src: REAL_ICON_IMAGES.ownerFinance },
  wallet: { src: REAL_ICON_IMAGES.cashback },
  payments: { src: REAL_ICON_IMAGES.cashback },
  notifications: { src: REAL_ICON_IMAGES.rewardsGift, contain: true },
  calendar: { src: REAL_ICON_IMAGES.events },
  cinema: { src: REAL_ICON_IMAGES.cinema },
  aqua_park: { src: REAL_ICON_IMAGES.aquaPark },
  circus: { src: REAL_ICON_IMAGES.circus },
  kids: { src: REAL_ICON_IMAGES.kids },
  spa: { src: REAL_ICON_IMAGES.spa },
  barber: { src: REAL_ICON_IMAGES.barber },
  salt: { src: REAL_ICON_IMAGES.salt },
  charity: { src: REAL_ICON_IMAGES.charity },
  heart: { src: REAL_ICON_IMAGES.charity },
  scale: { src: REAL_ICON_IMAGES.charity },
  oud: { src: REAL_ICON_IMAGES.oud },
  coffee: { src: REAL_ICON_IMAGES.coffee },
  pizza: { src: REAL_ICON_IMAGES.pizza },
  grills: { src: REAL_ICON_IMAGES.grills },
  grill: { src: REAL_ICON_IMAGES.grills },
  oil_rigs_remote: { src: REAL_ICON_IMAGES.grills },
  globe: { src: REAL_ICON_IMAGES.gnh, contain: true },
  compass: { src: REAL_ICON_IMAGES.gnh, contain: true },
  dates_harvest: { src: REAL_ICON_IMAGES.dates },
  sahar_meals: { src: REAL_ICON_IMAGES.charity },
  usufruct: { src: REAL_ICON_IMAGES.ownerFinance },
  opportunity: { src: REAL_ICON_IMAGES.ownerFinance },
  file: { src: REAL_ICON_IMAGES.corporateContract, contain: true },
  analytics: { src: REAL_ICON_IMAGES.ownerFinance },
  reports: { src: REAL_ICON_IMAGES.corporateContract, contain: true },
  rally: { src: REAL_ICON_IMAGES.rally },
  building: { src: REAL_ICON_IMAGES.hospitality },
  healthy: { src: REAL_ICON_IMAGES.basitHealthy, contain: true },
  'heart-pulse': { src: REAL_ICON_IMAGES.basitHealthy, contain: true },
  'chef-hat': { src: REAL_ICON_IMAGES.chefKitchen },
  handshake: { src: REAL_ICON_IMAGES.corporateContract, contain: true },
  'credit-card': { src: REAL_ICON_IMAGES.basitCard, contain: true },
  landmark: { src: REAL_ICON_IMAGES.ownerFinance },
  basit_zero: { src: REAL_ICON_IMAGES.basitZero, contain: true },
  rocket: { src: REAL_ICON_IMAGES.basitZero, contain: true },
  ai_studio: { src: REAL_ICON_IMAGES.aiStudio, contain: true },
  sparkles: { src: REAL_ICON_IMAGES.aiStudio, contain: true },
  emergency: { src: REAL_ICON_IMAGES.emergency, contain: true },
  siren: { src: REAL_ICON_IMAGES.emergency, contain: true },
  al_ain: { src: REAL_ICON_IMAGES.alAin },
  about: { src: REAL_ICON_IMAGES.basitLogo, contain: true },
  home: { src: REAL_ICON_IMAGES.basitLogo, contain: true },
  chefhat: { src: REAL_ICON_IMAGES.chefKitchen },
  building2: { src: REAL_ICON_IMAGES.hospitality },
  hourglass: { src: REAL_ICON_IMAGES.corporateContract, contain: true },
  users2: { src: REAL_ICON_IMAGES.basitCard, contain: true },
  filetext: { src: REAL_ICON_IMAGES.corporateContract, contain: true },
  usercheck: { src: REAL_ICON_IMAGES.basitCard, contain: true },
  utensilscrossed: { src: REAL_ICON_IMAGES.basitMeals, contain: true },
  megaphone: { src: REAL_ICON_IMAGES.coupons },
  ticketpercent: { src: REAL_ICON_IMAGES.coupons },
  boxes: { src: REAL_ICON_IMAGES.marketplace },
  messagesquarewarning: { src: REAL_ICON_IMAGES.corporateContract, contain: true },
  shieldcheck: { src: REAL_ICON_IMAGES.haccp, contain: true },
  barchart3: { src: REAL_ICON_IMAGES.ownerFinance },
  lockkeyhole: { src: REAL_ICON_IMAGES.ownerFinance },
  messagecircle: { src: REAL_ICON_IMAGES.rewardsGift, contain: true },
  flame: { src: REAL_ICON_IMAGES.grills },
  sliders: { src: REAL_ICON_IMAGES.ownerFinance },
};

export function resolveRealisticIcon(iconKey: string): { src: string; contain: boolean } {
  const normalized = iconKey.toLowerCase().trim();
  const entry = ICON_KEY_PHOTO_MAP[normalized];
  if (entry) {
    return { src: entry.src, contain: Boolean(entry.contain) };
  }
  return { src: REAL_ICON_IMAGES.proCateringBuffet, contain: true };
}
