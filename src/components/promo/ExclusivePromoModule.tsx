import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import type { LanguageCode } from '../../data/phase1Data';
import type { OtpCustomerSession } from '../Phase1LoginView';
import type { BasetCardRecord } from '../../services/basetBenefitsService';
import {
  EXCLUSIVE_PROMO_DISMISSED_SESSION_KEY,
  evaluatePromoEligibility,
} from '../../data/exclusivePromoData';
import { ExclusivePromoWelcomeModal } from './ExclusivePromoWelcomeModal';
import { ExclusivePromoDetailsView } from './ExclusivePromoDetailsView';

interface ExclusivePromoModuleProps {
  lang: LanguageCode;
  isActiveShell: boolean;
  isAuthGateActive: boolean;
  firebaseUser: User | null;
  otpSession: OtpCustomerSession | null;
  isOwnerAdmin: boolean;
  cardActivated: boolean;
  cardRecord: BasetCardRecord | null;
  onOpenAuthGate: () => void;
  onShowToast: (msg: string) => void;
}

function readPromoDismissedInSession(): boolean {
  try {
    window.sessionStorage.removeItem('basit_exclusive_logistics_promo_dismissed_v1');
    return window.sessionStorage.getItem(EXCLUSIVE_PROMO_DISMISSED_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markPromoDismissedInSession(): void {
  try {
    window.sessionStorage.setItem(EXCLUSIVE_PROMO_DISMISSED_SESSION_KEY, '1');
  } catch {
    // ignore storage limits
  }
}

export const ExclusivePromoModule: React.FC<ExclusivePromoModuleProps> = ({
  lang,
  isActiveShell,
  isAuthGateActive,
  firebaseUser,
  otpSession,
  isOwnerAdmin,
  cardActivated,
  cardRecord,
  onOpenAuthGate,
  onShowToast,
}) => {
  const [modalOpen, setModalOpen] = useState<boolean>(
    () => !readPromoDismissedInSession()
  );
  const [detailsOpen, setDetailsOpen] = useState<boolean>(false);
  const [resumeAfterAuth, setResumeAfterAuth] = useState<boolean>(false);
  const [verifiedInlineCode, setVerifiedInlineCode] = useState<{
    code: string;
    label: string;
  } | null>(null);

  const isAuthenticated = Boolean(firebaseUser || otpSession);

  // If the user navigated from the promo details gate to Auth Gate and signed in,
  // automatically reopen the promo details page upon returning to the shell.
  useEffect(() => {
    if (!isAuthGateActive && resumeAfterAuth) {
      setResumeAfterAuth(false);
      setDetailsOpen(true);
    }
  }, [isAuthGateActive, resumeAfterAuth]);

  const eligibility = useMemo(
    () =>
      evaluatePromoEligibility({
        isAuthenticated,
        isOwnerAdmin,
        otpSession,
        firebaseDisplayName: firebaseUser?.displayName,
        cardActivated,
        cardRecord,
        verifiedInlineCode,
      }),
    [
      isAuthenticated,
      isOwnerAdmin,
      otpSession,
      firebaseUser?.displayName,
      cardActivated,
      cardRecord,
      verifiedInlineCode,
    ]
  );

  const handleCloseModal = () => {
    markPromoDismissedInSession();
    setModalOpen(false);
  };

  const handleBookNowFromModal = () => {
    markPromoDismissedInSession();
    setModalOpen(false);
    setDetailsOpen(true);
  };

  if (!isActiveShell) return null;

  return (
    <>
      <ExclusivePromoWelcomeModal
        isOpen={modalOpen && !detailsOpen && !isAuthGateActive}
        lang={lang}
        eligibility={eligibility}
        onClose={handleCloseModal}
        onBookNow={handleBookNowFromModal}
      />

      {detailsOpen && !isAuthGateActive && (
        <ExclusivePromoDetailsView
          lang={lang}
          eligibility={eligibility}
          defaultEmail={otpSession?.email || firebaseUser?.email || ''}
          onVerifiedInlineCode={(verified) => setVerifiedInlineCode(verified)}
          onOpenAuthGate={() => {
            setResumeAfterAuth(true);
            setDetailsOpen(false);
            onOpenAuthGate();
          }}
          onBack={() => setDetailsOpen(false)}
          onShowToast={onShowToast}
        />
      )}
    </>
  );
};
