# LCMS Frontend — React + Vite + TypeScript + TailwindCSS

## Tezkor ishga tushirish

### 1. Talablar
- Node.js 18+
- npm yoki yarn
- Backend server ishlab turishi kerak (port 3000)

### 2. O'rnatish
```bash
cd lcms-v4-fixed
npm install
```

### 3. Environment sozlash
`.env` faylini tekshiring:
```env
VITE_API_URL=http://localhost:3000
```

### 4. Serverni ishga tushirish
```bash
# Development
npm run dev
# → http://localhost:5173

# Production build
npm run build
npm run preview
```

---

## Backend bilan birlashtirish

**Ikkalasini bir vaqtda ishga tushirish:**

```bash
# Terminal 1 — Backend
cd lcms3-fixed
npm run start:dev

# Terminal 2 — Frontend
cd lcms-v4-fixed
npm run dev
```

Frontend http://localhost:5173 da ochiladi va
backend http://localhost:3000/api/v1 ga so'rov yuboradi.

---

## Rol bo'yicha sahifalar

### Admin (admin@lcms.com / Admin@123456)
- `/admin` — Dashboard (statistika, grafik)
- `/admin/users` — Talabalar (qo'shish, tasdiqlash, o'chirish)
- `/admin/teachers` — O'qituvchilar (qo'shish, tahrirlash)
- `/admin/courses` — Kurslar (qo'shish, tahrirlash, o'chirish)
- `/admin/groups` — Guruhlar (a'zo qo'shish/olib tashlash)
- `/admin/payments` — To'lovlar (yaratish, to'landi belgilash)
- `/admin/applications` — Arizalar (tasdiqlash/rad etish)
- `/admin/attendance` — Davomat (kiritish)
- `/admin/notifications` — Xabarlar (bitta/barchaga yuborish)

### O'qituvchi (teacher@lcms.com / Teacher@123456)
- `/teacher` — Dashboard
- `/teacher/groups` — Guruhlar, dars qo'shish, vazifa ko'rish, xabar yuborish
- `/teacher/notifications` — Xabarlar
- `/teacher/profile` — Profil tahrirlash

### Talaba (john@student.com / User@123456)
- `/student` — Dashboard
- `/student/courses` — Kurslar, ariza topshirish
- `/student/payments` — To'lovlar
- `/student/attendance` — Davomat
- `/student/notifications` — Xabarlar
- `/student/profile` — Profil tahrirlash

