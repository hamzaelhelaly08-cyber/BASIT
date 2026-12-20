# الدليل والملف الشامل لتشغيل ونقل بيئة تطبيق باسط (BASIT) بالكامل دون نقص

> **ملحوظة أمنية إلزامية:** لا يحتوي هذا الملف على أي مفاتيح سرية أو كلمات مرور أو ملفات بيئة خاصة (`.env`). يجب نقل الشيفرة عبر مستودع Git خاص أو أرشيف مشفّر مع استبعاد الملفات الحساسة، ثم إدخال القيم السرية يدوياً داخل متغيرات البيئة في الخادم الجديد.

---

## 1. المتطلبات الأساسية للبيئة (System Prerequisites)

| المكوّن | الإصدار المطلوب | ملاحظات |
| :--- | :--- | :--- |
| **Node.js** | `>= 22.0.0` (الإصدار المثبّت في `.node-version`: `22.23.5`) | إلزامي لدعم `esbuild` وحزم Capacitor/Firebase/Vite الحديثة |
| **npm** | `>= 10.x` (المرفق مع Node 22) | استخدم `npm ci` أو `npm install --include=dev` |
| **Git** | أحدث إصدار مستقر | لنقل المستودع وتحديثاته |
| **Firebase Project / Firestore** | مشروع Firebase مفعّل فيه **Authentication** و **Cloud Firestore** | قاعدة البيانات الحالية: `ai-studio-fe2daff7-60da-40ed-a593-a5f97707f883` |
| **منفذ التشغيل (Port)** | `3000` (أو قيمة `PORT`) | الخادم يخدم الواجهة و `/api/*` معاً من نفس المنفذ |
| **Java JDK + Android Studio** *(اختياري للأندرويد)* | JDK 17/21 + Android SDK | فقط عند بناء تطبيق APK/AAB عبر Capacitor (`com.watania.basit`) |

---

## 2. جرد كامل للمشروع وما يجب نقله وما يجب استبعاده

### الملفات والمجلدات الواجب نقلها بالكامل (دون أي حذف)
- **ملفات الجذر الأساسية:**
  - `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.mjs`
  - `index.html`, `metadata.json`, `.node-version`, `.gitignore`, `.env.example`
  - `server.ts` (نقطة دخول خادم Express الكاملة)
  - `capacitor.config.ts` (`appId: com.watania.basit`, `webDir: dist`)
  - `render.yaml` و `vercel.json`
  - `firebase-applet-config.json`, `firebase-blueprint.json`, `firestore.rules`, `security_spec.md`
  - `favicon.ico`
- **المجلدات الكاملة:**
  - `src/` — إجمالي **292 ملفاً**:
    - `src/components/` (**117 ملفاً**) — جميع الشاشات، الواجهة الرئيسية، الكروت القابلة للسحب، منطقة العروض، كارت باسط، لوحة المالك، الاستوديو الذكي، وغيرها.
    - `src/services/` (**12 ملفاً**):
      - `activationCodeFirestoreService.ts`
      - `aiAssistantService.ts`
      - `basetBenefitsService.ts`
      - `basitZeroService.ts`
      - `clientRequestFirestoreService.ts`
      - `dailyRewardsService.ts`
      - `exclusivePromoService.ts`
      - `faydFirestoreService.ts`
      - `financeManagerService.ts`
      - `geminiStudioService.ts`
      - `ownerFinanceService.ts`
      - `smartNotificationsService.ts`
    - `src/data/` (**10 ملفات**):
      - `basetBenefitsData.ts`
      - `cateringBuffetData.ts`
      - `exclusivePromoData.ts`
      - `freshWorldData.ts`
      - `healthyProgramsData.ts`
      - `mockOperationalData.ts`
      - `phase1Data.ts`
      - `phase1Sectors.ts`
      - `realisticIcons.ts`
      - `visitorWorldData.ts`
    - `src/assets/images/` (**130 صورة أصلية ومولّدة**) — بما في ذلك صور الحملات الإعلانية الأربع الأحدث.
  - `server/` — الوحدات البرمجية المساعدة للخادم (**3 ملفات**):
    - `server/basitZeroStore.ts`
    - `server/dailyRewardsRoutes.ts`
    - `server/geminiStudioRoutes.ts`
  - `public/` — جميع الأصول العامة الثابتة:
    - `public/basit-official-logo.png`, `public/apple-touch-icon.png`, `public/favicon.ico`
    - `public/pwa-192x192.png`, `public/pwa-512x512.png`, `public/pwa-maskable-512x512.png`
    - `public/assets/aistudio/` (**153 ملفاً** — يشمل الأصول الرسمية المعتمدة أدناه)
    - `public/assets/alain/`, `public/assets/basit-nutrition-ui/`, `public/assets/basit-zero/`, `public/assets/branding/`, `public/assets/catering/`
  - `scripts/verify-phase3a.mjs`
  - `android/` و `app/` *(عند البناء للأندرويد)*
  - `.devcontainer/devcontainer.json`, `.github/workflows/webpack.yml`

