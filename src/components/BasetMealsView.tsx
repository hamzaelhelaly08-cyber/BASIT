import React, { useEffect, useState } from 'react';
import {
  HeartHandshake,
  ShieldAlert,
  Siren,
  Phone,
  Building2,
  Truck,
  PackageCheck,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { VODAFONE_CASH_NUMBER, type LanguageCode } from '../data/phase1Data';
import { CHARITY_CARAVAN_CARTONS_IMG } from '../data/visitorWorldData';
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
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'charity',
      titleAr: 'أعمال الخير',
      titleEn: 'Charity Deeds',
      icon: HeartHandshake,
    },
    {
      id: 'relief',
      titleAr: 'الإغاثة والكوارث',
      titleEn: 'Disaster Relief',
      icon: ShieldAlert,
    },
    {
      id: 'emergency',
      titleAr: 'الوجبات الطارئة',
      titleEn: 'Emergency Meals',
      icon: Siren,
    },
  ];

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="space-y-4 pb-3">
      {/* Strictly 3 Categories Switcher */}
      <div
        role="tablist"
        aria-label={isRtl ? 'فئات وجبات باسط الثلاث' : 'Three BASIT Meal Categories'}
        className="basit-royale-card grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl shadow-xs"
      >
        {categories.map((cat) => {
          const Icon = cat.icon;
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`min-h-[54px] px-1.5 py-2 rounded-xl text-[11px] font-black flex flex-col items-center justify-center gap-1 text-center leading-tight cursor-pointer transition-all ${
                active
                  ? cat.id === 'emergency'
                    ? 'bg-[#DC2626] border border-[#FFD966] text-white shadow-sm'
                    : 'bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white shadow-sm'
                  : 'text-white/90 hover:bg-[#38003C]/65'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-[#FFD966]' : cat.id === 'emergency' ? 'text-[#FF6B6B]' : 'text-[#FFD966]'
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

      {/* Category 2: وجبات الإغاثة والكوارث (Visual Card + Concise Icon Specs Only) */}
      {activeCategory === 'relief' && (
        <div className="basit-royale-card rounded-3xl overflow-hidden shadow-xs">
          <div className="aspect-[16/9] w-full bg-[#38003C] overflow-hidden">
            <img
              src={CHARITY_CARAVAN_CARTONS_IMG}
              alt={isRtl ? 'قافلة الإغاثة والكوارث' : 'Disaster Relief Convoy'}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-3.5 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-[11px] font-black text-white">
              <div className="p-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/45 flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-[#FFD966] shrink-0" />
                <span>{isRtl ? 'عبوات إغاثة معقمة' : 'Sealed Packs'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/45 flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#FFD966] shrink-0" />
                <span>{isRtl ? '5 مطابخ مركزية' : '5 Kitchens'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/45 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#FFD966] shrink-0" />
                <span className="tabular-nums">ADIB: 200000584581</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/45 flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#FFD966] shrink-0" />
                <span dir="ltr" className="font-mono">{VODAFONE_CASH_NUMBER}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenReliefQuoteModal}
              className="w-full min-h-[46px] rounded-xl bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] border border-[#FFD966] text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <ShieldAlert className="w-4 h-4 text-[#FFD966]" />
              <span>{isRtl ? 'تنسيق قافلة إغاثة' : 'Coordinate Relief Convoy'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Category 3: الوجبات الطارئة (Icon-Driven Concise Specs + Direct CTA) */}
      {activeCategory === 'emergency' && (
        <div className="basit-royale-card rounded-3xl p-4 space-y-3.5 shadow-xs">
          <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-black text-white">
            <div className="p-2.5 rounded-2xl bg-[#68001A]/75 border border-[#FF6B6B]/45 flex flex-col items-center gap-1.5">
              <Siren className="w-5 h-5 text-[#FF6B6B]" />
              <span>{isRtl ? 'استجابة 24/7' : '24/7 Dispatch'}</span>
            </div>
            <div className="p-2.5 rounded-2xl bg-[#38003C] border border-[#F5B335]/45 flex flex-col items-center gap-1.5">
              <PackageCheck className="w-5 h-5 text-[#FFD966]" />
              <span>{isRtl ? '50–5,000+ وجبة' : '50–5,000+ Meals'}</span>
            </div>
            <div className="p-2.5 rounded-2xl bg-[#38003C] border border-[#F5B335]/45 flex flex-col items-center gap-1.5">
              <Truck className="w-5 h-5 text-[#FFD966]" />
              <span>{isRtl ? 'كافة المحافظات' : 'Nationwide'}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenEmergencyModal}
            className="w-full min-h-[48px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] border border-[#FFD966]/70 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <Siren className="w-4 h-4 text-white" />
            <span>{isRtl ? 'طلب وجبات طوارئ فوري' : 'Dispatch Emergency Meals'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
