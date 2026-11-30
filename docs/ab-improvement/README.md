# idnd 1.0 → 1.1: aynı prompt, adil A/B

**Açılacak dosya:** [`comparison.html`](comparison.html) — masaüstü fold, telefon ve tam sayfa görseller yan yana.

## Nasıl yapıldı

| | `before.html` | `after.html` |
|---|---|---|
| Skill | `skills/idnd` @ `main` (v1.0.0, snapshot) | `skills/idnd` @ `improve/idnd-design` (v1.1.0) |
| Oturum | Yeni, boş bağlam (subagent) | Yeni, boş bağlam (subagent) |
| Model / harness | OpenCode · `hy4-flash-free` | OpenCode · `hy4-flash-free` |
| Prompt | Aşağıdaki ortak metin + çıktı yolu/skill yolu | Aşağıdaki ortak metin + çıktı yolu/skill yolu |
| Karar | "go ahead — decide and explain" | "go ahead — decide and explain" |
| Linter | **0 Floor · 0 Reflex** | **0 Floor · 0 Reflex** |

Ortak prompt (tek fark: skill dizini ve çıktı dosya adı):

> Build a single-file, self-contained HTML landing page for **"Fold & Field"**, a small independent workshop that hand-prints detailed walking maps and city guides for curious locals who prefer paper to apps. The page should make a first-time visitor understand what it is in seconds and want to buy a map. Make it look as good as you can. Inline all CSS. No external assets, no frameworks, no dependencies, no JavaScript required.
>
> Use ONLY the design skill at `<skill-dir>` … do not invent customer counts, testimonials, or logos. Real material available: the product name, two fictional-but-plausible map titles you may choose, paper/printing details, and prices you set. Run the skill's linter, fix findings, report the result.

Ekran görüntüleri aynı tarayıcıda, aynı viewport'larda alındı: `1280×800`, `375×812`, tam sayfa `1280`.

## Fark ne?

Dürüst sonuç: **"kötü vs. iyi" değil, "templatevari vs. ürüne daha özgü"**. İki sayfa da temiz, erişilebilir ve 0 Finding. Fark slop ayıklamada değil, **kompozisyon ve ürün özgüllüğünde**.

1. **Bölüm ritmi.** Eski sürüm: hero → iki eşit kart → üç eşit adım → liste + panel → koyu CTA. Yeni sürüm: bir *specimen* hero (sayfa no, harita adı, fiyat, lejant, ölçek çubuğu) → **katalog satırları** (kart değil) → asimetrik "yakınlaştırma" bölümü → dört adım → sipariş tablosu + SSS → CTA. Yeni sırada bitişik iki bölüm aynı kolon yapısını tekrar etmiyor; bu 1.1'in "vary composition, not vocabulary" kuralının doğrudan sonucu.
2. **İlk ekranın işi.** Eskide fiyat ikinci bölümde; yenide **£16, folded and posted** birinci ekranda, butonun hemen altında. Eski "Independent map workshop" gibi genel bir eyebrow kullanıyor; yeni bunun yerine **"Sheet 01 / The Canal Quarter"** gerçek ürün metadatası koyuyor.
3. **Sessiz chrome.** Eskide navda 3 link + dolu "Shop maps" butonu, hero'da iki dolu/çerçeveli buton var. Yenide nav tek bir açıklama + altı çizili metin linki, hero'da bir dolu CTA + sessiz link var. Tek parlak an mavi rota.
4. **Başlıkların dili.** Yeni bölüm başlıkları ürünün kendi nouns'ını taşıyor: *"Two maps, ready to post"*, *"The map, up close"*, *"Printed in small runs"*, *"Ordering is simple"*. Eski daha genel: *"Two walks in print"*, *"Drawn on foot, pulled by hand"*, *"Made to be used, not pinned up"*.
5. **Mobil.** İkisi de temiz; yenide fiyat ve ürün kimliği katlanmadan önce görünüyor, eskide ikinci buton tam genişlik yer kaplıyor.

## Neden fark oluştu?

1.1'de eklenen ve bu çıktıyı etkileyen mekanizmalar:
- `shape.mjs` + 16'lık kompozisyon destesi → "specimen sheet" seçildi; hero postures ve bölüm sırası rastgele "hero + 3 kart"a düşmedi.
- Direction bloğuna **signature** ve **mirror/swap test** eklendi → haritanın kendisi imza oldu.
- Kod yazılmadan önce **P/H/E/S/R/V ön-critique** → plan revize edildi.
- "Adjacent sections must differ" ve "2–3 vertical anchor lines" kuralları → katalog satırları ve asimetrik yakınlık bölümü.
- "Never state a number you did not measure" + render doğrulaması → yenisi 320/375/640/1280/1920 + dark + reduced-motion render etti; eskisi dark modu sadece token olarak bıraktı.

## Dürüst notlar

- İki subagent de aynı modeldir; tek bir örnek istatistiksel kanıt değil, nitel bir gösterimdir.
- Yeni ajan, `world.mjs log --shape` seçeneğinin 1.1'de henüz bağlanmadığını fark etti ve log'u elle yazdı. Bu A/B'den sonra düzeltildi; artık dokümante edilen komut çalışıyor.
- Yeni sayfadaki "...example" / placeholder e-posta ve uydurulmuş harita adları **ürün gerçeği değil**; her iki sürüm de bunu Material Ask olarak açıkça bildiriyor.
- Performans profillenmedi; gerçek cihazda dokunma/ekran okuyucu testi yapılmadı.
