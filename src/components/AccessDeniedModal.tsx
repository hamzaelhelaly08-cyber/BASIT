import React from 'react';
import { ShieldAlert, Lock, X, CheckCircle, ArrowRight } from 'lucide-react';
import { AdminModule, RoleProfile } from '../types/dashboard';
import { USER_ROLES } from '../data/mockOperationalData';

interface AccessDeniedModalProps {
  module: AdminModule | null;
  currentRole: RoleProfile;
  isRtl: boolean;
  onClose: () => void;
  onRequestAccess: (module: AdminModule) => void;
}

export const AccessDeniedModal: React.FC<AccessDeniedModalProps> = ({
  module,
  currentRole,
  isRtl,
  onClose,
  onRequestAccess
}) => {
  if (!module) return null;

  const allowedRoleObjects = USER_ROLES.filter((r) =>
    module.allowedRoles.includes(r.id)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-lg rounded-2xl bg-white border border-[#D000A8]/25 shadow-2xl p-6 text-[#111111] relative animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#4A4A4A] hover:text-[#111111] hover:bg-[#FAF9F6] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Warning Lock Header */}
        <div className="flex items-center gap-3.5 mb-4">
          <div className="basit-icon-frame-3d w-12 h-12 rounded-xl flex items-center justify-center text-[#68005F] shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold tracking-wider text-[#9B0087] uppercase">
              {isRtl ? 'ضوابط السرية وصلاحيات الإدارة' : 'RBAC Access Restriction'}
            </span>
            <h3 className="text-lg font-bold text-[#68005F]">
              {isRtl ? `صلاحية مقيدة: ${module.titleAr}` : `Access Restricted: ${module.titleEn}`}
            </h3>
          </div>
        </div>

        {/* Explanation text */}
        <div className="bg-[#FFFFFF] rounded-xl p-4 border border-[#D000A8]/18 text-xs text-[#111111] space-y-2 mb-4 leading-relaxed">
          <p>
            {isRtl
              ? `عفواً، لا يمتلك حسابك الحالي (${currentRole.titleAr}) تصريح الوصول إلى هذا القسم الإداري الحساس. وفقاً لسياسة سرية الإدارة بالشركة الوطنية اللوجستية، لا تظهر الحسابات، المخزون، تكاليف الوجبات، أو البيانات التشغيلية المركزية إلا للأقسام المفوضة.`
              : `Access restricted. Your active role (${currentRole.titleEn}) lacks authorization for this module under National Logistics enterprise governance rules.`}
          </p>
        </div>

        {/* Allowed Roles Matrix */}
        <div className="mb-5 space-y-2">
          <div className="text-xs font-semibold text-[#4A4A4A]">
            {isRtl ? 'الأدوار المصرح لها بدخول هذا الموديول:' : 'Authorized roles for this module:'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allowedRoleObjects.map((role) => (
              <span
                key={role.id}
                className="text-xs px-2.5 py-1 rounded-lg bg-[#FFFFFF] text-[#111111] border border-[#D000A8]/20 flex items-center gap-1.5 font-bold"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#68005F]" />
                <span>{isRtl ? role.titleAr : role.titleEn}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-2 pt-2 border-t border-[#D000A8]/15">
          <button
            onClick={() => {
              onRequestAccess(module);
              onClose();
            }}
            className="w-full sm:w-auto flex-1 px-4 py-2.5 rounded-xl basit-glass-btn-primary text-white font-semibold text-xs transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{isRtl ? 'طلب تصريح استثنائي (تسجيل في Audit Log)' : 'Request Temporary Clearance'}</span>
          </button>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 hover:border-[#68005F] text-[#111111] font-semibold text-xs transition-colors cursor-pointer"
          >
            {isRtl ? 'إلغاء وفهمت ذلك' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};
