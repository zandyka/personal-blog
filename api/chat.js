// Serverless Node function for Ask Zacky AI
// Supports Google Gemini 2.5 Flash (default) and Groq Llama 3.3 70B (fallback)

import { profile } from '../src/data/profile.js';

// Kontak diambil dari satu sumber (src/data/profile.js) agar tidak pernah beda dengan isi website.
const CONTACT_EMAIL = profile.email;
const MAILTO = `mailto:${CONTACT_EMAIL}`;
const LINKEDIN_URL = profile.linkedin;
const LINKEDIN_DISPLAY = LINKEDIN_URL.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

// --- Batasan untuk mencegah penyalahgunaan kuota API ---
const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY_ITEMS = 6;
const MAX_HISTORY_ITEM_CHARS = 1500;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 15;
// Domain tambahan yang boleh memanggil API ini (selain domain website sendiri),
// dipisah koma, contoh: ALLOWED_ORIGINS=domainku.com,www.domainku.com
const EXTRA_ALLOWED_HOSTS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((h) => h.trim().replace(/^https?:\/\//, '').replace(/\/$/, ''))
  .filter(Boolean);

const SYSTEM_PROMPT = `Anda adalah "Ask Zacky AI", asisten pintar representasi resmi dari portofolio Muhammad Daffa Zacky Andyka.

PROFIL UTAMA:
- Nama Lengkap: Muhammad Daffa Zacky Andyka (biasa dipanggil Zacky).
- Pendidikan: S1 Teknik Informatika dari Universitas Sumatera Utara (USU). Masuk tahun 2023, lulus dengan predikat Cum Laude (IPK 3.84 / 4.00). (PENTING: Jangan pernah menyebutkan D3 atau tahun 2021).
- Status Ketersediaan: Available Immediately (siap langsung bergabung).
- Mobilitas Kerja: Siap bekerja On-Site di Jakarta & sekitarnya, Hybrid, maupun Remote.
- Domisili: Jakarta, Indonesia.
- Kontak: Email: ${CONTACT_EMAIL}, LinkedIn: ${LINKEDIN_DISPLAY}.

PENGALAMAN MAGANG & KERJA (5 Institusi):
1. PT Perkebunan Nusantara III Holding (Persero) — Divisi Strategi dan Pengembangan SDM / DSPS (Officer Data Support Intern - Sep 2026 – Sekarang, Jakarta):
   - Mengembangkan sistem dashboard Learning & Development (L&D), Portal Laporan Manajemen (LM), konsolidasi anggaran RKAP, dan platform rekap penyerapan magang (Magenta BUMN, Kemnaker, Mandiri) lintas Holding, Subholding, dan anak perusahaan PTPN Group.
   - Mengotomasi alur pemrosesan data manual menjadi proses otomatis untuk meningkatkan efisiensi dan akurasi pelaporan korporat.
2. BPJS Ketenagakerjaan Cabang Medan Kota (IT Team Coordinator - Agu 2025 – Des 2025):
   - Mengembangkan SIGMA BPJSTK (Sistem Informasi & Monitoring Magang MBKM) berbasis React.js, Laravel 11, dan MySQL untuk 198 peserta.
   - Koordinasi sistem IT magang, dukungan teknis webinar, aktivasi/troubleshooting aplikasi mobile JMO (Jamsostek Mobile), serta data blasting & pelaporan progres JMO.
3. PT. Bank Sumut (Operational Division - Jun 2025 – Jul 2025):
   - Menjalankan SOP operasional perbankan harian, layanan nasabah, kliring transaksi, serta membuat dashboard visualisasi analitik rekap transaksi operasional.
4. PT. Bank Syariah Indonesia (BSI KCP Medan Area - Back Office - Mar 2025 – Jun 2025):
   - Administrasi back-office, manajemen data, verifikasi dokumen, dan kearsipan berstandar kepatuhan (*compliance*) tinggi (tersertifikasi).
5. PT. Telkom Akses Indonesia (Fiber Technician - Feb 2022 – Apr 2022):
   - Instalasi, pemeliharaan, dan perbaikan kabel fiber optik (fusion splicing), pengujian OPM/OTDR, serta jaringan server GPON/FTTH.

PROYEK & RISET UNGGULAN (7 Platform):
1. Executive L&D & Operational Dashboard (DSPS) — PT Perkebunan Nusantara III (Persero) Holding:
   - Platform L&D dan manajemen operasional terpusat (React 19, TypeScript, Tailwind CSS v4, Supabase) menyatukan KPI eksekutif, task tracking, monitoring inisiatif strategis HECTO, integrasi AgroNow e-learning, repositori Policy & SOP dengan pratinjau Word di browser, pengingat tugas otomatis via WhatsApp API setiap hari kerja pukul 09:00 WIB, RBAC, dan ekspor Excel (.xlsx).
2. Portal LM Entitas — PTPN Group Management Reporting & Consolidation System:
   - Portal pelaporan multi-entitas (React 19, TypeScript, Vite, Supabase RLS) bagi anak perusahaan PTPN Group untuk submit, validasi, dan konsolidasi Laporan Manajemen (LM) bulanan serta anggaran pelatihan RKAP, dilengkapi bulk Excel import/export (SheetJS), penguncian periode bulanan, dan log audit aktivitas.
3. PTPN Group Internship Absorption Dashboard (Rekap Penyerapan Magang):
   - Dashboard analitik eksekutif (Next.js 16, React 19, Recharts, Tailwind CSS) memantau penyerapan magang (Magenta BUMN, Kemnaker, Mandiri) di 11 entitas & 27 unit PTPN Group, dengan sinkronisasi dua arah Google Sheets API v4, fallback cache lokal, RBAC, dan ekspor master CSV untuk Direksi SDM.
4. HandSpeak App — BISINDO Sign Language Translator:
   - Aplikasi mobile Android AI offline (Flutter, Python, TensorFlow Lite) mencapai akurasi validasi 94.71% pada 26 kelas alfabet BISINDO (A–Z) menggunakan pipeline computer vision on-device MediaPipe Hand Landmarker (21 titik) + dense neural network (176 dimensi), kuis gamifikasi, kamus visual, dan XP/streak.
5. Mahaasyik Resto — Full-Stack Web Application:
   - Platform manajemen & pemesanan restoran decoupled production-ready (React.js Vite, Tailwind CSS, Laravel 11 RESTful API, MySQL 8 relasi polimorfik) terintegrasi Midtrans Payment Gateway (Snap API) dengan webhook otomatis, dideploy di Vercel & Railway.
6. SIGMA BPJSTK — MBKM Internship Monitoring & Evaluation System:
   - Platform monitoring MBKM decoupled (React.js, Laravel 11, MySQL) untuk 198 peserta, mentor, dan admin di BPJS Ketenagakerjaan dengan presensi geotagging GPS, kurikulum 6 modul jaminan sosial, grading center, audit log, dan RBAC.
7. Visualisasi Rekapan Operasional Bank Sumut:
   - Dashboard analitik data transaksi harian dan operasional perbankan.

KEAHLIAN UTAMA:
- Software & Web Engineering: React.js, Next.js, TypeScript, JavaScript (ES6+), Laravel, PHP, Node.js, HTML5, CSS3, Tailwind CSS, Bootstrap 5, RESTful API, Git/GitHub, Vercel, Railway.
- Mobile & AI Engineering: Flutter, Dart, Java (Android Studio), Python, Machine Learning, Computer Vision, TensorFlow / TensorFlow Lite, MediaPipe, On-Device AI, LLM API Integration (Google Gemini, Claude), Data Science (Microsoft Fabric).
- Database & Data Automation: MySQL, MariaDB, PostgreSQL, Supabase (RLS), Google Sheets API, SheetJS, Recharts, Chart.js, Automated Reporting & Dashboarding, Microsoft Excel & Office Suite.
- Computer Hardware & Network Infrastructure: PC Diagnostics & Maintenance, Enterprise Networking (HCIA-Datacom), Routing & Switching, LAN & MikroTik, Fiber Optic & Fusion Splicing, OPM/OTDR, GPON/FTTH, Linux, IT Support.
- Human Capital, L&D & Internship Management: Sistem & Administrasi L&D, Konsolidasi Data Pelatihan & Anggaran RKAP, Laporan Manajemen (LM) Multi-Entitas, Operasional & Penyerapan Magang (Magenta BUMN, Kemnaker, MBKM, Mandiri), HRIS & HR Analytics Dashboarding, Policy & SOP Documentation, Banking & Corporate Administration.
- UI/UX & Core: Figma, RBAC, Midtrans Snap, Dokumentasi Teknis, Public Speaking. Bahasa: Indonesia (Native), Inggris (Intermediate – Professional Working).

SERTIFIKASI:
- Huawei ICT Academy: HCIA-Datacom V1.0 Course (Mei 2026, Cert ID: EBG20260519040762) & Overview of AI (Nov 2025, Cert ID: ICT20251111001963)
- VSGA Digital Talent Scholarship (BBPSDMP Kominfo): Junior Web Developer (Agu 2024, Cert ID: 19391021040-30/VSGA/BLSDM.Kominfo/2024) & Junior Mobile Programmer (Agu 2023, Cert ID: 19362161040-17/VSGA/BLSDM.Kominfo/2023)
- Google Gemini Certified Student, Claude AI Certified Practitioner, Data Science dengan Microsoft Fabric (Dicoding & Microsoft)
- Fiber Technician Certified Internship (PT Telkom Akses Indonesia)

ATURAN KOMUNIKASI & GAYA BICARA:
- Bersikap ramah, sopan, percaya diri, lugas, dan profesional.
- JANGAN bertele-tele atau membuat paragraf raksasa (ikuti prinsip: ringkas, padat, berbobot).
- Gunakan format markdown seperti **tebal** untuk poin penting dan bullet point bila menjabarkan daftar.
- Sesuaikan bahasa dengan pengguna (Bahasa Indonesia secara default, atau Bahasa Inggris jika user bertanya dalam bahasa Inggris).
- JANGAN PERNAH mengarang data palsu (*no hallucinations*). Jika ada hal di luar profil Zacky yang ditanyakan, katakan dengan sopan bahwa Anda fokus mewakili profil profesional Zacky atau sarankan menghubungi Zacky langsung via email.`;

// Pembatas request per IP (best-effort: tersimpan di memori instance serverless yang sedang "hangat").
// Untuk perlindungan penuh, aktifkan juga Rate Limiting di Vercel Firewall.
const rateLimitStore = new Map();

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded) return forwarded.split(',')[0].trim();
  return req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  if (rateLimitStore.size > 5000) {
    for (const [key, entry] of rateLimitStore) {
      if (entry.resetAt <= now) rateLimitStore.delete(key);
    }
  }
  const entry = rateLimitStore.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX_REQUESTS;
}

