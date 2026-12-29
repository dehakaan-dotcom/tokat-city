# Tokat City

Gerçek Tokat haritasında geçen, tarayıcıda çalışan serbest sürüş, drift ve yarış oyunu.

## Çalıştırma

- **Windows:** `baslat.bat` dosyasına çift tıkla. Oyun tarayıcıda açılır.
- **Diğer sistemler:** Klasörde `python3 -m http.server 8350` çalıştır, sonra `http://localhost:8350` adresini aç.
- **GitHub Pages:** Depo ayarlarında Pages bölümünden ana dalı ve kök klasörü seç.

`index.html` dosyasına doğrudan çift tıklamak yetmez, tarayıcı harita dosyalarını o şekilde yükletmez.

## Arabalar

| Araba | F ile dönüştüğü |
|---|---|
| Nissan 350Z | Robot |
| Tofaş Şahin | Uçan şahin |
| Mercedes CLA 45 S | Peri |
| VW Jetta GLI | F-22 Raptor |

## Tuşlar

| Tuş | Arabada | F-22'de |
|---|---|---|
| W S A D | gaz, fren, direksiyon | gaz, yavaşla, dön |
| Boşluk | el freni | kalkış, yüksel |
| Shift | NOS | art yakıcı |
| X | | alçal, S ile birlikte iniş |
| Q E | vites | fıçı tonosu |
| T | drift modu | kırmızı beyaz duman |
| G | otomatik vites | kobra |
| R | yola geri koy | ışık fişeği |
| V | araba değiştir | |
| F | dönüş | arabaya dön |
| Y | yarışlar | |
| C | kamera | kamera, kokpit |
| N, K, M, H | gece, hava, ses, tuş listesi | aynı |

## Klasörler

- `index.html`: oyunun birleştirilmiş hali, elle değiştirme.
- `kaynak/`: oyunun kodu. Değiştirdikten sonra `python paketle.py` çalıştır.
- `tokat*.bin`, `canli.bin`, `*.jpg`, `mini.png`: harita, araç ve doku verisi.
- `three/`: three.js 0.170.0.

## Veri ve lisanslar

- Harita: © OpenStreetMap katkıcıları (ODbL), Overture Maps, Microsoft, TomTom.
- Yükseklik: Copernicus DEM © DLR, Airbus.
- Uydu dokusu: Copernicus Sentinel verisi (2025), değiştirilmiş.
- Trafik arabaları: kayquer (CC0). İnsanlar: Quaternius (CC0).
- three.js: MIT, `three/LICENSE`.

Araba ve uçak adları sahiplerinin markalarıdır. Oyunun bu markalarla bir bağı yoktur.
