<p align="center">
  <img src="gorseller/kapak.jpg" alt="Tokat City" width="100%">
</p>

<p align="center">
  <b>Gerçek Tokat haritasında geçen, tarayıcıda çalışan serbest sürüş, drift ve yarış oyunu.</b><br>
  Arabayken gerçekçi, dönüşünce fantastik.
</p>

<p align="center">
  <a href="#nasıl-oynanır">Nasıl oynanır</a> ·
  <a href="#garaj">Garaj</a> ·
  <a href="#şehir">Şehir</a> ·
  <a href="#tuşlar">Tuşlar</a> ·
  <a href="#veri-ve-lisanslar">Lisanslar</a>
</p>

---

## Dört araba, dört dönüşüm

`F` tuşuna bas, gerisini izle.

<p align="center">
  <img src="gorseller/donusum-raptor.webp" alt="VW Jetta çevre yolunda F-22 Raptor'a dönüşüp havalanıyor" width="100%">
</p>

<table>
  <tr>
    <td width="50%"><img src="gorseller/raptor_kale.jpg" alt="F-22 Raptor, Tokat Kalesi'ne doğru uçarken"></td>
    <td width="50%"><img src="gorseller/donusum-sahin.webp" alt="Tofaş Şahin yağmurda uçan şahine dönüşüyor"></td>
  </tr>
  <tr>
    <td align="center"><b>F-22 Raptor</b>, Tokat Kalesi'ne doğru</td>
    <td align="center"><b>Tofaş Şahin</b> kanatlanıyor</td>
  </tr>
</table>

## Garaj

<table>
  <tr>
    <td width="50%"><img src="gorseller/teker.jpg" alt="Nissan 350Z drift yaparken lastik dumanı"></td>
    <td width="50%"><img src="gorseller/robot.jpg" alt="350Z'nin robotu gece şehrin üzerinde"></td>
  </tr>
  <tr><td colspan="2" align="center"><b>Nissan 350Z</b>: arkadan itişli drift arabası. Robota dönüşür.</td></tr>
  <tr>
    <td><img src="gorseller/jetta.jpg" alt="VW Jetta GLI gece ıslak bulvarda"></td>
    <td><img src="gorseller/raptor_gece.jpg" alt="F-22 Raptor gece Tokat üzerinde"></td>
  </tr>
  <tr><td colspan="2" align="center"><b>VW Jetta GLI</b>: oyunun en hızlısı. F-22 Raptor'a dönüşür.</td></tr>
  <tr>
    <td><img src="gorseller/sahin.jpg" alt="Uçan şahin gece Yeşilırmak üzerinde"></td>
    <td><img src="gorseller/peri.jpg" alt="Peri gece Yeşilırmak kıyısında"></td>
  </tr>
  <tr>
    <td align="center"><b>Tofaş Şahin</b> uçan şahine dönüşür.</td>
    <td align="center"><b>Mercedes CLA 45 S</b> periye dönüşür.</td>
  </tr>
</table>

## Drift ve yarış

<p align="center">
  <img src="gorseller/drift.jpg" alt="350Z, Ahi Evleri drift pistinde" width="100%">
</p>

- **Ahi Evleri drift pisti:** şehir manzarasına karşı tur at, puan topla.
- **Çevre yolu:** rakiplerle yüksek hızda yarış.
- **Üniversite kampüsü:** 3,1 kilometrelik tur pisti.

<p align="center">
  <img src="gorseller/yaris.jpg" alt="Çevre yolunda yağmurlu gece yarışı" width="100%">
</p>

## Şehir

<p align="center">
  <img src="gorseller/kale.jpg" alt="Tokat Kalesi ve şehir, kuş bakışı" width="100%">
</p>

Sokaklar, binalar ve arazi gerçek harita ve yükseklik verisinden geliyor. Tokat Kalesi, Taşhan, Hıdırlık Köprüsü, Cumhuriyet Meydanı, Sulusokak, Yeşilırmak kıyısı ve daha fazlası oyunda. Boş kalan bazı arsalardaki evler ve görüntüsü bulunamayan cepheler ise tahminle tamamlandı.

- Gündüz ve gece, hafif yağmur, yağmur ve şimşekli fırtına
- Şehir trafiği, sarı ve mavi belediye otobüsleri, yürüyen insanlar, sırayla yanan trafik lambaları
- Islak asfaltta yansıma, lastik dumanı, hareket bulanıklığı

<p align="center">
  <img src="gorseller/raptor.jpg" alt="F-22 Raptor kırmızı beyaz dumanla Tokat üzerinde" width="100%">
</p>

## Nasıl oynanır

1. Bu sayfada **Code > Download ZIP** ile oyunu indir ve klasöre çıkar.
2. **Windows:** `baslat.bat` dosyasına çift tıkla. Oyun tarayıcıda açılır.
3. **Diğer sistemler:** klasörde `python3 -m http.server 8350` çalıştır, sonra `http://localhost:8350` adresini aç.

`index.html` dosyasına doğrudan çift tıklamak yetmez, tarayıcı harita dosyalarını o şekilde yükletmez.

## Tuşlar

| Tuş | Arabada | F-22'de |
|---|---|---|
| `W` `S` `A` `D` | gaz, fren, direksiyon | gaz, yavaşla, dön |
| `Boşluk` | el freni | kalkış, yüksel |
| `Shift` | NOS | art yakıcı |
| `X` | | alçal, `S` ile birlikte iniş |
| `Q` `E` | vites | fıçı tonosu |
| `T` | drift modu | kırmızı beyaz duman |
| `G` | otomatik vites | kobra |
| `R` | yola geri koy | ışık fişeği |
| `V` | araba değiştir | |
| `F` | dönüş | arabaya dön |
| `Y` | yarışlar | |
| `C` | kamera | kamera, kokpit |
| `N` `K` `M` `H` | gece, hava, ses, tuş listesi | aynı |

<details>
<summary><b>Geliştirenler için klasörler</b></summary>

- `index.html`: oyunun birleştirilmiş hali, elle değiştirme.
- `kaynak/`: oyunun kodu. Değiştirdikten sonra `python paketle.py` çalıştır.
- `tokat*.bin`, `canli.bin`, `zemin.jpg`, `uzak.jpg`, `mini.png`: harita, araç ve doku verisi.
- `gorseller/`: bu sayfadaki görseller.
- `three/`: three.js 0.170.0.

</details>

## Veri ve lisanslar

- Harita: © OpenStreetMap katkıcıları (ODbL), Overture Maps, Microsoft, TomTom.
- Yükseklik: Copernicus DEM © DLR, Airbus.
- Uydu dokusu: Copernicus Sentinel verisi (2025), değiştirilmiş.
- Trafik arabaları: kayquer (CC0). İnsanlar: Quaternius (CC0).
- three.js: MIT, `three/LICENSE`.

Sayfadaki görseller oyunun kendi motoruyla, tanıtım için kurulmuş sahnelerde çekildi.

Araba ve uçak adları sahiplerinin markalarıdır. Oyunun bu markalarla bir bağı yoktur.
