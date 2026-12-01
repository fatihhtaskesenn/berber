# BERBER WEB SİTESİ — ANTIGRAVITY MASTER RULES
## Teknoloji Stack, Kurulum, Mimari ve Geliştirme Yol Haritası

Bu doküman, Antigravity ile sıfırdan geliştirilecek berber web sitesi projesinin ana talimat dosyasıdır. Proje boyunca bu kuralları referans al.

---

# 1. PROJE HEDEFİ

Gerçek bir berber işletmesinin kullanabileceği, modern ve premium tasarımlı bir web uygulaması oluştur.

Uygulama iki ana bölümden oluşacak:

### Müşteri web sitesi
- İşletmeyi tanıtma
- Hizmetleri ve fiyatları gösterme
- Saç/sakal çalışmaları ve işletme fotoğrafları için galeri
- Adres, harita, çalışma saatleri, telefon, WhatsApp ve sosyal medya
- Online randevu oluşturma

### Admin paneli
İşletme sahibi giriş yaparak:
- Randevuları görüntüleyip yönetebilecek
- Randevuları onaylayabilecek, iptal edebilecek ve tamamlandı olarak işaretleyebilecek
- Hizmet, fiyat ve süreleri düzenleyebilecek
- Site yazılarını, fotoğrafları ve galeri içeriğini güncelleyebilecek
- İletişim bilgilerini ve çalışma saatlerini yönetebilecek
- İletişim formundan gelen mesajları görüntüleyebilecek

Sadece statik bir tasarım veya sahte verili demo oluşturma. Gerçek veritabanı ve güvenli yönetim işlemleriyle çalışan bir sistem geliştir.

---

# 2. KULLANILACAK TEKNOLOJİLER

Teknoloji seçimini aşağıdaki stack ile sınırlandır. Yeni bir teknoloji veya paket eklemeden önce gerçekten gerekli olup olmadığını değerlendir ve gereksiz bağımlılıklardan kaçın.

## 2.1 Programlama dilleri

### JavaScript (ES6+)
- Uygulama mantığı ve React/Next.js kodu için temel dil.
- Modern JavaScript özelliklerini kullan: `const`, `let`, arrow functions, async/await, modules, destructuring.
- Gereksiz `var` kullanma.
- Kod okunabilir ve modüler olmalı.

### TypeScript
- Projede TypeScript kullan; dosyalar ağırlıklı olarak `.ts` ve `.tsx` olacak.
- Tipleri açıkça tanımla.
- Gereksiz `any` kullanma.
- API dönüşleri, form verileri ve database modelleri için uygun type/interface oluştur.

> TypeScript, JavaScript üzerine tip kontrolü ekler. Next.js projesinde JavaScript yerine TypeScript kullanacağız; tarayıcıda yine JavaScript olarak çalışır.

## 2.2 Runtime ve paket yönetimi

### Node.js
- Next.js geliştirme araçlarını çalıştırmak, server-side kodu çalıştırmak ve paket ekosistemini kullanmak için Node.js gerekir.
- Güncel LTS sürümünü kullan.
- Kurulumdan sonra terminalde `node -v` ile kontrol et.

### npm
- Node.js ile birlikte gelen paket yöneticisi.
- Proje bağımlılıklarını kurmak ve scriptleri çalıştırmak için kullan.
- Bu projede başlangıçta npm kullan; pnpm/yarn ile karıştırma.

Kontrol:

```bash
node -v
npm -v
```

## 2.3 Frontend

### React
- UI component'leri oluşturmak için.
- Component tabanlı, tekrar kullanılabilir yapı kullan.
- Her component tek bir sorumluluğa sahip olsun.

### Next.js (App Router)
- React tabanlı web framework.
- Public sayfalar, admin sayfaları, server-side işlemler ve gerekli backend endpoint/server actions için kullan.
- App Router kullan.
- Gereksiz yere ayrı Express backend kurma; Next.js server-side yetenekleri bu proje için yeterlidir.
- Mümkün oldukça Server Components kullan; interaktif gereken bölümlerde Client Components kullan.

### HTML5
- Semantik HTML kullan (`header`, `nav`, `main`, `section`, `footer`, `form` vb.).
- Her sayfada tek ve anlamlı ana içerik yapısı olsun.

