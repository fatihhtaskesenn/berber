# Atölye Berber — Web Uygulaması & Online Randevu Sistemi

Next.js (App Router), TypeScript, Tailwind CSS ve Supabase ile geliştirilmiş berber işletmesi web sitesi, online randevu sistemi ve yönetim paneli.

## Kurulum

1. Bağımlılıkları yükleyin:

```bash
npm install
```

2. Ortam değişkenlerini ayarlayın:

`.env.example` dosyasını `.env.local` olarak kopyalayıp Supabase proje bilgilerinizi girin:

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJE-ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
```

3. Supabase Veritabanı Kurulumu:

- Supabase Dashboard -> **SQL Editor** bölümünü açın.
- `supabase/migrations/001_initial_schema.sql` dosyasının içeriğini çalıştırın.
- İsteğe bağlı örnek hizmetler için `supabase/migrations/002_seed_sample_data.sql` dosyasını çalıştırın.

4. Admin Kullanıcısı Oluşturma:

- Supabase Dashboard -> **Authentication -> Users** üzerinden bir kullanıcı oluşturun.
- SQL Editor'da ilgili kullanıcının `profiles` kaydını `admin` yapın:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE id = 'KULLANICI_UUID';
```

5. Geliştirme sunucusunu başlatın:

```bash
npm run dev
```

## Doğrulama Komutları

```bash
npm run lint
npx tsc --noEmit
npm run build
```
