import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Gift,
  Info,
  Scale,
  ShieldCheck,
  Sparkles,
  X,
  ArrowLeft,
} from 'lucide-react';
import {
  BASIT_ZERO_RESTAURANT_RIGHTS,
  BASIT_ZERO_SERVICES,
  type BasitZeroServiceSpec,
} from './basitZeroServicesData';

interface BasitZeroServicesSectionProps {
  onRequestService: (service: BasitZeroServiceSpec) => void;
}

export const BasitZeroServicesSection: React.FC<BasitZeroServicesSectionProps> = ({
  onRequestService,
}) => {
  const [selectedService, setSelectedService] = useState<BasitZeroServiceSpec | null>(null);
  const [showRightsModal, setShowRightsModal] = useState(false);

  return (
    <section aria-label="خدمات باسط زيرو" className="space-y-3">
      {/* Section Header + Dedicated Restaurant Rights Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#FFD966]" />
            <h3 className="text-sm font-black text-white">
              خدمات باسط زيرو
            </h3>
          </div>
          <p className="text-[11px] font-medium text-[#FFD966]/90">
            منظومة نمو متكاملة لمطعمك بعمولة 0% على الطلبات
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRightsModal(true)}
          className="min-h-[38px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/70 text-[#FFD966] text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer hover:border-[#FFD966] hover:bg-[#4A004F] transition-colors shadow-2xs"
        >
          <Scale className="w-3.5 h-3.5 shrink-0" />
          <span>حقوق المطعم والتزاماته</span>
        </button>
      </div>

      {/* 6 Services Grid — Strictly 2 Columns × 3 Rows */}
      <div className="grid grid-cols-2 gap-2.5">
        {BASIT_ZERO_SERVICES.map((svc) => (
          <div
            key={svc.id}
            role="button"
            tabIndex={0}
            onClick={() => setSelectedService(svc)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedService(svc);
              }
            }}
            className="group basit-royale-card rounded-[18px] p-0 overflow-hidden border border-[#F5B335]/50 hover:border-[#FFD966] flex flex-col justify-between cursor-pointer transition-all active:scale-[0.98]"
          >
            <div>
              {/* Full-Bleed Edge-to-Edge Service Photography */}
              <div className="w-full aspect-[4/3] bg-[#250027] overflow-hidden">
                <img
                  src={svc.imageUrl}
                  alt={svc.titleAr}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${
                    svc.imageFocus === 'top' ? 'object-top' : 'object-center'
                  } group-hover:scale-[1.03] transition-transform duration-300`}
                />
              </div>

              <div className="p-2.5 pb-2 space-y-1 text-start">
                <div className="font-latin text-[9.5px] font-black tracking-wider text-[#FFD966] truncate">
                  {svc.code}
                </div>
                <h4 className="text-xs font-black text-white leading-snug line-clamp-1">
                  {svc.titleAr}
                </h4>
                <p className="text-[10.5px] font-medium text-white/80 leading-snug line-clamp-2 min-h-[28px]">
                  {svc.shortDescAr}
                </p>
              </div>
            </div>

            <div className="px-2.5 pb-2.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedService(svc);
                }}
                className="w-full min-h-[38px] px-2.5 rounded-xl bg-[#38003C] border border-[#F5B335]/70 text-[#FFD966] text-[11px] font-black inline-flex items-center justify-center gap-1 cursor-pointer hover:bg-[linear-gradient(135deg,#FF3BCF,#D000A8,#750068)] hover:text-white transition-colors"
              >
                <span>اعرف المزيد</span>
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Service Detail Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 bg-[#250027]/85 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
          onClick={() => setSelectedService(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] max-h-[88dvh] overflow-y-auto rounded-[24px] basit-royale-card text-white shadow-2xl p-4 space-y-3.5"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-latin text-[10.5px] font-black tracking-wider text-[#FFD966]">
                  {selectedService.code}
                </div>
                <h4 className="text-base font-black text-white leading-snug">
                  {selectedService.titleAr}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="إغلاق"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#38003C] border border-[#F5B335]/65 text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Full Service Image Container */}
            <div className="w-full aspect-[4/3] rounded-2xl bg-[#250027] border border-[#F5B335]/60 overflow-hidden">
              <img
                src={selectedService.imageUrl}
                alt={selectedService.titleAr}
                decoding="async"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover ${
                  selectedService.imageFocus === 'top' ? 'object-top' : 'object-center'
                }`}
              />
            </div>

            {/* Simple Clear Explanation */}
            <div className="rounded-2xl bg-[#38003C] border border-[#F5B335]/50 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#FFD966]">
                <Info className="w-4 h-4 shrink-0" />
                <span>نبذة عن الخدمة</span>
              </div>
              <p className="text-[11.5px] font-medium text-white/90 leading-relaxed">
                {selectedService.explanationAr}
              </p>
            </div>

            {/* What the Restaurant Gains */}
            <div className="rounded-2xl bg-emerald-950/55 border border-emerald-400/50 p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-black text-emerald-300">
                <Gift className="w-4 h-4 shrink-0" />
                <span>ما الذي سيستفيده المطعم؟</span>
              </div>
              <ul className="space-y-1 text-[11px] font-bold text-emerald-100 list-disc ps-4 leading-relaxed">
                {selectedService.restaurantBenefitsAr.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            {/* What the Restaurant Must Provide/Commit */}
            <div className="rounded-2xl bg-[#38003C] border border-[#F5B335]/60 p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#FFD966]">
                <ClipboardCheck className="w-4 h-4 shrink-0" />
                <span>ما الذي يحتاج المطعم إلى تقديمه أو الالتزام به؟</span>
              </div>
              <ul className="space-y-1 text-[11px] font-bold text-white/90 list-disc ps-4 leading-relaxed">
                {selectedService.restaurantCommitmentsAr.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            {/* How to Activate / Benefit */}
            <div className="rounded-2xl bg-[#38003C] border border-[#F5B335]/50 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-black text-white">
                <FileCheck2 className="w-4 h-4 text-[#FFD966] shrink-0" />
                <span>طريقة الاستفادة من الخدمة</span>
              </div>
              <p className="text-[11px] font-medium text-white/85 leading-relaxed">
                {selectedService.howToUseAr}
              </p>
            </div>

            {/* Free vs Optional Paid Clarity (Zero Unapproved Prices) */}
            <div className="rounded-2xl bg-[#4A004F] border border-[#FF3BCF]/50 p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-[#FFD966]">
                  هل الخدمة مجانية أم مدفوعة؟
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-[#38003C] border border-[#F5B335]/60 text-[10px] font-black text-[#FFD966] shrink-0">
                  {selectedService.pricingBadgeAr}
                </span>
              </div>
              <p className="text-[11px] font-bold text-white/90 leading-relaxed">
                {selectedService.pricingStatusAr}
              </p>
            </div>

            {/* Primary CTA Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const chosen = selectedService;
                  setSelectedService(null);
                  onRequestService(chosen);
                }}
                className="flex-1 min-h-[46px] px-4 rounded-xl basit-glass-btn-primary text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>طلب الخدمة</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedService(null);
                  setShowRightsModal(true);
                }}
                className="min-h-[46px] px-3 rounded-xl bg-[#38003C] border border-[#F5B335]/65 text-white text-[11px] font-black inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5 text-[#FFD966]" />
                <span>حقوق المطعم</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Restaurant Rights & Obligations Modal (Approved Business Model) */}
      {showRightsModal && (
        <div
          className="fixed inset-0 z-50 bg-[#250027]/85 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
          onClick={() => setShowRightsModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] max-h-[86dvh] overflow-y-auto rounded-[24px] basit-royale-card text-white shadow-2xl p-4 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#38003C] border border-[#F5B335]/70 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-[#FFD966]" />
                </div>
                <div>
                  <div className="font-latin text-[10px] font-black tracking-wider text-[#FFD966]">
                    BASIT ZERO · CHARTER
                  </div>
                  <h4 className="text-sm font-black text-white">
                    حقوق المطعم والتزاماته
                  </h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRightsModal(false)}
                aria-label="إغلاق"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#38003C] border border-[#F5B335]/65 text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#38003C] border border-[#F5B335]/60 p-3 text-[11.5px] font-bold text-[#FFD966] leading-relaxed">
              نموذج العمل المعتمد في باسط زيرو قائم على الشفافية الكاملة وحماية دخل المطعم بنسبة 100%:
            </div>

            <ul className="space-y-2">
              {BASIT_ZERO_RESTAURANT_RIGHTS.map((rule, idx) => (
                <li
                  key={idx}
                  className="rounded-2xl bg-[#38003C] border border-[#F5B335]/45 p-3 flex items-start gap-2.5 text-xs font-bold text-white leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#7CE83A] shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setShowRightsModal(false)}
              className="w-full min-h-[44px] rounded-xl basit-glass-btn-primary text-xs font-black cursor-pointer"
            >
              فهمت — إغلاق
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
