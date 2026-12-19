import React, { useEffect, useState } from 'react';
import { ShieldAlert, Siren } from 'lucide-react';
import type { User } from 'firebase/auth';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { VODAFONE_CASH_NUMBER, type LanguageCode } from '../data/phase1Data';
import { CHARITY_CARAVAN_CARTONS_IMG } from '../data/visitorWorldData';
import { REAL_ICON_IMAGES } from '../data/realisticIcons';
import { db } from '../lib/firebase';
import type { CharityContributionDoc, CharityInitiativeDoc } from '../types/faydEcosystem';
import { CharityGoodDeedsView } from './CharityGoodDeedsView';

type BasetMealCategory = 'charity' | 'relief' | 'emergency';

interface BasetMealsViewProps {
  lang: LanguageCode;
  user: User | null;
  onRequireSignIn: () => void;
  onOpenEmergencyModal: () => void;
  onOpenReliefQuoteModal: () => void;
  onBackHome: () => void;
  onToast: (msg: string) => void;
}

export const BasetMealsView: React.FC<BasetMealsViewProps> = ({
  lang,
  user,
  onRequireSignIn,
  onOpenEmergencyModal,
  onOpenReliefQuoteModal,
  onBackHome,
  onToast,
}) => {
  const isRtl = lang === 'ar';
  const [activeCategory, setActiveCategory] = useState<BasetMealCategory>('charity');
  const [initiatives, setInitiatives] = useState<CharityInitiativeDoc[]>([]);
  const [myContributions, setMyContributions] = useState<CharityContributionDoc[]>([]);

  useEffect(() => {
    const qInit = query(
      collection(db, 'charity_initiatives'),
      where('isApproved', '==', true),
      where('isActive', '==', true)
    );
    const unsubInit = onSnapshot(
      qInit,
      (snap) => setInitiatives(snap.docs.map((d) => d.data() as CharityInitiativeDoc)),
      () => setInitiatives([])
    );

    let unsubContrib: (() => void) | null = null;
    if (user?.uid) {
      const qContrib = query(
        collection(db, 'charity_contributions'),
        where('contributorUid', '==', user.uid)
      );
      unsubContrib = onSnapshot(
        qContrib,
        (snap) => setMyContributions(snap.docs.map((d) => d.data() as CharityContributionDoc)),
        () => setMyContributions([])
      );
    } else {
      setMyContributions([]);
    }

    return () => {
      unsubInit();
      if (unsubContrib) unsubContrib();
    };
  }, [user?.uid]);

  const categories: {
    id: BasetMealCategory;
    titleAr: string;
    titleEn: string;
    image: string;
    contain?: boolean;
  }[] = [
    {
      id: 'charity',
      titleAr: 'أعمال الخير',
      titleEn: 'Charity Deeds',
      image: REAL_ICON_IMAGES.charity,
    },
    {
      id: 'relief',
      titleAr: 'الإغاثة والكوارث',
      titleEn: 'Disaster Relief',
      image: REAL_ICON_IMAGES.deliveryVan,
      contain: true,
    },
    {
      id: 'emergency',
      titleAr: 'الوجبات الطارئة',
      titleEn: 'Emergency Meals',
      image: REAL_ICON_IMAGES.emergency,
      contain: true,
    },
  ];

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="space-y-5 pb-6">
      {/* Strictly 3 Categories Switcher (Borderless Bento Tabs) */}
      <div
        role="tablist"
        aria-label={isRtl ? 'فئات وجبات باسط الثلاث' : 'Three BASIT Meal Categories'}
        className="basit-bento-card grid grid-cols-3 gap-2 p-2"
      >
        {categories.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`min-h-[64px] px-2 py-2.5 rounded-2xl text-xs font-black flex flex-col items-center justify-center gap-1.5 text-center leading-tight cursor-pointer transition-all ${
                active
                  ? cat.id === 'emergency'
                    ? 'bg-[#DC2626] text-white shadow-sm'
                    : 'basit-glass-btn-primary text-white shadow-sm'
                  : 'bg-[#FAF9F6] text-[#111111] hover:text-[#68005F]'
              }`}
            >
              <img
                src={cat.image}
                alt={isRtl ? cat.titleAr : cat.titleEn}
                className={`w-7 h-7 shrink-0 ${
                  cat.contain ? 'object-contain' : 'object-cover rounded-lg'
                }`}
              />
              <span>{isRtl ? cat.titleAr : cat.titleEn}</span>
            </button>
          );
        })}
      </div>

      {/* Category 1: أعمال الخير */}
      {activeCategory === 'charity' && (
        <CharityGoodDeedsView
          lang={lang}
          user={user}
          initiatives={initiatives}
          myContributions={myContributions}
          onRequireSignIn={onRequireSignIn}
          onBackHome={onBackHome}
          onToast={onToast}
        />
      )}

      {/* Category 2: وجبات الإغاثة والكوارث (Full-Bleed Bento Card) */}
      {activeCategory === 'relief' && (
        <div className="basit-bento-card overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 aspect-[16/10] w-full bg-[#38003C] overflow-hidden relative">
              <img
                src={CHARITY_CARAVAN_CARTONS_IMG}
                alt={isRtl ? 'قافلة الإغاثة والكوارث' : 'Disaster Relief Convoy'}
                className="w-full h-full object-cover"
              />
              <div aria-hidden="true" className="absolute inset-0 basit-scrim-plum" />
            </div>
            <div className="lg:col-span-6 p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="grid grid-cols-2 gap-3 text-xs font-black text-[#111111]">
                <div className="p-3 rounded-2xl bg-[#FAF9F6] flex items-center gap-2.5">
                  <img
                    src={REAL_ICON_IMAGES.basitMeals}
                    alt={isRtl ? 'عبوات إغاثة معقمة' : 'Sealed Packs'}
                    className="w-8 h-8 object-contain shrink-0"
                  />
                  <span>{isRtl ? 'عبوات إغاثة معقمة' : 'Sealed Packs'}</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#FAF9F6] flex items-center gap-2.5">
                  <img
                    src={REAL_ICON_IMAGES.chefKitchen}
                    alt={isRtl ? '5 مطابخ مركزية' : '5 Kitchens'}
                    className="w-8 h-8 rounded-xl object-cover shrink-0"
                  />
                  <span>{isRtl ? '5 مطابخ مركزية' : '5 Kitchens'}</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#FAF9F6] flex items-center gap-2.5">
                  <img
                    src={REAL_ICON_IMAGES.corporateContract}
                    alt="ADIB"
                    className="w-8 h-8 object-contain shrink-0"
                  />
                  <span className="tabular-nums text-[11px]">ADIB: 200000584581</span>
                </div>
                <div className="p-3 rounded-2xl bg-[#FAF9F6] flex items-center gap-2.5">
                  <img
                    src={REAL_ICON_IMAGES.cashback}
                    alt="Vodafone Cash"
                    className="w-8 h-8 rounded-xl object-cover shrink-0"
                  />
                  <span dir="ltr" className="font-mono text-[11px]">{VODAFONE_CASH_NUMBER}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenReliefQuoteModal}
                className="w-full min-h-[48px] rounded-full basit-glass-btn-primary text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <ShieldAlert className="w-4 h-4 text-white" />
                <span>{isRtl ? 'تنسيق قافلة إغاثة' : 'Coordinate Relief Convoy'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category 3: الوجبات الطارئة (Borderless Bento Grid) */}
      {activeCategory === 'emergency' && (
        <div className="basit-bento-card p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs font-black text-[#111111]">
            <div className="p-4 rounded-2xl bg-[#FAF9F6] flex flex-col items-center gap-2">
              <img
                src={REAL_ICON_IMAGES.emergency}
                alt={isRtl ? 'استجابة 24/7' : '24/7 Dispatch'}
                className="w-11 h-11 object-contain"
              />
              <span>{isRtl ? 'استجابة 24/7' : '24/7 Dispatch'}</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF9F6] flex flex-col items-center gap-2">
              <img
                src={REAL_ICON_IMAGES.basitMeals}
                alt={isRtl ? '50–5,000+ وجبة' : '50–5,000+ Meals'}
                className="w-11 h-11 object-contain"
              />
              <span>{isRtl ? '50–5,000+ وجبة' : '50–5,000+ Meals'}</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#FAF9F6] flex flex-col items-center gap-2">
              <img
                src={REAL_ICON_IMAGES.deliveryVan}
                alt={isRtl ? 'كافة المحافظات' : 'Nationwide'}
                className="w-11 h-11 object-contain"
              />
              <span>{isRtl ? 'كافة المحافظات' : 'Nationwide'}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenEmergencyModal}
            className="w-full min-h-[50px] rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-md transition-colors"
          >
            <Siren className="w-4 h-4 text-white" />
            <span>{isRtl ? 'طلب وجبات طوارئ فوري' : 'Dispatch Emergency Meals'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