### CSS ve Tailwind CSS
- Tailwind CSS ile responsive ve tasarım sistemi uyumlu stil oluştur.
- Stil değerlerini rastgele dağıtma; tutarlı token ve sınıflar kullan.
- Gerekli olduğunda CSS variables ile renk, font, radius ve spacing tanımla.
- Projede ayrı bir CSS framework daha ekleme.

### shadcn/ui
- Gerekli UI parçalarında kullan: dialog, dropdown, form alanları, select, tabs, toast/notification, calendar gibi.
- Bileşenleri tasarıma uyarlayabilirsin.
- Her şeyi shadcn bileşeni yapmak zorunda değilsin; özel tasarım gereken alanları kendin oluştur.

### Lucide React
- Modern ikonlar için.
- Tutarlı ikon boyutu ve çizgi kalınlığı kullan.
- İkonları dekorasyon amacıyla gereksiz kullanma.

## 2.4 Backend ve veritabanı

### Supabase
Bu proje için backend servisleri olarak Supabase kullan.

Kullanılacak özellikleri:
- PostgreSQL database
- Supabase Auth (admin giriş sistemi)
- Supabase Storage (galeri ve site fotoğrafları)
- Row Level Security (RLS)
- Gerektiğinde server-side Supabase client

### PostgreSQL
- İlişkisel veritabanı.
- Hizmetler, randevular, site ayarları, galeri ve mesaj kayıtlarını saklar.
- Tablolar, ilişkiler, constraint ve index'leri ihtiyaç doğrultusunda tasarla.
- Schema değişikliklerini migration dosyaları ile takip et.

### Supabase JS SDK
- Next.js ile Supabase bağlantısı için resmi `@supabase/supabase-js` ve uygun Next.js auth/session yaklaşımını kullan.
- Client ve server bağlantılarını ayrı yapılandır.
- Gizli anahtarları tarayıcıya gönderme.

## 2.5 Form, validation ve tarih

### React Hook Form
- Randevu ve admin formlarında form state yönetimi.
- Gereksiz re-render ve karmaşık form kodunu azalt.

### Zod
- Form verilerini ve server tarafına gelen inputları doğrula.
- Yalnızca client-side validation yeterli değildir; server-side doğrulama da yapılmalı.

### date-fns
- Tarih formatlama, tarih karşılaştırmaları ve yardımcı tarih işlemleri.
- Randevular için işletmenin yerel saat dilimini dikkate al.
- Saat dilimi ve tarih hesaplarında UTC/local dönüşümlerinin hatalı randevuya yol açmamasına dikkat et.

## 2.6 Geliştirme ve kalite araçları

- Git: sürüm kontrolü
- ESLint: kod kurallarını kontrol
- TypeScript compiler: tip kontrolü
- Browser DevTools: responsive, console ve network kontrolü
- Vercel: Next.js deploy
- Supabase Dashboard: veritabanı, Auth, Storage ve policy yönetimi

---

# 3. KURULUM LİSTESİ VE KURULUM SIRASI

Geliştirmeye başlamadan önce bilgisayarın ortamını kontrol et. Windows kullanıyorsam PowerShell komutlarını tercih et.

**Önemli:** Önceden kurulu yazılımları kontrol et. Kurulu ve çalışan araçları gereksiz yere tekrar kurma. Bir kurulum veya sistem değişikliği yapmadan önce ne yapacağını açıkla. Mümkünse işlemi doğrula.

## 3.1 Node.js LTS kurulumu

1. Node.js'in resmi sitesinden LTS sürümünü kur.
2. Kurulumdan sonra terminali kapatıp yeniden aç.
3. Kontrol et:

```powershell
node -v
npm -v
```

Komutlar sürüm numarası döndürmeli. Node/npm bulunmuyorsa PATH ve kurulum durumunu kontrol et.

## 3.2 Git kurulumu

Git'i kur ve doğrula:

```powershell
git --version
```

Projede Git repository oluştur:

```powershell
git init
```

Git kullanarak değişiklikleri takip et. Her önemli aşama sonrası açıklayıcı commit oluşturulması önerilir. Commit işlemi kullanıcı adına yapılacaksa önce değişiklikleri özetle.

