# B-shop — منصة التجارة الإلكترونية 🛒

## المتطلبات
- **Node.js** 18+ أو **Bun** (مُوصى به)
- **Git**

## التثبيت السريع

### الخطوة 1: فك الضغط
```bash
unzip b-shop-project.zip -d b-shop
cd b-shop
```

### الخطوة 2: تثبيت الاعتماديات
```bash
bun install
```

### الخطوة 3: إعداد قاعدة البيانات
```bash
bun run setup
```
> هذا الأمر يعمل: `prisma generate` + `prisma db push` + `bun run seed.ts`

### الخطوة 4: تشغيل المشروع
```bash
bun run dev
```
> افتح المتصفح على: http://localhost:3000

---

## بيانات الدخول التجريبية

| الدور | البريد | كلمة المرور |
|-------|--------|-------------|
| مدير | admin@bshop.com | Admin@123 |
| مستخدم | user@bshop.com | User@123 |

---

## الأوامر المتاحة

| الأمر | الوصف |
|-------|-------|
| `bun run dev` | تشغيل وضع التطوير |
| `bun run build` | بناء للإنتاج |
| `bun run start` | تشغيل نسخة الإنتاج |
| `bun run setup` | إعداد كامل (قاعدة بيانات + بيانات تجريبية) |
| `bun run fresh` | مسح قاعدة البيانات + إعداد من جديد |
| `bun run db:seed` | إضافة بيانات تجريبية فقط |

---

## المميزات

- ✅ لوحة تحكم مع إحصائيات ورسوم بيانية
- ✅ إدارة المنتجات (إضافة، تعديل، حذف)
- ✅ إدارة الطلبات مع تحديث الحالة
- ✅ نظام مصادقة JWT (Access + Refresh Token)
- ✅ دعم اللغتين العربية والإنجليزية
- ✅ دعم RTL/LTR
- ✅ الوضع الليلي/النهاري
- ✅ صلاحيات (مدير / مستخدم)
- ✅ حماية API من الخادم (proxy)
- ✅ ملف تعريف المستخدم قابل للتعديل

## التقنيات

- Next.js 16 + TypeScript
- Prisma ORM + SQLite
- shadcn/ui + Tailwind CSS 4
- Zustand (State Management)
- Recharts (Charts)
- Framer Motion (Animations)
- JWT Auth (jose)

---

## هيكل المشروع

```
src/
├── app/              # API Routes + App Layout
│   ├── api/          # 12 API endpoint
│   │   ├── auth/     # login, register, forgot-password, refresh, me
│   │   ├── products/ # CRUD
│   │   ├── orders/   # CRUD
│   │   ├── dashboard/# stats
│   │   ├── users/me/ # profile
│   │   └── health/   # health check
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── auth/         # LoginPage, SignUpPage, ForgotPasswordPage
│   ├── dashboard/    # DashboardPage
│   ├── products/     # ProductsPage
│   ├── orders/       # OrdersPage
│   ├── profile/      # ProfilePage
│   ├── layout/       # Sidebar, Header, MainLayout
│   ├── ui/           # shadcn/ui components (30+)
│   └── providers/    # ThemeProvider, QueryProvider
├── lib/
│   ├── api/          # response helpers + auth middleware
│   ├── auth/         # JWT + password hashing
│   ├── api-client.ts # Typed HTTP client with auto-refresh
│   ├── store.ts      # Zustand store (auth, theme, language, nav)
│   ├── i18n.ts       # Translation engine
│   └── useTranslation.ts # React hook
├── i18n/             # ar.json + en.json (178 key each)
└── proxy.ts          # Server-side API protection
prisma/
├── schema.prisma     # 4 models: User, Product, Order, OrderItem
seed.ts              # Demo data (2 users, 12 products, 15 orders)
```