### الملفات المستبعدة عند النقل (تُعاد توليدها أو تُضبط سرياً)
- `node_modules/`
- `dist/`, `dev-dist/`, `build/`, `server.js` (تُنتَج عبر `npm run build`)
- `.env*` (ما عدا `.env.example`)
- `.runtime-security-state.json`
- `.backups/`, `coverage/`, `*.log`, `.DS_Store`

### أمر إنشاء أرشيف نقل نظيف وكامل (من البيئة الحالية)
```bash
tar --exclude='node_modules' \
    --exclude='dist' \
    --exclude='dev-dist' \
    --exclude='build' \
    --exclude='server.js' \
    --exclude='.env' \
    --exclude='.env.local' \
    --exclude='.env.production' \
    --exclude='.runtime-security-state.json' \
    --exclude='.backups' \
    --exclude='.git' \
    -czvf basit-full-env.tar.gz .
```

---

## 3. الاعتمادات والسكربتات (`package.json`)

- **الأوامر (Scripts):**
  - `npm run dev` → `tsx server.ts` (تشغيل التطوير الكامل مع Vite middleware + Express على المنفذ 3000)
  - `npm run build` → `vite build && esbuild server.ts --bundle --platform=node --format=esm --outfile=server.js --external:dotenv --external:express --external:nodemailer --external:vite --external:@google/genai --external:ws`
  - `npm start` → `node server.js`
  - `npm run lint` → `tsc --noEmit`
  - `npm run preview` → `vite preview`
  - `npm run clean` → `rm -rf dist server.js`

- **الحزم الأساسية (Dependencies):**
  `@capacitor/android@^8.6.3`, `@capacitor/cli@^8.6.3`, `@capacitor/core@^8.6.3`, `@fontsource/cairo@^5.3.0`, `@fontsource/plus-jakarta-sans@^5.3.0`, `@google/genai@^3.6.1`, `@tailwindcss/vite@^4.3.3`, `@types/ws@^8.18.2`, `@vitejs/plugin-react@^6.1.1`, `dotenv@^17.2.3`, `esbuild@^0.28.0`, `express@^4.21.2`, `firebase@^13.2.0`, `html-to-image@^1.11.13`, `jspdf@^4.2.1`, `lightningcss@^1.33.0`, `lucide-react@^0.546.0`, `nodemailer@^10.6.0`, `qrcode@^1.5.4`, `react@^19.0.1`, `react-dom@^19.0.1`, `react-is@^19.3.1`, `recharts@^3.10.1`, `tailwindcss@^4.3.3`, `three@^0.187.0`, `vite@^8.3.0`, `vite-plugin-pwa@^2.0.0`, `ws@^8.23.2`.

- **اعتمادات التطوير (DevDependencies):**
  `@firebase/eslint-plugin-security-rules@^0.0.2`, `@types/express@^4.17.21`, `@types/node@^22.14.0`, `@types/nodemailer@^8.0.2`, `@types/qrcode@^1.5.6`, `@types/react@^19.3.0`, `@types/react-dom@^19.3.0`, `@types/three@^0.187.0`, `eslint@^10.14.0`, `tsx@^4.21.0`, `typescript@^6.0.3`.

---

## 4. ملف متغيرات البيئة الكامل (`.env` — دون أي أسرار)

انسخ `.env.example` إلى `.env` ثم املأ القيم الفعلية على الخادم الجديد:

