# Tepsi – klasör sürümü

Bu klasörün **tamamı** GitHub deposunun ana dizinine yüklenir (eski tek `index.html` yerine).

    index.html            ana sayfa (küçük)
    sw.js                 önbellek: oyun ikinci açılışta internetsiz ve hızlı açılır
    manifest.webmanifest  "Ana ekrana ekle" için uygulama bilgisi ve simge
    js/oyun.js            oyunun kodu (değişikliklerin çoğu burada yapılır)
    js/sorular.js         soru havuzu
    js/sorular-ek.js      ek soru havuzu
    js/three.min.js       3B motoru (değiştirme)
    js/sehir-liman.js     Mavi Liman sahil şehri (yalnızca o şehre girilince yüklenir)
    gorseller/soru/       soru ve alet atlası fotoğrafları (gerektikçe yüklenir)
    gorseller/oyun/       arsa ve inşaat çizimleri

## Kendin değişiklik yaparsan sürümü 3 yerde artır
1. `index.html` en üstteki `<meta name="tepsi-build" content="...">`
2. `index.html` içindeki `?v=...` ekleri (4 adet `<script src="js/...?v=...">`)
3. `sw.js` içindeki `const VER = "...";` ve CORE listesindeki `?v=...` ekleri
Üçü aynı olmalı (ör. 06.12-K20). Öğrencilerin oyunu yeni sürümü buna bakarak indirir.

## Şubeler (Mavi Liman)
- Şube kuralları ve kazanımlar `js/oyun.js` içinde `const CITIES=` satırında (seviye, inşaat, itibar, jeton).
- Yabancı hasta oranı ve ödemesi `const FT=` ve `FRATE` satırlarında.
- Şube özeti Firebase'e `snap.br` içinde gider; kurallarda değişiklik gerekmez.
- Yeni bir şehir eklemek: `CITIES` listesine kayıt + `js/sehir-ADI.js` dosyası (sehir-liman.js örnek alınır).
