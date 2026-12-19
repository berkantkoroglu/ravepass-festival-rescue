# RavePass · Türkçe hızlı başlangıç

[Canlı oyunu aç](https://berkantkoroglu.github.io/ravepass-festival-rescue/) · [Proje ana sayfası](../README.md)

Festivalde tarayıcılar çöktü. 8.000 kişi 75 dakika bekledi. Test ekibinin hangi uyarıyı kaçırdığını bulmak ve bir sonraki festival için iki iyileştirme seçmek senin görevin.

## Oyuna giriş

1. **Enter Festival** ile meydana gir. Sarı işaretin altındaki karakter sensin.
2. **WASD** veya yön tuşlarıyla sol üstteki yeşil kulaklıklı Pulse sahnesine yürü. **E · Enter Pulse** çıktığında **E** tuşuna bas.
3. Salonun ortasındaki **DJ Pulse**’a yaklaş. **E · Start pre-test** çıktığında tekrar **E** tuşuna bas.
4. Fareyle veya dokunarak oynuyorsan önce binayı, sonra içerideki DJ’i seç. Sahne ışıkları otomatik olarak yanar ve açık kalır. İstersen sahne çalışanıyla konuş veya **Exit** ile meydana dön.

![DJ Pulse](images/pulse.jpg)

**Esc** açık pencereyi kapatır. Görev içindeyken salona, salondayken meydana döner. **Map** doğrudan meydana çıkar. Yanıtlar için yazı yazman gerekmez.

## Görevler

**Enter Festival** varsayılan olarak sınıf turunu açar. Sınıf turunda ve uzun sürümde süre sınırı yoktur. İki modda da kendi hızında ilerleyebilirsin. Üçer soruluk ön ve son test, üç kanıt eşleştirmesi, bir görüşme kararı, iki hedef puanlaması, bir birleştirme sorusu ve bir iyileştirme görevi vardır. Oyun puanı 120 üzerinden hesaplanır.

Sağ üstteki **Full case** düğmesiyle uzun sürüme geçebilirsin. Burada sekizer soruluk ön ve son test ile 290 puanlık tam görev seti korunur. İki modun ilerleme kayıtları ayrıdır. İki modda da yazılı yanıt istenmez.

Pulse ön testinden sonra Lotus’ta sınıf turunda üç, uzun turda sekiz kaydı aç. Sonraki beş sahneyi dilediğin sırayla gez. Solar’da kanıtları sınıflandır, Glacier’da görüşmeyi doğrula, Ember’da hedefleri puanla ve Canopy’de puanları birleştir. Orbit’te iki değişiklik seç ve giriş kuyruğunu yeniden canlandır. Encore son test ve sonuç raporunu açar.

TMMi, test sürecinde hangi hedef ve uygulamaları arayacağını gösterir. TAMAR, kanıtın bir kararı destekleyip desteklemediğini değerlendirirken ve puanları birleştirirken yol gösterir.

## Sınıfta kullanım

- Sunumda DJ Nova’nın **Quick demo** seçeneğiyle kısa bir örnek yapabilirsin. Bir uyarının kayda geçmesi ile problemin çözüldüğünün doğrulanması arasındaki farkı tartışın.
- Gerçek bir pilotta **Full case** seçeneğini kullanın ve önce ön testi tamamlayın. Otomatik test ve sunum skorları pilot verisi sayılmaz.
- Sonunda **Copy summary** veya **Save text file** ile anonim özeti kaydet. Ortak bilgisayarda sonraki kişi için menüden **Start over** seçeneğini kullan.
- İlerleme tarayıcıya özeldir. Çevrimdışı sürümden canlı siteye kendiliğinden taşınmaz.

## GitHub'a gönderme

GitHub'da boş bir depo oluştur. Yeni depoya README, lisans veya .gitignore ekleme. Hazır yerel depodaki terminalde aşağıdaki komutları kendi depo adresinle çalıştır.

```sh
git remote add origin https://github.com/KULLANICI/DEPO.git
git push -u origin main
```

Kaynak ZIP arşivinde Git geçmişi bulunmaz. Arşivi kullanıyorsan önce çıkar, proje klasöründe `git init -b main`, `git add .` ve `git commit -m "Initial release"` komutlarını çalıştır.

GitHub Pages'i kullanmak için **Settings → Pages → Build and deployment** altında **GitHub Actions** seç. Gerekirse **Actions → Publish RavePass → Run workflow** seçeneğiyle ilk yayını başlat. Sonraki `main` gönderimleri Pages sürümünü günceller.
