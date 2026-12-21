import React from 'react';
import { Globe2, Check, Clock } from 'lucide-react';
import { OfficialCountryFlag } from './OfficialCountryFlags';
import { CountryCode } from '../data/phase1Data';

export interface CountryBranchInfo {
  code: CountryCode;
  nameAr: string;
  nameEn: string;
  hubLabelAr: string;
  hubLabelEn: string;
  statusAr: string;
  statusEn: string;
  isActive: boolean;
  coverageTextAr: string;
  coverageTextEn: string;
  currency: string;
}

export const COUNTRY_BRANCHES: CountryBranchInfo[] = [
  {
    code: 'EG',
    nameAr: 'جمهورية مصر العربية',
    nameEn: 'Egypt',
    hubLabelAr: 'القاهرة الكبرى · مدينة نصر · مدينة بدر',
    hubLabelEn: 'Greater Cairo · Nasr City · Badr City',
    statusAr: 'نشط — المركز التشغيلي الرئيسي',
    statusEn: 'Active — Primary Operational Hub',
    isActive: true,
    coverageTextAr: 'الإعاشة والتغذية للمصانع والشركات · المزايا والترفيه · اعمل الخير · كفارات اليمين',
    coverageTextEn: 'Factory & Corporate Catering · Entertainment Benefits · Charity · Kaffarah',
    currency: 'EGP',
  },
  {
    code: 'QA',
    nameAr: 'دولة قطر',
    nameEn: 'Qatar',
    hubLabelAr: 'الدوحة · في انتظار الافتتاح',
    hubLabelEn: 'Doha · Awaiting Opening',
    statusAr: 'في انتظار الافتتاح',
    statusEn: 'Awaiting Opening',
    isActive: false,
    coverageTextAr: 'نطاق قطر في انتظار الافتتاح الرسمي واعتماد الإدارة.',
    coverageTextEn: 'Awaiting official opening & local launch activation.',
    currency: 'QAR',
  },
  {
    code: 'OM',
    nameAr: 'سلطنة عُمان',
    nameEn: 'Oman',
    hubLabelAr: 'مسقط · في انتظار الافتتاح',
    hubLabelEn: 'Muscat · Awaiting Opening',
    statusAr: 'في انتظار الافتتاح',
    statusEn: 'Awaiting Opening',
    isActive: false,
    coverageTextAr: 'نطاق سلطنة عُمان في انتظار الافتتاح الرسمي واعتماد الإدارة.',
    coverageTextEn: 'Awaiting official opening & local launch activation.',
    currency: 'OMR',
  },
  {
    code: 'GB',
    nameAr: 'المملكة المتحدة',
    nameEn: 'United Kingdom',
    hubLabelAr: 'لندن · في انتظار الافتتاح',
    hubLabelEn: 'London · Awaiting Opening',
    statusAr: 'في انتظار الافتتاح',
    statusEn: 'Awaiting Opening',
    isActive: false,
    coverageTextAr: 'نطاق المملكة المتحدة في انتظار الافتتاح الرسمي واعتماد الإدارة.',
    coverageTextEn: 'Awaiting official opening & local launch activation.',
    currency: 'GBP',
  },
];

interface ThreeDCountryFlagsProps {
  selectedCountry: CountryCode;
  onSelectCountry: (code: CountryCode) => void;
  isRtl?: boolean;
  className?: string;
}

export const ThreeDCountryFlags: React.FC<ThreeDCountryFlagsProps> = ({
  selectedCountry,
  onSelectCountry,
  isRtl = true,
  className = '',
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D000A8]/20 pb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="basit-icon-frame-3d w-9 h-9 rounded-xl bg-white flex items-center justify-center shrink-0">
            <Globe2 className="w-4 h-4 text-[#68005F]" />
          </div>
          <div>
            <h4 className="text-sm font-black text-[#68005F] flex items-center gap-2">
              <span>{isRtl ? 'النطاق الجغرافي المعتمد — BASIT | باسط' : 'Approved Geographic Scope — BASIT'}</span>
            </h4>
            <p className="text-[11px] font-medium text-[#111111]">
              {isRtl
                ? 'مصر (السوق التشغيلي النشط) · قطر وسلطنة عُمان والمملكة المتحدة (في انتظار الافتتاح)'
                : 'Egypt (Active Market) · Qatar, Oman & UK (Awaiting Opening)'}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] text-[11px] font-black shadow-2xs">
          <span>{isRtl ? 'مصر نشطة · QA / OM / GB في انتظار الافتتاح' : 'EG Active · QA / OM / GB Awaiting'}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {COUNTRY_BRANCHES.map((country) => {
          const isSelected = selectedCountry === country.code;

          return (
            <button
              key={country.code}
              type="button"
              onClick={() => onSelectCountry(country.code)}
              className={`group text-start p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-start gap-3 ${
                isSelected
                  ? 'bg-white border-[#68005F] shadow-lg shadow-[#68005F]/10 ring-1 ring-[#D000A8]/25'
                  : 'bg-white border-[#D000A8]/20 hover:border-[#68005F]/60 hover:shadow-md'
              }`}
            >
              <div className="shrink-0">
                <OfficialCountryFlag country={country.code} className="w-12 h-8" />
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-1.5">
                  <h5 className="text-xs sm:text-sm font-black text-[#68005F] truncate">
                    {isRtl ? country.nameAr : country.nameEn}
                  </h5>
                  {isSelected ? (
                    <span className="w-5 h-5 rounded-full bg-[#68005F] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  ) : !country.isActive ? (
                    <Clock className="w-4 h-4 text-[#4A4A4A] shrink-0" />
                  ) : null}
                </div>

                <p className="text-[11px] font-bold text-[#9B0087] truncate">
                  {isRtl ? country.statusAr : country.statusEn}
                </p>

                <p className="text-[11px] font-medium text-[#111111] line-clamp-2 leading-relaxed">
                  {isRtl ? country.coverageTextAr : country.coverageTextEn}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
