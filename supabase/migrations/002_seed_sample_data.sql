-- ============================================================================
-- Optional Initial Services Seed (Run once in Supabase SQL Editor)
-- ============================================================================
INSERT INTO public.services (name, description, price, duration_minutes, is_active, sort_order)
SELECT * FROM (
  VALUES
    ('Klasik & Modern Saç Kesimi', 'Yüz şeklinize uygun danışmanlık, makas ve makine kesimi, yıkama ve fön ile şekillendirme.', 550.00, 45, true, 1),
    ('Sakal Tasarımı & Sıcak Havlu', 'Ustura ile net hatlar, sıcak havlu kompresi, sakal yağı ve nemlendirici bakım.', 350.00, 30, true, 2),
    ('Saç & Sakal Komple Bakım', 'Saç kesimi, sakal tasarımı, sıcak havlu ritüeli, saç yıkama ve stil bitirişi.', 800.00, 60, true, 3),
    ('Geleneksel Ustura Tıraşı', 'Çift sıcak havlu, zengin köpük, geleneksel ustura tıraşı ve yatıştırıcı losyon.', 400.00, 30, true, 4),
    ('Çocuk Saç Kesimi', '12 yaş altı misafirlerimiz için özenli ve konforlu saç kesimi.', 400.00, 30, true, 5),
    ('Cilt & Buhar Bakımı', 'Siyah nokta temizliği, buhar terapisi, kil maskesi ve canlandırıcı tonik.', 450.00, 30, true, 6)
) AS v(name, description, price, duration_minutes, is_active, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.services LIMIT 1);