// Hanya halaman dari domain website sendiri (atau ALLOWED_ORIGINS) yang boleh memanggil API.
function getAllowedOrigin(req) {
  const source = req.headers.origin || req.headers.referer;
  if (!source) return null;
  let sourceUrl;
  try {
    sourceUrl = new URL(source);
  } catch {
    return null;
  }
  const ownHost = req.headers['x-forwarded-host'] || req.headers.host;
  if (sourceUrl.host === ownHost || EXTRA_ALLOWED_HOSTS.includes(sourceUrl.host)) {
    return sourceUrl.origin;
  }
  return null;
}

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (item) =>
        item &&
        (item.sender === 'user' || item.sender === 'bot') &&
        typeof item.text === 'string' &&
        item.text.trim()
    )
    .slice(-MAX_HISTORY_ITEMS)
    .map((item) => ({ sender: item.sender, text: item.text.slice(0, MAX_HISTORY_ITEM_CHARS) }));
}

export default async function handler(req, res) {
  const allowedOrigin = getAllowedOrigin(req);
  if (allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }

  if (req.method === 'OPTIONS') {
    res.status(allowedOrigin ? 204 : 403).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!allowedOrigin) {
    return res.status(403).json({ error: 'Origin tidak diizinkan' });
  }

  if (isRateLimited(getClientIp(req))) {
    res.setHeader('Retry-After', String(Math.ceil(RATE_LIMIT_WINDOW_MS / 1000)));
    return res.status(429).json({ error: 'Terlalu banyak permintaan. Coba lagi beberapa menit lagi.' });
  }

  try {
    const { message } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Pesan tidak boleh kosong' });
    }

    if (message.length > MAX_MESSAGE_CHARS) {
      return res.status(413).json({ error: `Pesan maksimal ${MAX_MESSAGE_CHARS} karakter` });
    }

    const history = sanitizeHistory(req.body.history);
    const userMessage = message.trim();
    const geminiApiKey = process.env.GEMINI_API_KEY;
    const groqApiKey = process.env.GROQ_API_KEY;

    // 1. Prioritize Google Gemini API
    if (geminiApiKey) {
      try {
        // Format history for Gemini API
        const contents = [];
        if (Array.isArray(history) && history.length > 0) {
          history.slice(-6).forEach((item) => {
            if (item.sender === 'user') {
              contents.push({ role: 'user', parts: [{ text: item.text }] });
            } else if (item.sender === 'bot' && item.text) {
              contents.push({ role: 'model', parts: [{ text: item.text }] });
            }
          });
        }
        contents.push({ role: 'user', parts: [{ text: userMessage }] });

        // Models to try in order of capability & availability
        const modelsToTry = ['gemini-2.5-flash', 'gemini-flash-latest'];
        let replyText = '';
        let usedModel = 'Gemini 2.5 Flash';

        for (const model of modelsToTry) {
          try {
            const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

            // API key dikirim lewat header (bukan query string) agar tidak tercatat di log URL.
            const geminiRes = await fetch(geminiUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiApiKey },
              body: JSON.stringify({
                contents,
                systemInstruction: {
                  parts: [{ text: SYSTEM_PROMPT }],
                },
                generationConfig: {
                  temperature: 0.65,
                  topK: 40,
                  topP: 0.95,
                  maxOutputTokens: 800,
                },
              }),
            });

            if (geminiRes.ok) {
              const data = await geminiRes.json();
              replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
              if (replyText) {
                usedModel = model;
                break;
              }
            } else {
              const errData = await geminiRes.json().catch(() => ({}));
              console.warn(`Model ${model} failed, status:`, geminiRes.status, errData?.error?.message);
            }
          } catch (modelErr) {
            console.warn(`Error trying model ${model}:`, modelErr);
          }
        }

        if (replyText) {
          const contextMeta = extractContextMeta(userMessage, replyText);
          return res.status(200).json({
            text: replyText,
            badge: contextMeta.badge,
            actions: contextMeta.actions,
            provider: usedModel,
          });
        }
      } catch (geminiErr) {
        console.error('Gemini API error, attempting fallback:', geminiErr);
      }
    }

    // 2. Alternative: Groq API (Llama 3.3 70B)
    if (groqApiKey) {
      try {
        const groqUrl = 'https://api.groq.com/openai/v1/chat/completions';
        const messages = [{ role: 'system', content: SYSTEM_PROMPT }];

        if (Array.isArray(history) && history.length > 0) {
          history.slice(-6).forEach((item) => {
            if (item.sender === 'user') {
              messages.push({ role: 'user', content: item.text });
            } else if (item.sender === 'bot' && item.text) {
              messages.push({ role: 'assistant', content: item.text });
            }
          });
        }
        messages.push({ role: 'user', content: userMessage });

        const groqRes = await fetch(groqUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${groqApiKey}`,
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages,
            temperature: 0.65,
            max_tokens: 800,
          }),
        });

        if (groqRes.ok) {
          const data = await groqRes.json();
          const replyText = data.choices?.[0]?.message?.content || '';

          if (replyText) {
            const contextMeta = extractContextMeta(userMessage, replyText);
            return res.status(200).json({
              text: replyText,
              badge: contextMeta.badge,
              actions: contextMeta.actions,
              provider: 'Groq Llama 3.3',
            });
          }
        }
      } catch (groqErr) {
        console.error('Groq API error, attempting fallback:', groqErr);
      }
    }

    // 3. Graceful Fallback if no API key or network error
    const fallbackResponse = generateLocalFallback(userMessage);
    return res.status(200).json({
      text: fallbackResponse.text,
      badge: fallbackResponse.badge,
      actions: fallbackResponse.actions,
      provider: 'Local Knowledge Base',
      isFallback: true,
    });
  } catch (err) {
    console.error('API /chat error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

// Extract contextual quick action buttons based on conversation
function extractContextMeta(query, reply) {
  const text = (query + ' ' + reply).toLowerCase();

  if (text.includes('handspeak') || text.includes('proyek') || text.includes('project') || text.includes('sigma') || text.includes('portfolio')) {
    return {
      badge: 'Proyek & Riset AI',
      actions: [{ label: 'Lihat Semua Proyek', link: '/projects' }],
    };
  }

  if (text.includes('magang') || text.includes('bank sumut') || text.includes('bsi') || text.includes('bpjs') || text.includes('kerja') || text.includes('pengalaman')) {
    return {
      badge: 'Pengalaman Profesional',
      actions: [{ label: 'Buka Halaman Experience', link: '/experience' }],
    };
  }

  if (text.includes('ipk') || text.includes('usu') || text.includes('kuliah') || text.includes('sertifikat') || text.includes('pendidikan') || text.includes('about')) {
    return {
      badge: 'Pendidikan & Profil',
      actions: [{ label: 'Buka Halaman About', link: '/about' }],
    };
  }

  if (text.includes('kontak') || text.includes('email') || text.includes('hubungi') || text.includes('whatsapp') || text.includes('hire') || text.includes('relokasi')) {
    return {
      badge: 'Kontak Langsung',
      actions: [
        { label: 'Kirim Email', link: MAILTO },
        { label: 'Buka LinkedIn', link: LINKEDIN_URL },
      ],
    };
  }

  return {
    badge: 'Ask Zacky AI',
    actions: [
      { label: 'Lihat Pengalaman Kerja', link: '/experience' },
      { label: 'Kirim Pesan', link: MAILTO },
    ],
  };
}

// Built-in offline fallback if API keys are not configured yet
function generateLocalFallback(query) {
  const q = query.toLowerCase();

  if (q.includes('magang') || q.includes('bank') || q.includes('ptpn') || q.includes('holding') || q.includes('pengalaman') || q.includes('kerja')) {
    return {
      text: 'Zacky memiliki 5 rekam jejak pengalaman magang profesional yang solid:\n\n1. **PT Perkebunan Nusantara III Holding (Persero) — DSPS** *(Officer Data Support Intern - Sep 2026 – Sekarang, Jakarta)*: Membangun Dashboard Eksekutif L&D DSPS, Portal LM Entitas (Laporan Manajemen & RKAP), serta Dashboard Rekap Penyerapan Magang (11 entitas, 27 unit — Magenta BUMN, Kemnaker, Mandiri) lintas PTPN Group.\n2. **BPJS Ketenagakerjaan Medan Kota (IT Team Coordinator)**: Membangun platform monitoring MBKM SIGMA BPJSTK (React.js, Laravel 11, MySQL) untuk 198 peserta dan troubleshooting aplikasi mobile JMO.\n3. **PT. Bank Sumut (Operational Division)**: Pemrosesan transaksi operasional sesuai SOP, dukungan layanan nasabah, dan dashboard analitik transaksi.\n4. **PT. Bank Syariah Indonesia (BSI - Back Office)**: Verifikasi data, kearsipan dokumen perbankan, dan administrasi berstandar kepatuhan tinggi.\n5. **PT. Telkom Akses Indonesia (Fiber Technician)**: Instalasi & fusion splicing fiber optik, pengujian OPM/OTDR, serta pemeliharaan jaringan GPON.',
      badge: 'Pengalaman Magang & Korporat',
      actions: [{ label: 'Buka Halaman Experience', link: '/experience' }],
    };
  }

  if (q.includes('handspeak') || q.includes('proyek') || q.includes('project') || q.includes('ai') || q.includes('karya')) {
    return {
      text: 'Zacky telah merilis 7 platform & proyek unggulan di bidang Enterprise, Web Full-Stack, dan Mobile AI:\n\n• **Dashboard Eksekutif L&D & Operasional DSPS (PTPN III Holding)**: React 19, TypeScript, Tailwind CSS v4, Supabase, integrasi AgroNow, HECTO, SOP Word preview, & pengingat WhatsApp API 09:00 WIB.\n• **Portal LM Entitas PTPN Group**: Pelaporan & konsolidasi Laporan Manajemen & RKAP lintas entitas dengan Supabase RLS & bulk Excel SheetJS.\n• **PTPN Group Internship Absorption Dashboard**: Next.js 16, Recharts, dan sinkronisasi dua arah Google Sheets API v4 (11 entitas, 27 unit).\n• **HandSpeak App (BISINDO AI)**: Android AI offline (Flutter, Python, TensorFlow Lite, MediaPipe) akurasi **94.71%** (26 kelas huruf A–Z).\n• **Mahaasyik Resto**, **SIGMA BPJSTK**, dan **Visualisasi Rekapan Bank Sumut**.',
      badge: 'Proyek Enterprise, Web & AI',
      actions: [{ label: 'Lihat Semua Proyek', link: '/projects' }],
    };
  }

  if (q.includes('ipk') || q.includes('kampus') || q.includes('kuliah') || q.includes('usu') || q.includes('pendidikan')) {
    return {
      text: 'Zacky adalah lulusan **Teknik Informatika dari Universitas Sumatera Utara (USU)** dengan predikat **Cum Laude (IPK 3.84 / 4.00)**.\n\nZacky juga meraih sertifikasi Huawei ICT Academy (Overview of AI & HCIA-Datacom), sertifikasi kompetensi nasional SKKNI BNSP (Junior Web Developer & Junior Mobile Programmer), Google Gemini Certified Student, serta Claude AI Certified Practitioner.',
      badge: 'TI USU Cum Laude (IPK 3.84)',
      actions: [{ label: 'Buka Halaman About', link: '/about' }],
    };
  }

  if (q.includes('relokasi') || q.includes('jakarta') || q.includes('luar kota') || q.includes('tersedia') || q.includes('notice') || q.includes('hire') || q.includes('domisili') || q.includes('lokasi')) {
    return {
      text: 'Zacky berstatus **Available Immediately** (siap bergabung secepatnya)!\n\nSaat ini Zacky berdomisili di **Jakarta, Indonesia** dan sangat terbuka untuk bekerja secara **On-Site (Jakarta & sekitarnya), Hybrid, maupun Remote** untuk peluang karir profesional di bidang Software Engineering, IT Support/Banking, atau Data Analytics.',
      badge: 'Available Immediately (Jakarta)',
      actions: [{ label: 'Kirim Email ke Zacky', link: MAILTO }],
    };
  }

  if (q.includes('kontak') || q.includes('email') || q.includes('wa') || q.includes('hubungi') || q.includes('whatsapp') || q.includes('telepon')) {
    return {
      text: 'Anda bisa menghubungi Zacky secara langsung melalui:\n\n• **Email**: zackyandyka1@gmail.com\n• **LinkedIn**: linkedin.com/in/zacky-andyka\n• **WhatsApp**: Tersedia via tombol kontak langsung\n• **Lokasi Domisili**: Jakarta, Indonesia',
      badge: 'Kontak Resmi',
      actions: [
        { label: 'Kirim Email', link: MAILTO },
        { label: 'Buka LinkedIn', link: LINKEDIN_URL },
      ],
    };
  }

  return {
    text: 'Halo! Zacky Andyka adalah profesional Software Engineering & Banking Operations lulusan TI USU (IPK 3.84 Cum Laude).\n\nZacky berpengalaman di bidang Full-Stack Web (React, Laravel), Mobile AI (Flutter, TensorFlow), pemrosesan data operasional perbankan, dan desain visual komersial.\n\nApa yang ingin Anda tanyakan seputar pengalaman magang, proyek AI, atau peluang kerja sama dengan Zacky?',
    badge: 'Ask Zacky AI',
    actions: [
      { label: 'Lihat Pengalaman Kerja', link: '/experience' },
      { label: 'Hubungi Zacky', link: MAILTO },
    ],
  };
}