## 3.3 IDE / kod editörü

Visual Studio Code veya Antigravity'nin kendi editörünü kullan.

Önerilen VS Code eklentileri (varsa):
- ESLint
- Prettier (projede formatter olarak seçilecekse)
- Tailwind CSS IntelliSense
- GitLens (isteğe bağlı)

Aynı işi yapan formatlama araçlarını gereksiz yere birlikte yapılandırma. Proje başında formatter tercihini belirle.

## 3.4 Supabase hesabı ve proje

Supabase hesabı ve yeni proje oluşturulması gerekecek.

Kurulum aşamasında:
1. Supabase projesi oluştur.
2. Proje URL'sini al.
3. Publishable/anon key'i al (dashboard'da kullanılan güncel isimlendirmeyi takip et).
4. Bu değerleri `.env.local` içine yerleştir.
5. Database, Auth ve Storage yapılandırmasını proje aşamalarında kur.

Supabase değerleri örnek olarak:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Server-side işlem için özel secret gerekiyorsa server ortamında tut ve `NEXT_PUBLIC_` ile başlamasın. Service-role anahtarı kesinlikle client bundle içine koyma.

## 3.5 Gerekli kurulumlar tamamlanmadan projeyi başlatma

Önce ortam kontrol raporu çıkar:
- Kurulu araç
- Sürüm
- Eksik araç
- Kurulması gerekenler
- Kurulum sonrası doğrulama sonucu

Bu raporu bana göster. Kurulumlar tamamlandıktan sonra Next.js projesini oluştur.

---

# 4. NEXT.JS PROJE KURULUMU

Yeni proje oluştururken Next.js'in güncel, kararlı kurulumu kullan.

Tercih edilen ayarlar:
- TypeScript: Yes
- ESLint: Yes
- Tailwind CSS: Yes
- App Router: Yes
- `src/` directory: Yes
- Import alias: `@/*`
- npm: Yes

Next.js kurulum sihirbazı bu seçenekleri sunuyorsa tercihleri yukarıdaki gibi belirle.

Projeyi oluşturduktan sonra:

1. Geliştirme sunucusunu başlat.
2. Localhost'ta açıldığını doğrula.
3. Terminal ve browser console hatalarını kontrol et.
4. Temel build/lint kontrollerini çalıştır.

Örnek komutlar:

```bash
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```

Script isimleri kurulan Next.js sürümüne göre değişiyorsa `package.json` içindeki gerçek scriptleri kontrol et ve uygun komutları kullan.

---

# 5. ENVIRONMENT VARIABLES VE GİZLİ BİLGİLER

Proje root'unda `.env.local` dosyası kullan.

Örnek:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Kurallar:
- `.env.local` Git'e commit edilmemeli.
- `.gitignore` içinde yer almalı.
- Gerçek secret değerleri kaynak koduna yazılmamalı.
- Public değişkenler dışında secret değerleri `NEXT_PUBLIC_` ile başlamamalı.
- Service-role key frontend'e gönderilmemeli.
- Deploy sırasında Vercel environment variables ayrıca yapılandırılmalı.

---

# 6. PROJE MİMARİSİ

Önerilen başlangıç yapısı:

```text
src/
  app/
    (public)/
      page.tsx
      hizmetler/
        page.tsx
      galeri/
        page.tsx
      hakkimizda/
        page.tsx
      iletisim/
        page.tsx
      randevu/
        page.tsx

    admin/
      login/
        page.tsx
      (protected)/
        layout.tsx
        page.tsx
        randevular/
          page.tsx
        hizmetler/
          page.tsx
        galeri/
          page.tsx
        site-icerikleri/
          page.tsx
        mesajlar/
          page.tsx
        ayarlar/
          page.tsx

  components/
    ui/
    layout/
    public/
    admin/
    appointment/

  lib/
    supabase/
      client.ts
      server.ts
    auth/
    validations/
    utils/

  hooks/
  types/
  styles/

supabase/
  migrations/

public/
README.md
```

Bu yapı başlangıç önerisidir. Next.js App Router kurallarına uygun olmalı. Gereksiz dosya ve katmanlar oluşturma.

