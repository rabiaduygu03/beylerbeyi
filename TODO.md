# TODO

## Hedef
Frontend’de görsel yüklenmeyen/boş kalan alanlar için otomatik fallback (logo + product-fallback) eklemek.

## Adımlar
1. `beyerbeyi-b2b/src/components/B2BCampaignSlider.jsx` içinde slider görsellerine `onError` fallback ekle.
2. `beyerbeyi-b2b/src/App.jsx` içinde `<img>` etiketlerine (logo + product görselleri) `onError` ile fallback ekle.
3. İlgili değişiklik sonrası Vite’de sayfayı yenileyip (hard reload) görseli olmayan durumlarda fallback’in tetiklenip tetiklenmediğini kontrol et.

