# Air Monitor kártya

A lakás levegőjének mért adatai egy Home Assistant-kártyán: minden érzékelőhöz színes skála és minősítés tartozik. A kártya és a szerkesztője alapból magyar. [English](README.md)

![A kártya teljes és tömör nézetben](example/hero-hu.png)

A képek mintaadatokkal készültek.

## Mit tud

- 17 előre beállított mérés: hőmérséklet, páratartalom, zaj, PM1, PM2,5, PM4, PM10, AQI, szén-monoxid, CO2, VOC, TVOC, a Sensirion VOC- és NOx-indexe, formaldehid, radon és légnyomás.
- Választható értékelési skála beltérre és kültérre, alapból a magyar beltéri ajánlás szerint.
- A Sensirion-szenzorokat új kártya hozzáadásakor magától megkeresi és beilleszti.
- Annyi helyet foglal, amennyit a látható szenzorok igényelnek.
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
| `display.name_font_size` | – | A nevek betűmérete, például `0.8em` |
| `display.name_font_weight` | – | A nevek betűvastagsága |
| `colors.*` | – | A kártya színei, lásd [Színek](#színek) |

### Sensirion-szenzorok

Amikor hozzáadod a kártyát egy irányítópulthoz, megkeresi a Sensirion-entitásokat, és a megfelelő méréshez teszi őket. Azt az entitást veszi figyelembe, amelynek az azonosítójában, a nevében, az integrációjában, illetve az eszköze nevében vagy gyártójában szerepel a „sensirion” szó.

- **Felismert mérések:** hőmérséklet, páratartalom, CO2, PM1, PM2,5, PM4, PM10, VOC- és NOx-index, VOC, TVOC és formaldehid, angol vagy magyar név alapján is.
- **Több azonos mérés:** mindegyik bekerül, a saját nevén.
- **Kimarad:** az akkumulátor, a jelerősség és a diagnosztikai entitások.
- **Ha nincs Sensirion-szenzor:** a kártya legfeljebb három más levegőszenzorral indul.
- **Meglévő kártya:** ezt a keresés soha nem módosítja.

A VOC- és a NOx-index nem koncentráció. Az elmúlt 24 óra átlagához viszonyít ugyanabban a helyiségben: a VOC-nál 100, a NOx-nál 1 a szokásos érték. A Sensirion nem ad hozzájuk sávokat, a kártya az [Atmotube](https://support.atmotube.com/en/articles/10450324-sensor-thresholds) határait használja.

### Beltéri és kültéri skálák

A skálát az `air_quality_standard` beállítás vagy a szerkesztő választja ki. A használt skála neve a mérések alatt olvasható.

| Érték | Hová | Forrás |
|---|---|---|
| `hu_indoor` | Beltér | Az [NNGYK](https://nngyk.gov.hu/hu/levego/belteri-levego.html) magyar irányértékei, 2024 |
| `hu_outdoor` | Kültér | [Magyar levegőminőségi index](https://legszennyezettseg.met.hu/levegominoseg/informacio/aq-index-tajekoztato) |
| `eu_outdoor` | Kültér | [Európai levegőminőségi index](https://airindex.eea.europa.eu/AQI/index.html) |
| `who` | Mindkettő | A WHO 24 órás értékei a szálló porra, az AQI-hoz az amerikai index |

A sávok határai:

| Mérés | `hu_indoor` | `hu_outdoor` | `eu_outdoor` | `who` |
|---|---|---|---|---|
| PM2,5, PM1, PM4 (µg/m³) | 10 / 37,5 | 10 / 20 / 25 / 50 | 5 / 15 / 50 / 90 | 15 / 37,5 / 50 / 75 |
| PM10 (µg/m³) | 20 / 75 | 20 / 40 / 50 / 100 | 15 / 45 / 120 / 195 | 45 / 75 / 100 / 150 |
| AQI | 51 / 101 / 151 / 201 | 51 / 101 / 151 / 201 | 20 / 40 / 60 / 80 | 51 / 101 / 151 / 201 |
| CO2 (ppm) | 1200 / 1500 | 500 / 800 / 1000 / 2000 | ugyanaz | ugyanaz |
| Formaldehid (µg/m³) | 30 / 100 | 10 / 30 / 50 / 100 | ugyanaz | ugyanaz |
| Ideális páratartalom (%) | 30–55 | 40–60 | ugyanaz | ugyanaz |

- **A beltéri skála háromszínű:** „Megfelelő”, „Irányérték felett” és „Beavatkozási szint felett”. Az értékek ajánlások, nem kötelező határértékek, és hivatalos magyar beltéri index nincs.
- **Az értékek átlagokra vonatkoznak:** a CO2 beavatkozási szintje egy, a szálló poré 24 órára, a formaldehidé egy hétre. Egyetlen mérés csak tájékoztat.
- **A kültéri indexek hat kategóriásak:** a kártya ötödik sávja a két legrosszabbat fedi le.
- **A többi mérés** minden skálán ugyanazokat a határokat használja, ezeket az [angol leírás](README.md#sensors-17-presets) sorolja fel.
- **Szén-monoxid:** mindig a WHO-skálát követi (6 / 9 / 30 / 87 ppm). Az NNGYK beavatkozási értéke szigorúbb, 4 mg/m³, vagyis körülbelül 3,5 ppm. A kártya nem helyettesíti a CO-riasztót.

### Szenzoronkénti beállítások

Saját határértékkel vagy célértékkel bármelyik mérésnél felülírhatod a skálát:

```yaml
sensors:
  co2:
    entity: sensor.nappali_co2
    limits: [800, 1200]       # két határ: zöld, sárga, piros
  pm25:
    entity: sensor.nappali_pm25
    limits: [5, 10, 20, 40]   # négy határ: öt sáv
  temperature:
    entity: sensor.nappali_homerseklet
    setpoint: 22              # célérték, körülötte a sávok
    step: 1                   # egy sáv szélessége
```

| Kulcs | Jelentés |
|---|---|
| `entity` | **Kötelező.** A megjelenített entitás |
| `attribute` | Az állapot helyett ezt az attribútumot olvassa |
| `name`, `unit` | Saját név és mértékegység |
| `icon`, `image_url` | Saját ikon vagy kép; `icon: hide` esetén nincs ikon |
| `limits`, `direction` | Két vagy négy határ. Az irány `lower_is_better` (alapérték) vagy `higher_is_better` |
| `setpoint`, `step`, `step_low`, `step_high` | Célérték és a sávok szélessége, lefelé és felfelé külön is |
| `mode` | `centric` (középen az ideális) vagy `heatflow` (hidegtől melegig) |
| `min`, `max` | Számként a sáv két vége, entitásként jelölő a sávon |
| `min_limit` | A sávon látható legkisebb érték |
| `setpoint_entity`, `min_limit_entity` | A célérték, illetve az alsó korlát entitásból |
| `status_entity`, `battery_entity` | A szenzor saját állapota és akkumulátora |
| `availability_entity` | Kikapcsolt állapota kiszürkíti a sort |
| `derivative_entity`, `derivative_scale` | Trendnyíl egy derivált segédből, és a nyilankénti meredekség |
| `last_updated_entity`, `last_updated_attribute` | Honnan származik a mérés ideje |

**Több szenzor ugyanahhoz a méréshez:** adj meg listát, mindegyikhez külön névvel. A második elemet YAML-ban kell felvenni, utána a szerkesztőben is módosítható.

```yaml
sensors:
  temperature:
    - entity: sensor.nappali_homerseklet
      name: Nappali
    - entity: sensor.halo_homerseklet
      name: Háló
```

### Színek

```yaml
colors:
  normal: "#00b894"
  warn: "#e17055"
```

| Kulcs | Alapérték | Mire való |
|---|---|---|
| `normal` | `#00b894` | Ideális vagy legjobb sáv |
| `fair` | `#7ec181` | Négy határnál a második sáv |
| `low` | `#fdcb6e` | Enyhe eltérés, határértékeknél a középső sáv |
| `warn` | `#e17055` | Nagy eltérés, a beltéri skálán a beavatkozási szint felett |
| `hazardous` | `#8e44ad` | Négy határnál a legrosszabb sáv |
| `cool` | `#00BFFF` | A `heatflow` skála hideg vége |
| `marker` | `#000000` | Az aktuális érték jelölője |
| `hi_low` | `#00000099` | A `min` és `max` entitások jelölője |

### Méret az irányítópulton

Szakaszos (sections) nézetben a kártya a szakasz teljes szélességét kitölti, a magassága pedig a szenzorok számához igazodik: szenzoronként körülbelül 90, tömör nézetben 40 képpont. Saját méretet a szerkesztő Elrendezés lapján vagy YAML-ban adhatsz meg:

```yaml
grid_options:
  columns: 6    # fél szakasz, ennél keskenyebb nem lehet
  # rows: 5     # rögzíti a magasságot; automatikus magassághoz hagyd el
```

## Hibaelhárítás

- **„Custom element doesn't exist: air-monitor-card”:** töltsd újra az oldalt Ctrl+F5-tel, telefonon pedig ürítsd a felület gyorsítótárát.
- **Korábban `custom:air-quality-card` volt a típus?** Írd át erre: `custom:air-monitor-card`. A többi beállítás változatlan.
- **Üres hely marad a kártya alatt?** A 0.1.2-es verziótól a kártya csak annyi helyet foglal, amennyit a látható szenzorok igényelnek. Ha frissítés után is marad üres hely, a kártyához fix magasság van elmentve: töröld a YAML-ban a `grid_options` alatti `rows` sort, vagy a szerkesztő Elrendezés lapján kapcsold be az automatikus magasságot.
- **Szürke a sor, és „Nem elérhető” vagy gondolatjel látszik?** Az entitásnak nincs olvasható értéke. Nézd meg az állapotát a Fejlesztői eszközök → Állapotok lapon.
- **Túl szigorú vagy túl enyhe a minősítés?** Válassz másik [skálát](#beltéri-és-kültéri-skálák), vagy adj meg saját [határokat](#szenzoronkénti-beállítások).
- **Nem találta meg a Sensirion-szenzort?** A keresés csak a kártya hozzáadásakor fut le. Meglévő kártyához a szerkesztőben veheted fel.
- **Angol maradt a kártya?** A beállításában `language: en` szerepel. Töröld, vagy írd át `hu`-ra.
- Más hibát [itt jelezhetsz](https://github.com/LouiS22/ha-air-monitor-card/issues).

## További leírások

- [Változások](CHANGELOG.md)
- [A mérések részletesen](docs/sensors.md) (angol)
- [Sablonszenzorok automatizálásokhoz](docs/recipes.md) (angol)
- [Példák képekkel](example/screenshots.md) (angol)
- [Megjelenés módosítása card-moddal](README.md#styling) (angol)

## Eredet és licenc

A kártya a [wilsto/air-quality-card](https://github.com/wilsto/air-quality-card) továbbfejlesztett változata. Licenc: [MIT](LICENSE).