---

# 7. TASARIM SİSTEMİ VE UI/UX

## Genel tasarım

Premium, modern, karakteristik bir erkek berberi markası görünümü oluştur.

- Açık tema tercih et.
- Kırık beyaz, krem, taş ve açık gri yüzeyler kullanılabilir.
- Siyah/antrasit tipografi ve kontrollü sıcak vurgu renkleri kullanılabilir.
- Güçlü tipografi, kaliteli fotoğraf, dengeli boşluk, grid ve detaylar ile tasarımı zenginleştir.
- Aşırı boş ve ruhsuz görünümden kaçın.
- Gereksiz gradient, neon, büyük blur ve aşırı gölge kullanma.
- Tüm sayfalarda tutarlı design system kullan.

## Design tokens

Başlangıçta ortak değerler belirle:
- Brand colors
- Background/surface colors
- Text colors
- Border colors
- Font family
- Heading scale
- Spacing
- Border radius
- Shadow
- Button styles
- Form styles

Bu değerleri merkezi biçimde yönet.

## Responsive

Mobile-first tasarla.

- Mobil navigasyon
- Mobil randevu akışı
- Mobil admin sidebar/drawer
- Dokunmaya uygun butonlar
- Responsive grid
- Küçük ekranlarda tablo yerine uygun kart/list görünümü gerekebilir

## Animasyon

- Hafif hover ve transition
- Menü açılış/kapanış
- Sayfa içi küçük reveal animasyonları
- CTA etkileşimleri

Animasyonları ölçülü kullan. `prefers-reduced-motion` tercihini dikkate al.

## Accessibility

- Semantik HTML
- Form label
- Klavye navigasyonu
- Görünür focus
- Uygun kontrast
- Erişilebilir hata mesajları
- İkon-only button için aria-label veya uygun erişilebilir ad

---

# 8. PUBLIC WEB SİTESİ

## 8.1 Ana sayfa

Route: `/`

Bölümler:
- Header
- Hero
- Kısa işletme tanıtımı
- Öne çıkan hizmetler
- Galeri önizlemesi
- Berber/ekip tanıtımı (varsa)
- Müşteri yorumları (gerçek yorum yoksa sahte yorum yayımlama; örnek içerik olduğu açık olsun)
- Çalışma saatleri
- Konum
- İletişim
- Footer

Header:
- Logo/işletme adı
- Ana Sayfa
- Hizmetler
- Galeri
- Hakkımızda
- İletişim
- Randevu Al CTA

Hero:
- Güçlü başlık
- Kısa açıklama
- Randevu al
- Hizmetleri incele
- Kaliteli görsel

## 8.2 Hizmetler

Route: `/hizmetler`

Hizmetler veritabanından gelsin. Her hizmet:
- Ad
- Açıklama
- Fiyat
- Süre
- Görsel (opsiyonel)
- Aktif/pasif

## 8.3 Galeri

Route: `/galeri`

- Saç kesimi
- Sakal
- Öncesi/sonrası
- İşletme ortamı
- Detay fotoğrafları

Özellikler:
- Responsive grid
- Lightbox
- Alt text
- Admin sıralaması
- Supabase Storage

## 8.4 Hakkımızda

Route: `/hakkimizda`

İşletme hikayesi, yaklaşımı, deneyimi ve hizmet anlayışı. İçerik admin tarafından düzenlenebilir.

## 8.5 İletişim

Route: `/iletisim`

- Adres
- Telefon
- WhatsApp
- Instagram
- Google Maps
- Çalışma saatleri
- İletişim formu

Form alanları:
- Ad
- Telefon/e-posta
- Mesaj

Mesaj Supabase'e kaydedilmeli ve admin panelinde görünmeli.

İşletme bilgileri admin tarafından yönetilmeli; component içine sabit yazılmamalı.

---

# 9. ONLINE RANDEVU SİSTEMİ

Route: `/randevu`

Müşterinin randevu oluşturması hızlı ve kolay olmalı.

## Akış

1. Hizmet seç
2. Hizmet fiyatı ve süresini göster
3. Tarih seç
4. Uygun saat seç
5. Ad soyad ve telefon gir
6. İsteğe bağlı not
7. Randevu özeti
8. Onayla
9. Başarılı randevu ekranı