```env
# --- إعدادات الخادم الأساسية ---
PORT="3000"
NODE_ENV="production"
# لتعطيل HMR في بيئات التطوير المحصورة فقط
DISABLE_HMR="false"

# --- Gemini API (خادم فقط لتشغيل الاستوديو الذكي والمساعد الصوتي) ---
GEMINI_API_KEY=""

# --- مفاتيح التوقيع والأمان (ولّد قيماً عشوائية قوية عبر: openssl rand -hex 32) ---
SESSION_SECRET=""
SANDBOX_HMAC_SECRET=""
OWNER_SETUP_SECRET=""

# --- بوابة الدفع FawryPay (خادم فقط — تُفعّل LIVE عند إدخال القيم الحقيقية) ---
FAWRY_MERCHANT_CODE=""
FAWRY_SECURITY_KEY=""

# --- إرسال رموز التحقق OTP عبر البريد (الأساسي: Gmail SMTP App Password) ---
GMAIL_SMTP_USER=""
GMAIL_SMTP_APP_PASSWORD=""
OTP_FROM_EMAIL=""

# --- خيارات بريد بديلة (اختيارية) ---
RESEND_API_KEY=""
SMTP_HOST=""
SMTP_PORT="587"
SMTP_USER=""
SMTP_PASS=""

# --- تهيئة كلمات المرور الأولية للإدارة التنفيذية (اختياري) ---
ADMIN_HAMZA_INITIAL_PASSWORD=""
ADMIN_ADLY_INITIAL_PASSWORD=""
ADMIN_WAHID_INITIAL_PASSWORD=""
```

---

## 5. إعداد Firebase و Firestore (القواعد والمخطط والبيانات)

### المعرّفات غير السرية الحالية (من `firebase-applet-config.json`)
- **Project ID:** `velvety-network-514317-n3`
- **Auth Domain:** `velvety-network-514317-n3.firebaseapp.com`
- **Storage Bucket:** `velvety-network-514317-n3.firebasestorage.app`
- **Firestore Database ID:** `ai-studio-fe2daff7-60da-40ed-a593-a5f97707f883`

*(ملاحظة: عند استخدام مشروع Firebase جديد، استبدل القيم داخل `firebase-applet-config.json` وأعد توجيه `/__/auth/(.*)` في `vercel.json` إن كنت تستخدم Vercel، وأضف النطاق الجديد ضمن **Authorized Domains** في Firebase Authentication.)*

