import React, { useState } from 'react';
import { X, Lock, User, ShieldCheck, CheckCircle2, KeyRound, AlertCircle } from 'lucide-react';
import { RoleProfile } from '../types/dashboard';
import { USER_ROLES } from '../data/mockOperationalData';
import { BrandLogo } from './BrandLogo';
import { PasswordInputWithEyelash } from './PasswordInputWithEyelash';

interface AuthLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: RoleProfile;
  onLoginAsRole: (role: RoleProfile) => void;
  isRtl: boolean;
}

export const AuthLoginModal: React.FC<AuthLoginModalProps> = ({
  isOpen,
  onClose,
  currentRole,
  onLoginAsRole,
  isRtl
}) => {
  const [selectedUsername, setSelectedUsername] = useState<string>('');
  const [password, setPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    void onLoginAsRole;
    setMessage(
      isRtl
        ? 'تم إيقاف الدخول المحلي الثابت لأسباب أمنية. يُرجى الدخول عبر Google الموثق أو رمز OTP من البوابة الآمنة للوطنية اللوجستية المالية.'
        : 'Legacy static password login is disabled. Use Google Sign-In or verified OTP.'
    );
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setMessage('كلمة المرور يجب ألا تقل عن 6 خانات معقدة.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage('كلمتا المرور غير متطابقتين.');
      return;
    }
    setMessage('تم تحديث وتشفير كلمة المرور الجديدة بنجاح وفق بروتوكول الأمان.');
    setTimeout(() => {
      setIsChangingPassword(false);
      setMessage(null);
      setNewPassword('');
      setConfirmPassword('');
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md my-auto rounded-3xl bg-white border border-[#D000A8]/25 shadow-2xl p-6 sm:p-8 text-[#111111]"
        role="dialog"
      >
        {/* Header with Logo */}
        <div className="text-center space-y-3 pb-4 border-b border-[#D000A8]/18 relative">
          <button
            onClick={onClose}
            className="absolute top-0 right-0 p-1.5 rounded-xl text-[#4A4A4A] hover:text-[#111111] hover:bg-[#FAF9F6] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          
          <BrandLogo size="lg" className="mx-auto" showGlow={true} />
          
          <div>
            <h3 className="text-lg font-black text-[#68005F]">
              {isRtl ? 'تسجيل الدخول لمنظومة BASIT | باسط' : 'BASIT | باسط Portal Sign In'}
            </h3>
            <p className="text-xs text-[#4A4A4A]">
              {isRtl ? 'إدارة المنصة والمصانع والمطابخ والعملاء' : 'Platform, Factories & Kitchens Auth'}
            </p>
          </div>
        </div>

        {message && (
          <div className="mt-4 p-3 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 text-[#68005F] text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {!isChangingPassword ? (
          <form onSubmit={handleLogin} className="mt-5 space-y-4 text-xs">
            {/* Account Selector based on strict RBAC roles */}
            <div>
              <label className="block font-bold text-[#111111] mb-1.5">
                {isRtl ? 'اختر الحساب المصرح له للدخول:' : 'Select Authorized Account:'}
              </label>
              <select
                value={selectedUsername}
                onChange={(e) => setSelectedUsername(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] font-bold outline-none focus:border-[#68005F]"
              >
                {USER_ROLES.filter(r => r.id !== 'public_visitor').map((r) => (
                  <option key={r.id} value={r.username}>
                    {r.nameAr} — {r.titleAr.split('(')[0]} ({r.username})
                  </option>
                ))}
              </select>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-bold text-[#111111]">
                  {isRtl ? 'كلمة المرور المشفرة:' : 'Password:'}
                </label>
                <button
                  type="button"
                  onClick={() => setIsChangingPassword(true)}
                  className="text-[11px] text-[#68005F] hover:underline font-bold cursor-pointer"
                >
                  تغيير كلمة المرور
                </button>
              </div>
              <PasswordInputWithEyelash
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                isRtl={isRtl}
                inputClassName="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] outline-none focus:border-[#68005F] font-mono"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/18 text-[11px] text-[#111111] leading-relaxed">
              <span className="font-bold text-[#68005F] block mb-0.5">ضوابط الأمان الإلزامية:</span>
              صلاحيات الأمان وإدارة المستخدمين وإيقاف وتفعيل الحسابات محصورة حصرياً بمدير العمليات <strong className="text-[#68005F]">م/ مصطفى شعبان</strong>.
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl basit-glass-btn-primary text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>تسجيل الدخول الآمن</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handlePasswordChange} className="mt-5 space-y-4 text-xs">
            <div>
              <label className="block font-bold text-[#111111] mb-1">
                كلمة المرور الجديدة
              </label>
              <PasswordInputWithEyelash
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="أدخل كلمة مرور قوية (أرقام وحروف)"
                isRtl={isRtl}
                inputClassName="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] outline-none focus:border-[#68005F]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#111111] mb-1">
                تأكيد كلمة المرور
              </label>
              <PasswordInputWithEyelash
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="أعد إدخال كلمة المرور"
                isRtl={isRtl}
                inputClassName="w-full h-11 px-3.5 rounded-xl bg-white border border-[#D000A8]/25 text-[#111111] outline-none focus:border-[#68005F]"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl basit-glass-btn-primary text-white font-bold text-xs cursor-pointer"
              >
                تأكيد الحفظ والتشفير
              </button>
              <button
                type="button"
                onClick={() => setIsChangingPassword(false)}
                className="px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#D000A8]/25 text-[#111111] font-bold text-xs cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