Tek berber varsa personel seçimi gösterme. İleride çok personelli yapıya genişletilebilir.

## Randevu kuralları

- Geçmiş tarih seçilemez.
- Kapalı gün seçilemez.
- Çalışma saatleri dışına randevu verilemez.
- Hizmet süresi dikkate alınır.
- Buffer süresi varsa uygulanır.
- Admin tarafından kapatılmış özel tarihler slot üretiminden çıkarılır.
- Aynı saat aralığına çakışan randevular engellenir.
- Uygun saat hesaplaması server-side doğrulanır.
- Eş zamanlı iki request aynı slotu almaya çalışırsa database-level constraint/transaction veya güvenilir atomik mekanizma ile çakışma engellenir.
- Telefon doğrulanır ve normalize edilir.
- Server-side Zod validation uygulanır.
- Müşteri randevu durumunu veya admin alanlarını payload üzerinden değiştiremez.
- Başarı/hata durumu anlaşılır biçimde gösterilir.

Randevu durumu:
- `pending`
- `confirmed`
- `completed`
- `cancelled`
- `no_show`

Admin onaylı veya otomatik onay davranışı işletme ayarına bağlı olabilir.

---

# 10. ADMIN PANELİ VE AUTH

Route: `/admin`

Admin paneli müşteri sitesinden ayrı bir yönetim deneyimi sunmalı.

## Login

Route: `/admin/login`

- E-posta
- Parola
- Giriş
- Logout

Supabase Auth kullan.

Admin rolü server-side doğrulanmalı. Sadece oturum açmış olmak admin yetkisi sağlamaz. Admin olmayan kullanıcılar korunan route ve yönetim işlemlerine erişememeli.

Admin sayfaları ve tüm server actions/API işlemleri yetki kontrolü yapmalı.

## Dashboard

Route: `/admin`

Gerçek database verileriyle:
- Bugünkü randevular
- Bekleyen randevular
- Onaylanan randevular
- Tamamlanan randevular
- İptaller
- Yaklaşan randevular

Loading, empty ve error state'leri oluştur.

## Randevular

Route: `/admin/randevular`

- Liste
- Tarihe göre filtre
- Duruma göre filtre
- İsim/telefon araması
- Detay
- Onayla
- İptal
- Tamamlandı
- No-show

Mümkün olduğunca kayıtları silmek yerine durum değiştirerek geçmişi koru.

## Hizmet yönetimi

Route: `/admin/hizmetler`

- Hizmet ekle
- Düzenle
- Sil/pasif
- Fiyat
- Süre
- Açıklama
- Görsel
- Sıralama

## Galeri yönetimi

Route: `/admin/galeri`

- Fotoğraf yükle
- Sil
- Sıralama
- Açıklama
- Alt text
- Görünürlük

## Site içerikleri

Route: `/admin/site-icerikleri`

- Ana sayfa başlığı
- Ana sayfa açıklaması
- Hero görseli
- Hakkımızda
- Logo
- Galeri
- Telefon
- Adres
- WhatsApp
- Instagram
- Maps URL
- Footer
- Çalışma saatleri

Admin kaydettiğinde public site güncel içeriği göstermeli.

## Mesajlar

Route: `/admin/mesajlar`

- Gelen mesajları listele
- Detay görüntüle
- Okundu/okunmadı
- Gerekirse sil/arsivle

## İşletme ve randevu ayarları

Route: `/admin/ayarlar`

- İşletme adı
- Telefon
- Adres
- WhatsApp
- Instagram
- Google Maps
- Haftalık çalışma saatleri
- Kapalı günler
- Slot aralığı
- Buffer süresi
- Aynı gün randevu kuralı
- Maksimum ileri tarih
- Otomatik onay / admin onayı
- Özel kapalı tarihler

---

# 11. DATABASE TASLAĞI

Supabase PostgreSQL.

Schema ve değişiklikler migration dosyaları ile takip edilsin.

## `profiles`

- `id` UUID (Auth user ID ile ilişkili)
- `role`
- `created_at`

Admin rolü client tarafından değiştirilemez.

## `services`