### خطوات تفعيل Firebase ونشر القواعد
1. فعّل **Google Sign-In** و **Email/Password** داخل Firebase Authentication.
2. أنشئ قاعدة Firestore بالمعرّف المطلوب أو اربطها بالقاعدة الحالية.
3. انشر ملف القواعد المحصّنة **`firestore.rules`** (**2,545 سطراً**) باستخدام Firebase CLI:
   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --project velvety-network-514317-n3
   ```
4. للنسخ الاحتياطي ونقل البيانات دون فقدان أي سجل:
   ```bash
   # تصدير من المشروع الحالي
   gcloud firestore export gs://<YOUR_BUCKET>/basit-backup \
     --database=ai-studio-fe2daff7-60da-40ed-a593-a5f97707f883 \
     --project=velvety-network-514317-n3

   # استيراد في المشروع الجديد (بعد التأكد من الصلاحيات)
   gcloud firestore import gs://<YOUR_BUCKET>/basit-backup \
     --database=<TARGET_DB_ID> \
     --project=<TARGET_PROJECT_ID>
   ```

### جميع مجموعات Firestore (55 مجموعة تغطي 56 كياناً في `firebase-blueprint.json`)
`/admins/{adminUid}`, `/users/{userId}`, `/users/{userId}/private_profile/{docId}`, `/onboarding_applications/{appId}`, `/tenants/{tenantId}`, `/tenants/{tenantId}/members/{memberUid}`, `/public_storefronts/{tenantId}`, `/catalog_items/{itemId}`, `/commercial_orders/{orderId}`, `/couriers/{courierUid}`, `/delivery_requests/{deliveryId}`, `/opportunities/{oppId}`, `/usufruct_proposals/{proposalId}`, `/usufruct_contracts/{contractId}`, `/subscription_plans/{planId}`, `/commission_rules/{ruleId}`, `/ledger_settlements/{entryId}`, `/audit_logs/{logId}`, `/notifications/{notifId}`, `/offers_ads/{offerId}`, `/payment_transactions/{txId}`, `/payment_gateway_configs/{providerId}`, `/platform_settings/{settingId}`, `/entertainment_benefits/{benefitId}`, `/benefit_bookings/{bookingId}`, `/charity_initiatives/{initiativeId}`, `/charity_contributions/{contributionId}`, `/kaffarah_rules/{ruleId}`, `/kaffarah_orders/{orderId}`, `/logistics_service_inquiries/{inquiryId}`, `/catering_feedback/{feedbackId}`, `/owner_financial_accounts/{accountId}`, `/owner_financial_entries/{entryId}`, `/owner_client_receivables/{receivableId}`, `/owner_supplier_payables/{payableId}`, `/owner_financial_audit_logs/{logId}`, `/bz_restaurants/{restaurantId}`, `/bz_branches/{branchId}`, `/bz_restaurant_users/{memberId}`, `/bz_delivery_zones/{zoneId}`, `/bz_menu_products/{productId}`, `/bz_orders/{orderId}`, `/bz_daily_reports/{reportId}`, `/bz_disputes/{disputeId}`, `/bz_campaigns/{campaignId}`, `/bz_service_orders/{serviceOrderId}`, `/bz_business_contracts/{contractId}`, `/bz_revenue_entries/{entryId}`, `/bz_reviews/{reviewId}`, `/bz_audit_logs/{logId}`, `/activation_codes/{codeId}`, `/baset_cards/{uid}`, `/client_requests/{requestId}`, `/meal_reminder_settings/{uid}`, `/smart_reminders/{reminderId}`.

---

## 6. ملخص نقاط النهاية الخلفية (Backend API Routes)

- **الصحة والمصادقة الأساسية (`server.ts`):**
  `/api/health`, `/_ah/health`, `/healthz`, `/manifest.webmanifest`, `/api/payments/providers`, `/api/auth/mail-status`, `/api/auth/session`, `/api/auth/logout`, `/api/auth/oauth-session`, `/api/auth/send-otp`, `/api/auth/verify-otp`, `/api/auth/register`, `/api/auth/executive-setup-status`, `/api/auth/claim-executive-password`, `/api/auth/change-password`, `/api/auth/login-password`, `/api/auth/forgot-password/request`, `/api/auth/forgot-password/reset`, `/api/auth/activate-code`, `/api/auth/owner-set-direct-password`
- **المالك والإدارة المالية والصلاحيات (`server.ts`):**
  `/api/owner/setup-status`, `/api/owner/setup`, `/api/owner/verify`, `/api/owner/activation-codes*`, `/api/owner/client-requests*`, `/api/owner/client-offer-claims/:claimId`, `/api/owner/client-announcements`, `/api/owner-finance/status`, `/api/owner-finance/inflow-ingest`, `/api/owner-finance/webauthn/*`, `/api/owner-finance/dashboard`, `/api/owner-finance/account-adjust`, `/api/owner-finance/entries`, `/api/owner-finance/bol-rows*`, `/api/owner-finance/purchases/*`, `/api/owner-finance/total-funds/*`, `/api/owner-finance/locked-treasury/*`, `/api/owner-finance/emergency-scan`, `/api/owner-finance/managers*`, `/api/owner-finance/ai-manager-audit`, `/api/owner-finance/alerts/:alertId/read`, `/api/owner-finance/receivables*`, `/api/owner-finance/payables*`, `/api/owner-finance/audit-export`, `/api/finance-manager/*`, `/api/finance/*`, `/api/admin/*`, `/api/rbac/matrix`, `/api/tenant/:tenantId/*`
- **الدفع، الطلبات، كارت باسط والذكاء الاصطناعي (`server.ts` + `server/geminiStudioRoutes.ts`):**
  `/api/payments/create-intent`, `/api/payments/sandbox-action`, `/api/payments/webhook/:provider`, `/api/baset-card/status`, `/api/baset-card/activate`, `/api/baset-card/redeem-offer`, `/api/baset-card/deactivate`, `/api/client-requests*`, `/api/client-portal/*`, `/api/chat`, `/api/ai/status`, `/api/ai/voice-assistant`, `/api/finance/voice-transcribe`, `/api/ai-studio/chat`, `/api/ai-studio/decide`, `/api/ai-studio/semantic-search`, `/api/ai-studio/transcribe`
- **باسط زيرو (`server/basitZeroStore.ts`):**
  `/api/basit-zero/discovery`, `/api/basit-zero/restaurants/register`, `/api/basit-zero/admin/*`, `/api/basit-zero/portal/*`, `/api/basit-zero/orders*`, `/api/basit-zero/disputes*`, `/api/basit-zero/grow/subscribe`
- **عجلة الجوائز اليومية (`server/dailyRewardsRoutes.ts`):**
  `/api/rewards/state`, `/api/rewards/spin`, `/api/rewards/open-gift`, `/api/rewards/notifications/mark-read`, `/api/rewards/validate-benefit`, `/api/rewards/consume-benefit`, `/api/rewards/reverse-order-benefit`, `/api/rewards/admin/*`

---

## 7. ثوابت الهوية والأصول المعتمدة (يجب الحفاظ عليها)

- **الألوان الرسمية:** `#68005F`, `#D000A8`, `#F5B335`, `#FFD966`, `#FFFFFF`.
- **الشعار الرسمي:** `/basit-official-logo.png`.
- **كارت باسط الرسمي الوحيد:** `/assets/aistudio/image__4__34dded3f.png`.
- **بوستر عرض الجمعة الحصري (منطقة العروض الأسبوعية):** `/assets/aistudio/474297cb-ee27-4a13-962e-83e0c4b50ef4_db19e4d4.png`.
- **بوستر حملة عمرة طوال العام:** `/assets/aistudio/image_c689b3ab.png`.
- **أحدث صور الحملات الإعلانية في `src/assets/images/`:**
  - `promo_factory_catering_campaign_1797683206322.jpg`
  - `promo_sports_nutrition_campaign_1797683207019.jpg`
  - `promo_hospitality_buffet_campaign_1797683207852.jpg`
  - `promo_agri_export_campaign_1797683208617.jpg`
- **ضبط الصلاحيات:** استوديو باسط الذكي (`ai_studio`) محجوب تماماً عن الزوار والحسابات غير المفعّلة ولا يظهر إلا للمالك أو حامل كارت باسط المفعّل (`canAccessSmartStudio`).
- **تفاعل اللمس:** كلاسات `.basit-swipe-track`, `.basit-swipe-card`, `.basit-promo-track`, `.basit-promo-card` في `src/index.css` مسؤولة عن السحب اليدوي السلس بالأصابع على الهواتف والأجهزة اللوحية.

---

## 8. أوامر التشغيل والنشر الكاملة

### أ) التشغيل المحلي (Development)
```bash
node -v                     # تأكد >= 22.0.0
cp .env.example .env        # ثم املأ المتغيرات المطلوبة
npm install --include=dev
npm run lint                # التحقق من TypeScript
npm run dev                 # يعمل على http://localhost:3000
```

### ب) البناء والتشغيل الإنتاجي على VPS / خادم مستقل
```bash
npm ci --include=dev
NODE_OPTIONS="--max-old-space-size=1024" npm run build
PORT=3000 NODE_ENV=production npm start
```

مثال وحدة **systemd** (`/etc/systemd/system/basit.service`):
```ini
[Unit]
Description=BASIT Full-Stack Platform
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/basit
EnvironmentFile=/opt/basit/.env
ExecStart=/usr/bin/node /opt/basit/server.js
Restart=always
RestartSec=5
User=www-data

[Install]
WantedBy=multi-user.target
```

مثال **Nginx** مع HTTPS و WebSocket:
```nginx
server {
    server_name your-domain.com;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### ج) التشغيل عبر Docker
```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY . .
RUN NODE_OPTIONS="--max-old-space-size=1024" npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.js ./server.js
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

### د) النشر على Render (معد مسبقاً في `render.yaml`)
- Build Command: `npm install --include=dev && NODE_OPTIONS="--max-old-space-size=384" npm run build`
- Start Command: `npm start`
- Env Vars: `NODE_ENV=production`, `SESSION_SECRET` (Auto-generated) + باقي القيم من القسم 4.

### هـ) النشر على Google Cloud Run
```bash
gcloud run deploy basit-platform \
  --source . \
  --region europe-west2 \
  --port 3000 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production
# ثم أضف جميع المفاتيح السرية من Cloud Run > Variables & Secrets (Secret Manager)
```

### و) النشر على Vercel (ملاحظة هامة)
- ملف `vercel.json` يخدم واجهة **SPA + PWA** ويحوّل `/__/auth/(.*)` إلى Firebase Auth.
- لأن المنصة تعتمد على مسارات `/api/*` داخل `server.ts`، يجب استضافة `server.js` على Render أو Cloud Run أو VPS وتوجيه طلبات `/api/*` إليه.

### ز) بناء تطبيق الأندرويد (Capacitor)
```bash
npm run build
npx cap sync android
npx cap open android   # لبناء APK / AAB من Android Studio
```

---

## 9. سكربت الفحص التلقائي بعد النقل (Verification Script)

شغّل هذا السكربت في مجلد المشروع على البيئة الجديدة للتأكد من عدم نقص أي ملف أو متغير أو بناء:

```bash
#!/usr/bin/env bash
set -euo pipefail

echo "1) Checking Node.js version..."
node -e "const major=parseInt(process.versions.node.split('.')[0],10); if(major<22){console.error('Node >=22 required'); process.exit(1);} console.log('OK Node', process.versions.node);"

echo "2) Checking critical files & locked assets..."
for f in \
  package.json package-lock.json server.ts vite.config.ts tsconfig.json \
  firebase-applet-config.json firebase-blueprint.json firestore.rules \
  capacitor.config.ts render.yaml vercel.json .env.example \
  public/basit-official-logo.png \
  public/assets/aistudio/image__4__34dded3f.png \
  public/assets/aistudio/474297cb-ee27-4a13-962e-83e0c4b50ef4_db19e4d4.png \
  public/assets/aistudio/image_c689b3ab.png \
  src/assets/images/promo_factory_catering_campaign_1797683206322.jpg \
  src/assets/images/promo_sports_nutrition_campaign_1797683207019.jpg \
  src/assets/images/promo_hospitality_buffet_campaign_1797683207852.jpg \
  src/assets/images/promo_agri_export_campaign_1797683208617.jpg; do
  if [ ! -f "$f" ]; then echo "MISSING: $f"; exit 1; fi
done
echo "OK All critical files & assets present."

echo "3) Checking .env presence..."
if [ ! -f ".env" ]; then echo "WARN: .env not found (copy .env.example and fill secrets before production)."; fi

echo "4) Running TypeScript check & production build..."
npm run lint
npm run build

echo "5) Confirming build artifacts..."
test -f dist/index.html && test -f server.js
echo "ALL CHECKS PASSED! Run: npm start (then test GET /api/health)"
```

---

## 10. قائمة التحقق النهائية قبل التشغيل للعملاء (Go-Live Checklist)
- [ ] `GET /api/health` و `/healthz` يُرجعان HTTP `200`.
- [ ] النطاق الجديد مضاف في Firebase Authentication → Authorized Domains.
- [ ] نشر `firestore.rules` على قاعدة البيانات المستهدفة بنجاح.
- [ ] ضبط `SESSION_SECRET`, `OWNER_SETUP_SECRET`, `GEMINI_API_KEY`, وإعدادات `GMAIL_SMTP_*` / `FAWRY_*` في Secret Manager / Environment Variables.
- [ ] التحقق من ظهور كارت باسط الرسمي، بوستر عمرة طوال العام، عرض الجمعة الحصري، وصور الحملات الجديدة.
- [ ] تجربة السحب اليدوي بالأصابع على الهاتف والتابلت في الشريط الأفقي للكروت الإعلانية وكروت الوجهات.
- [ ] التحقق من حجب الاستوديو الذكي عن الزوار والحسابات غير المفعّلة وإتاحته فقط للمالك أو الكارت المفعّل.
- [ ] اختبار تسجيل الدخول، تفعيل الكارت، حفظ الطلبات، واستلام بريد OTP.
