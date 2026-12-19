import React, { useState } from 'react';
import { Lock } from 'lucide-react';

interface EyelashToggleIconProps {
  isVisible: boolean;
  className?: string;
}

/**
 * Custom Eyelash ("رموش") visibility icon:
 * - When masked (hidden): curved closed upper lid with 5 prominent fanned eyelashes.
 * - When revealed (visible): clear eye outline with pupil + 5 distinct upper eyelashes.
 */
export const EyelashToggleIcon: React.FC<EyelashToggleIconProps> = ({
  isVisible,
  className = 'w-5 h-5',
}) => {
  if (!isVisible) {
    // Closed eyelid with prominent eyelashes (رموش)
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
      >
        {/* Closed gentle lash curve */}
        <path d="M3.5 10.5C6.2 14.5 9.2 16 12 16s5.8-1.5 8.5-5.5" />
        {/* 5 fanned eyelashes */}
        <path d="M5.2 12.6L3.3 15.8" />
        <path d="M8.3 14.7L7.1 18.4" />
        <path d="M12 16v4" />
        <path d="M15.7 14.7L16.9 18.4" />
        <path d="M18.8 12.6L20.7 15.8" />
      </svg>
    );
  }

  // Open eye with upper eyelashes (إظهار)
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Upper eyelashes fanning upward */}
      <path d="M5.2 10.6L3.4 7.5" />
      <path d="M8.5 8.9L7.4 5.4" />
      <path d="M12 8.2V4.3" />
      <path d="M15.5 8.9L16.6 5.4" />
      <path d="M18.8 10.6L20.6 7.5" />
      {/* Eye contour */}
      <path d="M2.8 14c2.4-4 5.6-5.8 9.2-5.8s6.8 1.8 9.2 5.8c-2.4 4-5.6 5.8-9.2 5.8s-6.8-1.8-9.2-5.8Z" />
      {/* Iris / Pupil */}
      <circle cx="12" cy="14" r="2.6" />
    </svg>
  );
};

interface PasswordInputWithEyelashProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  ariaLabel?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  dir?: 'ltr' | 'rtl' | 'auto';
  id?: string;
  name?: string;
  showLockIcon?: boolean;
  isRtl?: boolean;
  wrapperClassName?: string;
  inputClassName?: string;
  buttonClassName?: string;
}

/**
 * Separated password input + external Eyelash ("رموش") visibility toggle button.
 * The toggle sits in its own dedicated flex slot beside the input box so typed
 * password text can never collide with or be obscured by the toggle button.
 */
export const PasswordInputWithEyelash: React.FC<PasswordInputWithEyelashProps> = ({
  value,
  onChange,
  placeholder,
  ariaLabel,
  autoComplete = 'current-password',
  required = false,
  minLength,
  maxLength,
  dir = 'ltr',
  id,
  name,
  showLockIcon = false,
  isRtl = true,
  wrapperClassName = '',
  inputClassName = '',
  buttonClassName = '',
}) => {
  const [revealed, setRevealed] = useState(false);

  const toggleTitle = revealed
    ? isRtl
      ? 'إخفاء كلمة المرور'
      : 'Hide password'
    : isRtl
      ? 'إظهار كلمة المرور'
      : 'Show password';

  const baseInputClasses =
    inputClassName ||
    `w-full h-11 ${showLockIcon ? 'ps-10 pe-3.5' : 'px-3.5'} rounded-xl bg-white border border-[#D000A8]/25 focus:border-[#68005F] text-sm font-medium text-[#111111] placeholder:text-neutral-400 focus:outline-none transition-colors`;

  return (
    <div className={`flex items-center gap-2 w-full ${wrapperClassName}`}>
      <div className="relative flex-1 min-w-0">
        {showLockIcon && (
          <Lock
            aria-hidden="true"
            className="w-4 h-4 text-[#68005F] pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2"
          />
        )}
        <input
          id={id}
          name={name}
          type={revealed ? 'text' : 'password'}
          dir={dir}
          autoComplete={autoComplete}
          required={required}
          minLength={minLength}
          maxLength={maxLength}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          aria-label={ariaLabel || placeholder}
          className={baseInputClasses}
        />
      </div>

      <button
        type="button"
        onClick={() => setRevealed((prev) => !prev)}
        title={toggleTitle}
        aria-label={toggleTitle}
        aria-pressed={revealed}
        className={
          buttonClassName ||
          `w-11 h-11 shrink-0 rounded-xl border transition-all flex items-center justify-center cursor-pointer active:scale-95 ${
            revealed
              ? 'bg-[#68005F] border-[#68005F] text-white shadow-sm'
              : 'bg-white border-[#D000A8]/30 text-[#68005F] hover:border-[#68005F] hover:bg-[#FAF9FB]'
          }`
        }
      >
        <EyelashToggleIcon isVisible={revealed} className="w-5 h-5" />
      </button>
    </div>
  );
};