- `id`
- `name`
- `description`
- `price`
- `duration_minutes`
- `image_path`
- `is_active`
- `sort_order`
- `created_at`
- `updated_at`

## `appointments`

- `id`
- `service_id`
- `customer_name`
- `customer_phone`
- `appointment_date`
- `start_time`
- `end_time`
- `status`
- `customer_note`
- `admin_note`
- `created_at`
- `updated_at`

## `business_settings`

- İşletme adı
- Açıklama
- Adres
- Telefon
- WhatsApp
- Instagram
- Maps URL
- Logo path
- Hero image path
- Çalışma saatleri
- Randevu ayarları

## `gallery_images`

- `id`
- `storage_path`
- `alt_text`
- `caption`
- `sort_order`
- `is_visible`
- `created_at`

## `contact_messages`

- `id`
- `name`
- `contact`
- `message`
- `is_read`
- `created_at`

İhtiyaç halinde `special_closed_dates`, `reviews` veya gelecekte `staff` tablosu eklenebilir. İlk sürüm için gereksiz tablolar oluşturma.

---

# 12. SUPABASE GÜVENLİĞİ

- Gerekli tüm tablolarda RLS etkin olsun.
- Policy'ler gerçek role ve erişim ihtiyacına göre yazılsın.
- Herkese bütün tabloları açan policy yazma.
- Admin role server-side kontrol edilsin.
- Service-role key client-side kullanma.
- Müşteri sadece izin verilen randevu oluşturma alanlarını gönderebilsin.
- Müşteri admin note, status, price veya role değiştiremesin.
- Admin işlemlerinde her action/API için yetki kontrolü yap.
- Server-side validation uygula.
- Spam ve rate limit korumasını planla ve uygun noktada uygula.
- Hata mesajlarında secret veya database detaylarını sızdırma.
- Storage upload için dosya türü, boyutu ve yetki kontrolü yap.
- `.env.local` Git'e eklenmesin.

---

# 13. FORM VE UI STATE STANDARTLARI

Her form:
- Validation
- Loading
- Error
- Success
- Disabled state

içermeli.

Kritik silme/iptal işlemlerinde confirmation dialog kullan.

Kaydetme sonrası toast veya anlaşılır inline feedback göster.

Boş liste, loading ve error durumları tasarlanmalı; ekranlar sadece veri olduğunda güzel görünmemeli.

---

# 14. SEO, PERFORMANS VE ERİŞİLEBİLİRLİK

- Sayfa title ve description
- Open Graph
- Favicon
- Sitemap
- Robots
- Optimize görseller
- Next.js Image
- Server Components önceliği
- Gereksiz client-side JavaScript'ten kaçınma
- Core Web Vitals
- Semantik HTML
- Keyboard navigation
- Focus state
- Kontrast
- Form label
- `prefers-reduced-motion`

---

# 15. GIT VE PROJE KORUMASI

- `.gitignore` oluştur.
- `.env.local` dosyasını ignore et.
- Secret veya kişisel bilgileri repository'ye ekleme.
- Büyük ve gereksiz dosyaları commit etme.
- Her önemli aşamadan sonra değişiklikleri gözden geçir.
- Git commit öncesinde diff kontrolü yap.
- Kullanıcının mevcut dosyalarını izinsiz silme veya üzerine yazma.
- Proje klasörünü veya repository'yi sıfırlamadan önce açıkça onay al.

---

# 16. TEST VE DOĞRULAMA

Her aşama sonunda uygun kontrolleri çalıştır.

Örnek:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Script isimleri projedeki `package.json` ile uyumlu olmalı.

Manuel testler:
1. Public sayfalar açılıyor.
2. Responsive görünüm bozulmuyor.
3. Admin login/logout çalışıyor.
4. Admin olmayan kullanıcı korumalı sayfalara erişemiyor.
5. Randevu oluşturuluyor.
6. Geçmiş/kapalı tarih engelleniyor.
7. Çakışan randevular engelleniyor.
8. Admin randevu durumunu değiştirebiliyor.
9. Hizmet fiyatı/süresi düzenlenebiliyor.
10. Galeriye görsel eklenip public tarafta görüntüleniyor.
11. Site içerikleri güncelleniyor.
12. İletişim mesajı kaydediliyor.
13. Form validation çalışıyor.
14. Production build başarılı.

