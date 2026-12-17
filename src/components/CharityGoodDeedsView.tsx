import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Clock,
  Lock,
  Video,
  Phone,
  Building2,
  HeartHandshake,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { VODAFONE_CASH_NUMBER, type LanguageCode } from '../data/phase1Data';
import {
  CHARITY_CARAVAN_CARTONS_IMG,
  CHARITY_GAZA_RELIEF_VIDEO,
  COMMUNITY_SEASONAL_EID_IMG,
} from '../data/visitorWorldData';
import charityReliefConvoyImg from '../assets/images/charity_relief_convoy_1796934080893.jpg';
import type {
  CharityContributionDoc,
  CharityInitiativeDoc,
} from '../types/faydEcosystem';
import { submitCharityContribution } from '../services/faydFirestoreService';

interface CharityGoodDeedsViewProps {
  lang: LanguageCode;
  user: User | null;
  initiatives: CharityInitiativeDoc[];
  myContributions: CharityContributionDoc[];
  onRequireSignIn: () => void;
  onBackHome: () => void;
  onToast: (msg: string) => void;
}

export const CharityGoodDeedsView: React.FC<CharityGoodDeedsViewProps> = ({
  lang,
  user,
  initiatives,
  myContributions,
  onRequireSignIn,
  onToast,
}) => {
  const isRtl = lang === 'ar';

  const [selectedInitiative, setSelectedInitiative] = useState<CharityInitiativeDoc | null>(null);
  const [contributorName, setContributorName] = useState('');
  const [phone, setPhone] = useState('');
  const [pledgeAmountEGP, setPledgeAmountEGP] = useState('250');
  const [contributionNote, setContributionNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInitiative) return;
    if (!user) {
      onRequireSignIn();
      return;
    }
    setSubmitting(true);
    try {
      const id = await submitCharityContribution(user, selectedInitiative, {
        contributorName: contributorName || user.displayName || 'مساهم',
        phone,
        contributionNote,
        pledgeAmountEGP: Math.max(0, Number(pledgeAmountEGP) || 0),
      });
      setSelectedInitiative(null);
      setContributionNote('');
      onToast(
        isRtl
          ? `تم تسجيل مساهمتك رقم ${id} في "${selectedInitiative.titleAr}". ستُحدّث الإحصائيات بعد التحقق والتنفيذ الموثق.`
          : `Charity contribution ${id} recorded.`
      );
    } catch (err) {
      onToast(
        err instanceof Error
          ? err.message
          : isRtl
            ? 'تعذر تسجيل المساهمة الخيرية.'
            : 'Failed to submit contribution.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 pb-3">

      {/* Urgent Humanitarian Relief Video & Official Red Crescent Channels */}
      <section className="rounded-[28px] bg-white border border-[#D000A8]/25 shadow-sm text-[#111111] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 bg-[#FAF9F6] relative flex items-center justify-center">
          {videoFailed || !CHARITY_GAZA_RELIEF_VIDEO ? (
            <img
              src={charityReliefConvoyImg}
              alt={isRtl ? 'حملة الإغاثة العاجلة — ساعة لغزة' : 'Urgent Relief — An Hour for Gaza'}
              referrerPolicy="no-referrer"
              className="w-full h-full max-h-[420px] object-cover"
            />
          ) : (
            <video
              controls
              playsInline
              preload="metadata"
              poster={charityReliefConvoyImg}
              onError={() => setVideoFailed(true)}
              className="w-full h-full max-h-[420px] object-contain bg-[#FAF9F6]"
            >
              <source
                src={CHARITY_GAZA_RELIEF_VIDEO}
                type="video/mp4"
                onError={() => setVideoFailed(true)}
              />
              {isRtl
                ? 'متصفحك لا يدعم تشغيل الفيديو مباشرة.'
                : 'Your browser does not support video playback.'}
            </video>
          )}
        </div>

        <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-black text-[#68005F]">
              <div className="basit-icon-frame-3d w-7 h-7 flex items-center justify-center shrink-0">
                <Video className="w-3.5 h-3.5 text-[#68005F]" />
              </div>
              <span>{isRtl ? 'حملة الإغاثة العاجلة — ساعة لغزة' : 'Urgent Relief — An Hour for Gaza'}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-[#68005F] leading-snug">
              {isRtl
                ? 'أعمال الخير والاستغاثة في ظل أصعب الظروف — نكمل المشوار معاً'
                : 'Standing Together in the Toughest Moments'}
            </h2>
            <p className="text-xs text-[#111111] leading-relaxed">
              {isRtl
                ? 'مشاركة ميدانية متواصلة لتجهيز الإمدادات الغذائية لإخواننا في غزة بالتعاون مع جمعية الهلال الأحمر المصري.'
                : 'Ongoing relief packing with the Egyptian Red Crescent across Greater Cairo & 10th of Ramadan.'}
            </p>
          </div>

          <div className="space-y-2.5 p-4 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/20 text-xs text-[#111111]">
            <div className="font-black text-[#68005F]">
              {isRtl ? 'قنوات المساهمة الرسمية بالحملة:' : 'Official Campaign Channels:'}
            </div>
            <div className="flex items-center gap-2 font-bold text-[#111111]">
              <Phone className="w-3.5 h-3.5 text-[#68005F] shrink-0" />
              <span>{isRtl ? 'فودافون كاش المعتمد:' : 'Vodafone Cash:'}</span>
              <span className="font-mono font-black text-[#68005F]" dir="ltr">{VODAFONE_CASH_NUMBER}</span>
            </div>
            <div className="flex items-start gap-2 font-bold text-[#111111]">
              <Building2 className="w-3.5 h-3.5 text-[#68005F] shrink-0 mt-0.5" />
              <span>
                {isRtl
                  ? 'مصرف أبوظبي الإسلامي — جمعية الهلال الأحمر المصري · حساب: '
                  : 'ADIB Egypt — Egyptian Red Crescent Account: '}
                <span className="font-mono font-black text-[#68005F]" dir="ltr">
                  200000584581
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Real Field Distribution Visuals */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-[24px] overflow-hidden bg-white border border-[#D000A8]/22 shadow-sm text-[#111111] flex flex-col">
          <div className="aspect-[16/10] overflow-hidden bg-[#FAF9F6]">
            <img
              src={CHARITY_CARAVAN_CARTONS_IMG}
              alt={isRtl ? 'قافلة الخير وتوزيع إمدادات وشنط رمضان' : 'Charity Caravan & Relief Packs'}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4 space-y-1">
            <span className="text-[11px] font-black text-[#68005F] block">
              {isRtl ? 'قوافل الخير الميدانية' : 'Field Charity Caravans'}
            </span>
            <h3 className="text-sm font-black text-[#68005F]">
              {isRtl ? 'تجهيز وتوزيع قوافل الخير وشنط رمضان' : 'Packing & Distributing Field Relief Packs'}
            </h3>
            <p className="text-xs text-[#111111]">
              {isRtl
                ? 'إمدادات غذائية متكاملة وتوزيع مباشر للأسر الأكثر احتياجاً.'
                : 'Essential food packs delivered directly to families in need.'}
            </p>
          </div>
        </div>

        <div className="rounded-[24px] overflow-hidden bg-white border border-[#D000A8]/22 shadow-sm text-[#111111] flex flex-col">
          <div className="aspect-[16/10] overflow-hidden bg-[#FAF9F6]">
            <img
              src={COMMUNITY_SEASONAL_EID_IMG}
              alt={isRtl ? 'توزيع شنط رمضان وكحك العيد ولحوم مزارع الفرافرة والوادي' : 'Community Ramadan, Eid Kahk & Farafra Farm Meat Distribution'}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4 space-y-1">
            <span className="text-[11px] font-black text-[#68005F] block">
              {isRtl ? 'من خير مزارع الفرافرة والوادي' : 'Farafra & New Valley Produce'}
            </span>
            <h3 className="text-sm font-black text-[#68005F]">
              {isRtl ? 'شنط المواسم، كحك العيد، ولحوم الإطعام والأضاحي' : 'Seasonal Packs, Eid Kahk & Meat Distribution'}
            </h3>
            <p className="text-xs text-[#111111]">
              {isRtl
                ? 'موائد وتوزيعات متكاملة للعيد والرمضانية ولحوم طازجة من مزارع الفرافرة والوادي.'
                : 'Community celebrations and fresh meat packs from Farafra & New Valley farms.'}
            </p>
          </div>
        </div>
      </section>

      {/* Initiatives List or Honest Empty State */}
      {initiatives.length === 0 ? (
        <div className="p-8 rounded-[28px] bg-white border border-[#D000A8]/22 shadow-sm text-[#111111] text-center space-y-2.5">
          <div className="basit-icon-frame-3d w-12 h-12 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6 text-[#68005F]" />
          </div>
          <h3 className="text-base font-black text-[#68005F]">
            {isRtl
              ? 'لا توجد مبادرات خيرية معتمدة للعرض العام حالياً'
              : 'No approved charity initiatives published yet'}
          </h3>
          <p className="text-xs text-[#111111] max-w-xl mx-auto">
            {isRtl
              ? 'التزاماً بالشفافية والمصداقية، لا يتم عرض حملات خيرية أو أرقام تبرعات افتراضية. ستظهر المبادرات هنا فور اعتمادها من الإدارة المركزية مع الجهة المنفذة وروابط الإثبات.'
              : 'No mock campaigns or estimated numbers are displayed. Initiatives appear here once approved in Central Admin.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {initiatives.map((init) => (
            <div
              key={init.initiativeId}
              className="p-5 sm:p-6 rounded-[28px] bg-white border border-[#D000A8]/22 shadow-sm text-[#111111] space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#FAF9F6] border border-[#D000A8]/25 text-[#68005F] text-[11px] font-black">
                    {init.contributionType}
                  </span>
                  <span className="text-[11px] font-bold text-[#4A4A4A]">
                    {isRtl ? `الجهة المنفذة: ${init.executingEntity}` : `Executing Entity: ${init.executingEntity}`}
                  </span>
                </div>

                <h3 className="text-lg font-black text-[#68005F]">
                  {isRtl ? init.titleAr : init.titleEn}
                </h3>

                <p className="text-xs text-[#111111] leading-relaxed">
                  {init.mechanismAr}
                </p>

                {/* Honest DB stats only */}
                <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/20 text-center text-xs">
                  <div>
                    <div className="text-[10px] text-[#4A4A4A]">
                      {isRtl ? 'المستهدف' : 'Goal'}
                    </div>
                    <div className="font-black text-[#111111] tabular-nums">
                      {init.targetGoalCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#4A4A4A]">
                      {isRtl ? 'المساهمات الموثقة' : 'Verified'}
                    </div>
                    <div className="font-black text-[#68005F] tabular-nums">
                      {init.recordedContributionsCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#4A4A4A]">
                      {isRtl ? 'تسليمات منجزة' : 'Delivered'}
                    </div>
                    <div className="font-black text-emerald-700 tabular-nums">
                      {init.verifiedDeliveriesCount}
                    </div>
                  </div>
                </div>

                {init.proofMediaUrl && (
                  <a
                    href={init.proofMediaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-black text-[#68005F] hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{isRtl ? 'استعراض توثيق التنفيذ المعتمد' : 'View Execution Proof'}</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    onRequireSignIn();
                    return;
                  }
                  setSelectedInitiative(init);
                }}
                className="w-full py-2.5 rounded-full basit-glass-btn-primary text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <HeartHandshake className="w-4 h-4 text-white" />
                <span>{isRtl ? 'سجّل مساهمتك في هذه المبادرة' : 'Record Contribution'}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* My Contributions */}
      <section className="p-5 rounded-[28px] bg-white border border-[#D000A8]/22 shadow-sm text-[#111111] space-y-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-black text-[#68005F]">
            {isRtl ? 'سجل مساهماتي الخيرية وحالة التوثيق' : 'My Recorded Good Deeds Contributions'}
          </h3>
          {!user && (
            <button
              type="button"
              onClick={onRequireSignIn}
              className="px-4 py-2 rounded-full basit-glass-btn-primary text-white font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-white" />
              <span>{isRtl ? 'دخول لمتابعة المساهمات' : 'Sign in'}</span>
            </button>
          )}
        </div>

        {user && myContributions.length === 0 ? (
          <p className="text-[#4A4A4A]">
            {isRtl ? 'لا توجد مساهمات مسجلة بحسابك حتى الآن.' : 'No recorded contributions yet.'}
          </p>
        ) : (
          <div className="space-y-2">
            {myContributions.map((c) => (
              <div
                key={c.contributionId}
                className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#D000A8]/20 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="font-black text-[#111111]">{c.initiativeTitle}</div>
                  <div className="text-[11px] text-[#4A4A4A]">
                    {c.contributionId} · {c.pledgeAmountEGP} {isRtl ? 'ج.م' : 'EGP'} · {c.contributionNote}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {c.proofUrl && (
                    <a
                      href={c.proofUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-black text-[#68005F] hover:underline"
                    >
                      {isRtl ? 'ملف الإثبات' : 'Proof'}
                    </a>
                  )}
                  <span
                    className={`px-3 py-1 rounded-full font-black flex items-center gap-1 ${
                      c.status === 'executed_verified'
                        ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                        : 'bg-white border border-[#D000A8]/25 text-[#68005F]'
                    }`}
                  >
                    {c.status === 'executed_verified' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {c.status === 'executed_verified'
                        ? isRtl ? 'تم التنفيذ والتوثيق' : 'Executed & Verified'
                        : isRtl ? 'مسجلة — بانتظار التوثيق' : 'Recorded'}
                    </span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Contribution Modal */}
      {selectedInitiative && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedInitiative(null)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[28px] bg-white border-2 border-[#D000A8]/35 text-[#111111] p-6 space-y-4 text-xs shadow-2xl"
          >
            <h3 className="text-base font-black text-[#68005F]">
              {isRtl ? `مساهمة في: ${selectedInitiative.titleAr}` : selectedInitiative.titleEn}
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block font-bold text-[#111111] mb-1">{isRtl ? 'اسم المساهم / الجهة *' : 'Contributor Name *'}</label>
                <input
                  type="text"
                  required
                  value={contributorName}
                  onChange={(e) => setContributorName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white text-[#111111] placeholder:text-[#4A4A4A] border border-[#D000A8]/25 focus:border-[#68005F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-[#111111] mb-1">{isRtl ? 'رقم الهاتف *' : 'Phone *'}</label>
                <input
                  type="tel"
                  required
                  minLength={6}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white text-[#111111] placeholder:text-[#4A4A4A] border border-[#D000A8]/25 focus:border-[#68005F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-[#111111] mb-1">{isRtl ? 'قيمة المساهمة (ج.م)' : 'Amount (EGP)'}</label>
                <input
                  type="number"
                  min={0}
                  value={pledgeAmountEGP}
                  onChange={(e) => setPledgeAmountEGP(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white text-[#111111] placeholder:text-[#4A4A4A] border border-[#D000A8]/25 focus:border-[#68005F] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-[#111111] mb-1">{isRtl ? 'ملاحظات أو وصف المساهمة' : 'Contribution Note'}</label>
                <textarea
                  rows={3}
                  value={contributionNote}
                  onChange={(e) => setContributionNote(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-white text-[#111111] placeholder:text-[#4A4A4A] border border-[#D000A8]/25 focus:border-[#68005F] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedInitiative(null)}
                className="px-4 py-2 rounded-xl bg-[#FAF9F6] border border-[#D000A8]/25 text-[#111111] font-bold cursor-pointer"
              >
                {isRtl ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl basit-glass-btn-primary text-white font-black cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? isRtl ? 'جاري التسجيل...' : 'Recording...'
                  : isRtl ? 'تسجيل المساهمة' : 'Submit Contribution'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
