# Air Monitor kártya

A lakás levegőjének mért adatai egy Home Assistant-kártyán: minden érzékelőhöz színes skála és minősítés tartozik. A kártya és a szerkesztője alapból magyar. [English](README.md)

![A kártya teljes és tömör nézetben](example/hero-hu.png)

A képek mintaadatokkal készültek.

## Mit tud

- 17 előre beállított mérés: hőmérséklet, páratartalom, zaj, PM1, PM2,5, PM4, PM10, AQI, szén-monoxid, CO2, VOC, TVOC, a Sensirion VOC- és NOx-indexe, formaldehid, radon és légnyomás.
- Választható értékelési skála beltérre és kültérre, alapból a magyar beltéri ajánlás szerint.
- Tömör nézet, trendjelzés, villogó figyelmeztetés a legrosszabb sávban.
- Vizuális szerkesztő, és javaslat a kártyaválasztóban Home Assistant 2026.6-tól.
- 17 nyelv.

<!-- ha-marketplace:exclude-start -->
## Telepítés

### Home Assistant 2026.11 vagy újabb (Marketplace)

A HACS a 2026.11-es verziótól Marketplace néven a Home Assistant része.

[![Megnyitás a Home Assistantban](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=LouiS22&repository=ha-air-monitor-card&category=plugin)

Vagy kézzel:

1. **Beállítások → Marketplace → Hozzáadás hivatkozásból**.
2. Hivatkozás: `https://github.com/LouiS22/ha-air-monitor-card`. Ha a típust is kéri, válaszd az **Irányítópult** lehetőséget.
3. Nyisd meg az **Air Monitor Card** oldalát, és telepítsd.
4. Frissítsd a böngészőt, és add hozzá a kártyát egy irányítópulthoz.

### Home Assistant 2026.10 vagy régebbi (HACS)

1. HACS → jobb felső ⋮ → **Custom repositories**.
2. Repository: `https://github.com/LouiS22/ha-air-monitor-card`, Type: **Dashboard** → **Add**.
3. Keresd meg az **Air Monitor Card** kártyát, majd **Download**.
4. Frissítsd a böngészőt, és add hozzá a kártyát egy irányítópulthoz.

### Kézi telepítés

1. Töltsd le a `ha-air-monitor-card.js` fájlt a [legújabb kiadásból](https://github.com/LouiS22/ha-air-monitor-card/releases/latest), és másold a `/config/www/` mappába. Ha a mappát most hoztad létre, indítsd újra a Home Assistantot.
2. **Beállítások → Irányítópultok → ⋮ → Erőforrások**: vedd fel a `/local/ha-air-monitor-card.js` címet **JavaScript-modul** típussal.
3. Frissítsd a böngészőt.
<!-- ha-marketplace:exclude-end -->

## Beállítás

Az érzékelők és a gyakori beállítások a vizuális szerkesztőben is megadhatók:

![A kártya vizuális szerkesztője](resources/editor-hu.png)

YAML-ban:

```yaml
type: custom:air-monitor-card
title: Nappali levegője
sensors:
  temperature:
    entity: sensor.nappali_homerseklet
  co2:
    entity: sensor.nappali_co2
  pm25:
    entity: sensor.nappali_pm25
```

Az érzékelők kulcsai: `temperature`, `humidity`, `noise`, `pm1`, `pm25`, `pm4`, `pm10`, `aqi`, `co`, `co2`, `voc`, `tvoc`, `voc_index`, `nox_index`, `formaldehyde`, `radon`, `pressure`.

| Kulcs | Alapérték | Jelentés |
|---|---|---|
| `title` | – | A kártya címe |
| `air_quality_standard` | `hu_indoor` | Értékelési skála, lásd lent |
| `status_entity` | – | Entitás, amelynek állapota jelvényként látszik a kártya tetején |
| `battery_entity` | – | Az egész eszköz akkumulátora |
| `display.language` | `hu` | A kártya és a szerkesztő nyelve, például `en`; `auto` esetén a Home Assistant nyelve |
| `display.compact` | `false` | Tömör nézet |
| `display.show_names` | `true` | Az érzékelők neve |
| `display.show_icons` | `true` | Ikonok |
| `display.show_units` | `true` | Mértékegységek |
| `display.show_labels` | `true` | Minősítések |
| `display.show_standard` | `true` | A használt skála neve a mérések alatt |
| `display.show_last_updated` | `false` | Az utolsó frissítés ideje |
| `display.gradient` | `true` | Folyamatos színátmenet a sávon |
| `display.blink` | `false` | Villogás a legrosszabb sávban |
| `display.band_fill` | `false` | Tömör nézetben a sor a minősítés színét kapja |

Az érzékelőnként megadható határértékeket, a színeket és a többi beállítást az [angol leírás](README.md#configuration) sorolja fel.

### Beltéri és kültéri skálák

| Érték | Hová | Forrás |
|---|---|---|
| `hu_indoor` | Beltér | Az [NNGYK](https://nngyk.gov.hu/hu/levego/belteri-levego.html) magyar irányértékei, 2024 |
| `hu_outdoor` | Kültér | [Magyar levegőminőségi index](https://legszennyezettseg.met.hu/levegominoseg/informacio/aq-index-tajekoztato) |
| `eu_outdoor` | Kültér | [Európai levegőminőségi index](https://airindex.eea.europa.eu/AQI/index.html) |
| `who` | Mindkettő | A WHO 24 órás értékei a szálló porra, az AQI-hoz az amerikai index |

## Hibaelhárítás

- **„Custom element doesn't exist: air-monitor-card”:** töltsd újra az oldalt Ctrl+F5-tel, telefonon pedig ürítsd a felület gyorsítótárát.
- **Korábban `custom:air-quality-card` volt a típus?** Írd át erre: `custom:air-monitor-card`. A többi beállítás változatlan.
- **Üres hely marad a kártya alatt?** A 0.1.2-es verziótól a kártya csak annyi helyet foglal, amennyit a látható szenzorok igényelnek. Ha frissítés után is marad üres hely, a kártyához fix magasság van elmentve: töröld a YAML-ban a `grid_options` alatti `rows` sort, vagy a szerkesztő Elrendezés lapján kapcsold be az automatikus magasságot.
- Más hibát [itt jelezhetsz](https://github.com/LouiS22/ha-air-monitor-card/issues).

## Változások

Lásd: [CHANGELOG.md](CHANGELOG.md).

## Eredet és licenc

A kártya a [wilsto/air-quality-card](https://github.com/wilsto/air-quality-card) továbbfejlesztett változata. Licenc: [MIT](LICENSE).