---

# 17. GELİŞTİRME AŞAMALARI

## Aşama 1 — Bilgisayar ve ortam kontrolü
- Node.js
- npm
- Git
- IDE
- Gerekli ortam değişkenleri
- Supabase hesabı gereksinimi

Kurulum raporu çıkar. Eksikleri sırayla kur. Doğrula.

## Aşama 2 — Next.js başlangıç projesi
- Next.js
- TypeScript
- App Router
- Tailwind
- ESLint
- npm
- src directory
- Import alias

Localhost üzerinde çalıştığını doğrula.

## Aşama 3 — Design system
- Renkler
- Font
- Typography
- Button
- Card
- Form controls
- Layout
- Responsive
- Navigation

## Aşama 4 — Public website
- Ana sayfa
- Hizmetler
- Galeri
- Hakkımızda
- İletişim
- Konum
- Footer

## Aşama 5 — Supabase
- Project setup
- Database
- Migrations
- Schema
- RLS
- Storage
- Auth
- Server/client connection

## Aşama 6 — Admin panel
- Login
- Protected layout
- Dashboard
- Randevular
- Hizmetler
- Galeri
- Site içerikleri
- Mesajlar
- Ayarlar

## Aşama 7 — Randevu sistemi
- Hizmet seçimi
- Tarih seçimi
- Slot hesaplama
- Müşteri formu
- Server validation
- Conflict protection
- Database kayıt
- Admin randevu yönetimi

## Aşama 8 — QA
- Responsive
- Validation
- Security
- RLS
- Appointment conflicts
- Error states
- Build
- Production test

## Aşama 9 — Deploy
- Vercel
- Environment variables
- Supabase production
- Domain
- SSL
- Final test

---

# 18. SONRADAN EKLENECEK ÖZELLİKLER

MVP tamamlanmadan bunlara başlama:

- SMS
- WhatsApp otomatik bildirim
- E-posta bildirim
- Online ödeme
- Kapora
- Birden fazla berber/personel
- Personel takvimi
- Müşteri geçmişi
- Sadakat sistemi
- Kampanya
- Kupon
- Google Calendar
- Analytics
- Müşterinin randevu iptal/değiştirme linki

---

# 19. ANTIGRAVITY İLK PROMPTU

Bu dokümanı proje ana kuralları olarak kabul et ve baştan sona incele.

İlk olarak kod yazmaya başlama.

### İlk görevlerin:

1. Bilgisayarımda Node.js, npm, Git ve gerekli geliştirme araçlarını kontrol et.
2. Kurulu programların sürümlerini raporla.
3. Eksik kurulumları tespit et.
4. Her yazılımın ne işe yaradığını kısaca açıkla.
5. Eksik yazılımların kurulumu için beni adım adım yönlendir.
6. Kurulumları doğrula.
7. Kullanacağımız teknoloji stack'ini ve bunların projede nasıl çalışacağını özetle.
8. Projenin aşamalı geliştirme planını çıkar.
9. Kurulum ve ortam doğrulaması tamamlandıktan sonra Next.js projesini oluştur.

Kurulum sırasında:
- Gereksiz program kurma.
- Var olan kurulumları tekrar etme.
- Sistem ayarlarını değiştirmeden önce açıkla.
- Secret bilgileri isteme veya kaynak koda yazma.
- Büyük ve geri alınması zor işlemlerden önce onay al.

Geliştirme boyunca:
- Her aşamada çalışan kod üret.
- Test etmeden tamamlandı deme.
- Hataları çöz.
- Dosya yapısını temiz tut.
- Gereksiz paketlerden kaçın.
- UI/UX kalitesini yüksek tut.
- Mobil uyumluluğu sürekli kontrol et.
- Her aşamanın sonunda yapılan işleri, dosyaları, testleri ve sonraki adımı özetle.

Hedefimiz; gerçek bir berber işletmesinin kullanabileceği, premium tasarımlı, mobil uyumlu, güvenli, performanslı, yönetilebilir ve online randevu sistemi çalışan profesyonel bir web uygulaması geliştirmek.
