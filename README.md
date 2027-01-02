# Air Monitor Card

[![Marketplace][hacs-shield]][hacs-link] [![Build][build-shield]][build-link]

[Magyar leírás](README.hu.md)

> Visualize the air you breathe: track pollutants, comfort, and health indicators in every room of your home.

![screenshot](example/hero.png)

[See the eight ways to configure this card](example/screenshots.md)

> ### Upgrading from `custom:air-quality-card`? Change the type in your YAML.
>
> ```yaml
> type: custom:air-monitor-card   # was custom:air-quality-card
> ```
>
> Since version 0.1.0 of this repository the card registers `air-monitor-card` only. The old
> `air-quality-card` name is used by several other HACS cards, and a browser
> lets only one of them exist, so keeping it here could stop another card from
> loading. Your sensors and options keep working. Two defaults differ from the
> original card: readings are judged on the
> [Hungarian indoor scale](#indoor-and-outdoor-scales), and the card speaks
> [Hungarian](#languages). Both can be changed.

---

## Why this card?

Indoor air can be **2-5× more polluted** than outdoor air. Most people spend 90% of their time indoors, yet few monitor what they're breathing.

This card monitors up to **17 parameters** from popular sensors like Sensirion, Airthings, Xiaomi, SCD40, and Ikea Vindstyrka.

See at a glance if CO2 is climbing in your bedroom, if VOCs spike after cooking, or if particulate levels are safe for your family.

### What you can do

- Monitor CO2 in bedrooms to **improve sleep quality** (open a window when it climbs)
- Track PM2.5 during **wildfire season** or high pollen days
- Detect VOC spikes from **cleaning products, paint, or new furniture**
- Verify your **ventilation system** (MVHR/HRV) is actually working
- Monitor radon levels in **basements** for long-term health protection

---

## Sensors (17 presets)

Every sensor comes with **preset ideal ranges**: just point to your entity and the card handles the rest. Override any value to match your setup.

### Comfort

*Temperature, humidity, and noise directly affect how comfortable you feel at home.*

![Temperature](resources/temperature.png) ![Humidity](resources/humidity.png) ![Noise Level](resources/noise.png)

| Sensor | Key | Unit | Defaults |
|--------|-----|------|:----------------:|
| Temperature | `temperature` | °C | 21 |
| Humidity | `humidity` | % | 40 |
| Noise Level | `noise` | dB | 35 / 45 / 55 / 65 |

### Particulates

*Fine particles penetrate deep into lungs. PM2.5 is the most health-critical air metric.*

![PM2.5](resources/pm25.png) ![PM10](resources/pm10.png) ![Air Quality Index](resources/aqi.png)

| Sensor | Key | Unit | Defaults |
|--------|-----|------|:----------------:|
| PM1 | `pm1` | µg/m³ | 10 / 37.5 |
| PM2.5 | `pm25` | µg/m³ | 10 / 37.5 |
| PM4 | `pm4` | µg/m³ | 10 / 37.5 |
| PM10 | `pm10` | µg/m³ | 20 / 75 |
| Air Quality Index | `aqi` | AQI | 51 / 101 / 151 / 201 |

Defaults follow the Hungarian indoor guideline, here and for CO2, formaldehyde
and humidity. Pick another scale with
[`air_quality_standard`](#indoor-and-outdoor-scales).

### Gases & Chemicals

*CO2 indicates ventilation quality. VOCs and formaldehyde signal chemical pollution.*

![CO2](resources/co2.png) ![VOC](resources/voc.png) ![TVOC](resources/tvoc.png) ![Formaldehyde](resources/formaldehyde.png) ![Radon](resources/radon.png)

| Sensor | Key | Unit | Defaults |
|--------|-----|------|:----------------:|
| Carbon Monoxide | `co` | ppm | 6 / 9 / 30 / 87 |
| CO2 | `co2` | ppm | 1200 / 1500 |
| VOC | `voc` | ppb | 250 / 500 / 1000 / 2000 |
| TVOC | `tvoc` | µg/m³ | 300 / 1000 / 3000 / 10000 |
| VOC Index (Sensirion) | `voc_index` | – | 200 / 250 / 350 / 400 |
| NOx Index (Sensirion) | `nox_index` | – | 50 / 100 / 300 / 350 |
| Formaldehyde | `formaldehyde` | µg/m³ | 30 / 100 |
| Radon | `radon` | Bq/m³ | 50 / 100 / 150 / 300 |

### Environment

*Atmospheric pressure changes can trigger migraines and affect weather-sensitive people.*

![Atmospheric Pressure](resources/pressure.png)

| Sensor | Key | Unit | Defaults |
|--------|-----|------|:----------------:|
| Atmospheric Pressure | `pressure` | hPa | 1013 |

For detailed explanations of each sensor and why it matters, see [Sensor Details](docs/sensors.md).

Some of the entities this card reads have to be built in Home Assistant first. Ready-made `template` sensors for that are in [Recipes](docs/recipes.md).

---

## Compatible Hardware

Community-tested devices that work with this card:

| Device | Integration | Description |
|--------|-------------|-------------|
| [Amazon Smart Air Quality Monitor](https://www.amazon.com/Introducing-Amazon-Smart-Quality-Monitor/dp/B08W8KS8D3) | None native ([request](https://community.home-assistant.io/t/integrate-amazon-smart-air-quality-monitor/435717)) | PM2.5, VOC, carbon monoxide, temperature, humidity. Alexa only, so the readings have to be bridged in. The card gained its CO preset for it. |
| Airthings Wave Plus / View Plus | Airthings BLE / Cloud | Radon, CO2, VOC, temperature, humidity, pressure. The gold standard for indoor air. |
| Ikea VINDSTYRKA | ZHA / Zigbee2MQTT | Affordable PM2.5 and TVOC sensor. Zigbee connected. |
| Sensirion MyCO2, SHT4x Gadget | Sensirion BLE | CO2, temperature, humidity over Bluetooth. Found by the card on its own. |
| Sensirion SEN5x, SGP4x | ESPHome | PM1 to PM10, VOC and NOx Index. Put "Sensirion" in the device name and the card finds it. |
| SCD40/SCD41 (via ESPHome) | ESPHome | Accurate CO2, temperature, humidity on an ESP32. DIY-friendly. |
| Xiaomi/Aqara Air Quality Monitor | Xiaomi Miot / ZHA | CO2, PM2.5, temperature, humidity. Affordable and widely available. |
| PurpleAir / SDS011 | ESPHome / REST API | Precise PM2.5/PM10 sensors for outdoor or indoor particulate monitoring. |

> Know a device that works? [Open an issue](https://github.com/LouiS22/ha-air-monitor-card/issues) to add it!

---

<!-- ha-marketplace:exclude-start -->
## Installation

### Marketplace (Home Assistant 2026.11 or newer)

[![Open in Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=LouiS22&repository=ha-air-monitor-card&category=plugin)

Or by hand:

1. Go to **Settings → Marketplace → Add from link**
2. Enter `https://github.com/LouiS22/ha-air-monitor-card`. If asked for a type, pick **Dashboard**
3. Open **Air Monitor Card**, install it and reload your browser

### HACS (Home Assistant 2026.10 or older)

1. Open HACS → three-dot menu → **Custom repositories**
2. Add `https://github.com/LouiS22/ha-air-monitor-card` with the type **Dashboard**
3. Download **Air Monitor Card** and reload your browser

### Manual

1. Download `ha-air-monitor-card.js` from the [latest release](https://github.com/LouiS22/ha-air-monitor-card/releases/latest)
2. Copy it to `config/www/`. If you just created the `www` folder, restart Home Assistant
3. Under **Settings → Dashboards → ⋮ → Resources**, add `/local/ha-air-monitor-card.js` as a **JavaScript module**
<!-- ha-marketplace:exclude-end -->

---

## Quick Start

```yaml
type: custom:air-monitor-card
title: "Living Room Air"
sensors:
  temperature:
    entity: sensor.your_temperature_sensor
  co2:
    entity: sensor.your_co2_sensor
  pm25:
    entity: sensor.your_pm25_sensor
```

That's it! The card uses sensible defaults for everything else. Every sensor and the most used options can be set in the visual editor too:

![The visual editor of the card](resources/editor.png)

---

## Configuration

> **One name.** The card type is `custom:air-monitor-card`. The former `custom:air-quality-card` was removed in version 0.1.0 of this repository because other cards use it.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `title` | string | - | Card title |
| `sensors` | object | - | Sensor definitions (see below) |
| `status_entity` | string | - | Entity whose state is shown as a badge at the top of the card |
| `battery_entity` | string | - | One battery for the whole device, shown once beside the status |
| `air_quality_standard` | string | `hu_indoor` | Scale the readings are judged on: `hu_indoor`, `hu_outdoor`, `eu_outdoor` or `who`, see [Indoor and outdoor scales](#indoor-and-outdoor-scales) |
| `display.compact` | boolean | `false` | Compact display mode |
| `display.show_names` | boolean | `true` | Show sensor names |
| `display.show_icons` | boolean | `true` | Show sensor icons |
| `display.show_units` | boolean | `true` | Show units |
| `display.show_labels` | boolean | `true` | Show range labels |
| `display.gradient` | boolean | `true` | Smooth gradient on the bar. `false` paints flat bands cut at the scale's own boundaries. A scale built with `limits` is always painted in flat bands |
| `display.blink` | boolean | `false` | Blink a reading that falls in the worst band of its scale. Honours `prefers-reduced-motion`, which replaces the blink with a static outline |
| `display.band_fill` | boolean | `false` | Compact mode only: fill the reading row with the colour of its band, so severity reads at a glance. The full layout already colours its value bubble. The cost: the fill hides the threshold marks under the label |
| `display.show_standard` | boolean | `true` | Name the scale in use, indoor or outdoor, under the readings |
| `display.show_last_updated` | boolean | `false` | Show last update time |
| `display.name_font_size` | string | - | Font size of the sensor name, e.g. `0.8em` |
| `display.name_font_weight` | string | - | Font weight of the sensor name |
| `display.language` | string | `hu` | Language of the card and of its editor: one of the 17 shipped codes, or `auto` to follow Home Assistant |
| `colors.*` | string | - | Any colour of the palette, see the Colours section |

### Per-sensor overrides

```yaml
sensors:
  temperature:
    entity: sensor.xxx        # required
    name: Custom Name         # override display name
    unit: "°C"                # override unit
    setpoint: 25              # ideal value
    min: 10                   # number = scale bound, string = tracking entity
    max: 40                   # same
    step: 2                   # threshold step for colors
    icon: mdi:thermometer     # MDI icon
    mode: centric             # centric | heatflow
```

Every option a sensor accepts:

| Option | Type | Description |
|--------|------|-------------|
| `entity` | string | **Required.** The entity to read |
| `attribute` | string | Read this attribute instead of the state. Missing attribute reads as unavailable rather than falling back |
| `name` | string | Override the displayed name |
| `unit` | string | Override the unit |
| `icon` | string | MDI icon, or `hide` to show none |
| `image_url` | string | Image instead of an icon |
| `setpoint` | number | The ideal value the bands are built around |
| `step` | number | Width of one band, so how tolerant the scale is |
| `step_low` | number | Band width below the setpoint, when it differs |
| `step_high` | number | Band width above the setpoint |
| `min_limit` | number | Lowest value the bar will show |
| `limits` | number[] | Four explicit boundaries for five bands, or two for three zones (green, yellow, red). Replaces `setpoint` and `step`, which are then ignored. A `setpoint` you write replaces the `limits` of a preset |
| `direction` | string | `lower_is_better` (default) or `higher_is_better`, with `limits` |
| `mode` | string | `centric` or `heatflow`, when no preset decides it |
| `min` | number or string | Number = scale bound. String = entity placing a marker |
| `max` | number or string | Same |
| `status_entity` | string | A status for this measurement alone, shown as a badge beside it |
| `battery_entity` | string | Battery of this sensor. For one device with one battery, use the card-level option instead |
| `availability_entity` | string | Greys the row out when this entity is off |
| `setpoint_entity` | string | Reads the setpoint from an entity rather than a fixed number |
| `min_limit_entity` | string | Same, for `min_limit` |
| `derivative_entity` | string | A Home Assistant `derivative` helper watching this measurement. Its sign gives the direction of the trend chevron, its magnitude the number of chevrons |
| `derivative_scale` | number | How much slope is worth one chevron, and the floor below which none shows. Defaults to `0.1` |
| `last_updated_entity` | string | Where the measurement time comes from |
| `last_updated_attribute` | string | Attribute holding that time, e.g. PoolLab `measured_at` |

`min` and `max` accept two forms and the type decides: a **number** is a bound
of the visible scale, a **string** is an entity whose value places a tracking
marker on the bar.

Without them, a scale built on a `setpoint` spans `setpoint ± 3 × step`, and its
coloured zones change every `step`. So `step` is what widens or narrows the green zone:
a larger `step` is more tolerant, a smaller one more strict. A scale built on
`limits` starts at 0 and ends at the `max` of its preset, or at its last limit.

### Indoor and outdoor scales

Indoor and outdoor air are judged by different documents, so the card lets you
choose, in YAML or in the visual editor, and writes the choice under the
readings:

```yaml
type: custom:air-monitor-card
air_quality_standard: hu_indoor    # the default
sensors:
  co2:
    entity: sensor.your_co2_sensor
```

| Value | For | Source |
|---|---|---|
| `hu_indoor` | **Indoor** | Hungarian guideline values of the [NNGYK](https://nngyk.gov.hu/hu/levego/belteri-levego.html), 2024 |
| `hu_outdoor` | **Outdoor** | [Hungarian air quality index](https://legszennyezettseg.met.hu/levegominoseg/informacio/aq-index-tajekoztato) |
| `eu_outdoor` | **Outdoor** | [European Air Quality Index](https://airindex.eea.europa.eu/AQI/index.html) |
| `who` | **Both** | WHO 24-hour figures for particulates, US EPA index for AQI |

What each one sets:

| Sensor | `hu_indoor` | `hu_outdoor` | `eu_outdoor` | `who` |
|---|---|---|---|---|
| PM2.5, PM1, PM4 (µg/m³) | 10 / 37.5 | 10 / 20 / 25 / 50 | 5 / 15 / 50 / 90 | 15 / 37.5 / 50 / 75 |
| PM10 (µg/m³) | 20 / 75 | 20 / 40 / 50 / 100 | 15 / 45 / 120 / 195 | 45 / 75 / 100 / 150 |
| AQI | 51 / 101 / 151 / 201 | 51 / 101 / 151 / 201 | 20 / 40 / 60 / 80 | 51 / 101 / 151 / 201 |
| CO2 (ppm) | 1200 / 1500 | 500 / 800 / 1000 / 2000 | same | same |
| Formaldehyde (µg/m³) | 30 / 100 | 10 / 30 / 50 / 100 | same | same |
| Humidity, ideal (%) | 30 to 55 | 40 to 60 | same | same |

- **The indoor scale has three zones**: *Within guideline*, *Above guideline*
  and *Above action level*. The NNGYK gives two values per pollutant, a
  long-term guideline and a value that calls for action. It is a
  recommendation, not law, and there is no official Hungarian indoor index.
- **Its values are averages**: one hour for the CO2 action value, 24 hours for
  particulates, a week for formaldehyde. A single reading is an indication.
- **The outdoor indexes have six categories**, the card five bands: the last
  one covers the two worst.
- **An index number is an outdoor figure.** Only `eu_outdoor` changes the `aqi`
  scale, to the 0 to 100 European index as Open-Meteo computes it.
- **PM1 and PM4 are in none of these documents.** They follow PM2.5.
- **Carbon monoxide is on the WHO scale everywhere**, and so are radon, VOC,
  TVOC and noise on their own. The NNGYK action value for carbon monoxide is
  stricter, 4 mg/m³, about 3.5 ppm. This card is not a substitute for a CO alarm.
- A sensor's own `limits` or `setpoint` still wins.

### Sensirion sensors

When you add the card, it looks for Sensirion entities and fills itself in: an
entity counts when "sensirion" is in its ID, its name, its integration, or the
name or maker of its device. Each one goes to its measurement by its device
class or by the words of its name, in English or in Hungarian: temperature,
humidity, CO2, PM1, PM2.5, PM4, PM10, VOC Index, NOx Index, VOC, TVOC and
formaldehyde. Two sensors for the same measurement are listed under their own
names. Battery, signal and diagnostic entities are left out.

Without Sensirion sensors the card starts from up to three other air sensors.
A card you already have is never changed.

The VOC and NOx Index are not concentrations. They compare the air with the
last 24 hours in the same room, where 100 is the average VOC level and 1 the
usual NOx level. Sensirion publishes no bands for them; the ones used here are
those [Atmotube](https://support.atmotube.com/en/articles/10450324-sensor-thresholds)
shows for the same indexes.

### Your own setpoint on a preset with thresholds

Most presets, CO2 for instance, come with thresholds. Write a `setpoint`
and the card judges the reading around it instead:

```yaml
sensors:
  co2:
    entity: sensor.your_co2_sensor
    setpoint: 700
    step: 150
```

Without a `step`, the width of the preset's second band is used, 300 ppm for
CO2. A `step` alone changes nothing on such a preset. A `setpoint_entity` works
the same way, and the thresholds of the preset stay in use while that entity
has no value.

### Every sensor needs a scale

A reading is only worth showing if it can be compared to something. A sensor
that carries no reference is **refused**: the card shows a warning in its place
and draws no bar for it, while the rest of the card keeps working.

A sensor has a scale when it has either of these:

- four explicit `limits`, or two for three zones, or
- a `setpoint`, written here, read from `setpoint_entity`, or inherited from
  the preset.

The two near misses are worth naming, because both look like a scale:

- **`min` and `max` are not one.** They size the bar. A sensor with
  `min: 0, max: 100` and nothing else draws a full-width bar with the cursor in
  the right place, and still has nothing to judge the reading against.
- **`step` alone is not one either.** It is the width of a band, with no value
  to build the bands around.

Every preset on this card already carries a scale, so this only bites on a
sensor key the card does not know, or on a preset whose `setpoint` you
replaced with nothing.

### Quantities whose ideal is at one end

`centric` and `heatflow` both place the ideal value in the middle. For PM2.5,
where 0 is best, give the boundaries explicitly and say which way the scale
reads. Four make five bands, two make three zones:

```yaml
sensors:
  pm25:
    entity: sensor.pm25
    min: 0
    max: 20
    limits: [2, 5, 10, 15]    # five bands, replaces setpoint/step
    # direction: lower_is_better (default) | higher_is_better
  radon:
    entity: sensor.radon
    limits: [100, 300]        # three zones: green, yellow, red
```

### Several probes for the same measurement

One reading per room, or an indoor and an outdoor probe side by side:
any sensor key accepts a **list** instead of a single block. Each entry
gets its own bar. Nothing to install, nothing to enable, it has always
worked.

```yaml
type: custom:air-monitor-card
title: "Living Room Air"
sensors:
  temperature:
    - entity: sensor.temperature_living_room
      name: Living room
    - entity: sensor.temperature_bedroom
      name: Bedroom
```

- **Each entry takes the full set of options above.** `min`, `max`, `setpoint`, `icon`, `status_entity`, `battery_entity`, all of them, and they are independent.
- **The preset still applies to every entry.** `temperature` keeps its ideal range, its unit and its icon unless that entry overrides them.
- **Give each one a `name`.** Without it every entry falls back to the same default label, and the bars become impossible to tell apart.
- **`entity` is required on every entry.** A missing one stops the card with `Missing entity for temperature[1]`, the number being the position in the list counting from zero.

> **The visual editor edits these, but does not create them.** Once a preset is configured it leaves the *Add sensor* list, so the second entry is added in YAML. After that the editor shows both as *#1* and *#2*, each expandable and deletable on its own.

### Size on the dashboard

In the sections view the card takes the full width of a section, and is as tall
as the sensors it shows: about 90 px for each one, or 40 px with
`display.compact`. Add or remove a sensor and the height follows. To choose the
size yourself, use the Layout tab of the card's editor, or YAML:

```yaml
type: custom:air-monitor-card
grid_options:
  columns: 6        # half a section, the narrowest this card allows
  # rows: 5         # fixes the height; leave it out for automatic height
sensors: ...
```

### Styling

The card renders a standard `ha-card`, so it responds to your Home Assistant
theme and to [card-mod](https://github.com/thomasloven/lovelace-card-mod) like
any other card.

> **Install card-mod first, it does not come with Home Assistant.**
> It is a separate frontend component, not part of this card and not
> bundled with it. Until it is installed a `card_mod:` block is simply
> ignored: the styles do nothing and no error says why.
>
> It is in the Marketplace (HACS before Home Assistant 2026.11): search **card-mod** → install →
> reload your browser. Everything in this section assumes it is there;
> installation details live in the
> [card-mod repository](https://github.com/thomasloven/lovelace-card-mod).

**Transparent, borderless:**

```yaml
type: custom:air-monitor-card
card_mod:
  style: |
    ha-card {
      background: transparent;
      box-shadow: none;
      border: none;
    }
sensors: ...
```

**Sizes, colours, spacing**: target the classes below:

```yaml
card_mod:
  style: |
    .pool-monitor-title { font-size: 2rem !important; }
    .entity-icon { color: var(--error-color); }
    .gauge-label { font-size: 1.1em !important; }
```

> **Why some rules need `!important`.** The card ships its styles as an
> adopted stylesheet, and those win over an injected one at equal
> specificity. So a property the card already sets (a font size, a bar
> height) needs `!important` or a more specific selector such as
> `h1.pool-monitor-title`. A property the card does **not** set, like the
> icon colour above, applies with no ceremony. Styling `ha-card` itself
> also works plainly: that rule crosses a shadow boundary, where the
> outer stylesheet wins.

| Class | What it is |
| --- | --- |
| `.pool-monitor-title` | Card title |
| `.entity-icon` / `.entity-icon-compact` | Sensor icon, normal and compact modes |
| `.gauge-label` | Numbers under the bar |
| `.marker` | Value bubble above the bar, normal mode |
| `.status-badge` | Status badge |
| `.battery-indicator` | Battery level indicator |
| `.progress-bar-child` | The coloured bar itself |
| `.triangle` / `.compact-cursor` | Current-value cursor, normal and compact modes |
| `.cursor-text` | Name and value on the bar, compact mode |

> Marker positions and colours are computed per reading and set inline, so
> they follow the sensor value rather than a stylesheet. Everything listed
> above is static and can be overridden.

### Colours

The bands are painted from an eight-colour palette. Override any of them
under `colors:`, in YAML or in the visual editor. No card-mod involved.

```yaml
colors:
  normal: "#00b894"
  warn: "#e17055"
```

| Key | Default | What it paints |
| --- | --- | --- |
| `colors.low` | `#fdcb6e` | One band out from the ideal, on either side of a centric scale. The middle of a `limits` scale |
| `colors.warn` | `#e17055` | The outer band, and the hot end of a `heatflow` scale. The worst zone of two `limits`, the fourth band of four |
| `colors.normal` | `#00b894` | The ideal or best band, in every mode |
| `colors.fair` | `#7ec181` | Second band of a scale with four `limits`, still acceptable but no longer ideal |
| `colors.cool` | `#00BFFF` | The cold end of a `heatflow` scale, and the low end of its gradient bar |
| `colors.hazardous` | `#8e44ad` | Worst band of a scale with four `limits` |
| `colors.marker` | `#000000` | The current-value cursor |
| `colors.hi_low` | `#00000099` | The `min` and `max` tracking ticks |

> `fair` and `hazardous` only appear on a scale with four `limits`. A centric
> scale and the three zones of the indoor scale never reach them.

### Languages

17 languages supported: Català, Čeština, Dansk, Deutsch, English, Español, Français, עברית, Magyar, Italiano, Nederlands, Português, Português (Brasil), Română, Русский, Slovenčina, Svenska.

The card and its editor speak Hungarian by default. Set another language with
`display.language` or pick it in the visual editor. `auto` follows the language
of Home Assistant:

```yaml
display:
  language: en      # or auto
```

The names of the threshold bands (Good, Fair, Moderate, Poor, Very Poor), those of
the indoor zones, the line naming the scale and the editor are translated into Hungarian, English and French. Other languages show
these in English.

---

## Troubleshooting

**The card does not appear, or Home Assistant says `Custom element doesn't exist`.**
Reload the page while bypassing the cache (Ctrl+Shift+R, or Cmd+Shift+R on a Mac). In the companion app, clear the frontend cache in its settings. Then check that the resource is listed under Settings → Dashboards → Resources: the Marketplace and HACS add it on install.
If your configuration still says `custom:air-quality-card`, change it to `custom:air-monitor-card`: the old name was removed in version 0.1.0 of this repository.

**There is empty space under the card.** In the sections view the card is as tall as the sensors it shows, since version 0.1.2: see [Size on the dashboard](#size-on-the-dashboard). If the space stays after the update, a fixed height was saved with the card: remove the `rows` line under `grid_options` in its YAML, or turn on automatic height on the Layout tab of its editor.

**A warning is shown where a reading should be.** The card says what is wrong in its own language. In English:

- *This card has no sensor to show. Add at least one under `sensors` in the card configuration.* The card has no sensor yet: see [Quick Start](#quick-start).
- *Entity `<entity>` could not be found. Check that the entity ID is spelled the way Home Assistant has it, and that the integration providing it is loaded.* Compare the ID with Settings → Devices & services → Entities.
- *Sensor `<name>` is not one this card knows. Pick a sensor from the list in the visual editor, or write its key exactly as the documentation spells it.* The key under `sensors:` is misspelled.
- *Sensor `<name>` has no scale, so no reading can be judged against anything. Give it four `limits`, or a `setpoint` with a `step`. Note that `min` and `max` only size the bar, they are not a scale.* See [Every sensor needs a scale](#every-sensor-needs-a-scale).

**A row is grey and shows "Unavailable" or a dash.** The entity has no readable value. Look at its state in Developer Tools → States: `unknown` or `unavailable` comes from the integration, not from the card.

**A reading I consider fine is painted orange or red.**
The bands come from the [scale you picked](#indoor-and-outdoor-scales), indoor by default. Choose another with `air_quality_standard`, or write your own for that sensor, as shown in [Per-sensor overrides](#per-sensor-overrides). `min` and `max` change the size of the bar, not the bands.

**My Sensirion sensor was not found.**
The search runs once, when the card is added. See [Sensirion sensors](#sensirion-sensors) for what it looks at. Otherwise add the sensor by hand in the editor.

**My sensor reports in Fahrenheit.**
Nothing to do. A preset written in °C follows a sensor that reports in °F, and the reading keeps the number Home Assistant shows. A `setpoint` or `step` you write yourself is read in your sensor's unit.

**Too many or too few decimals.**
The card uses the display precision Home Assistant has for the entity. Change it in the entity's settings, under Display precision.

**The value I want is an attribute, not the state.**
Add `attribute: <name>` to that sensor: see [Per-sensor overrides](#per-sensor-overrides).

**The badge at the top of the screenshots.**
It shows the state of any entity you point `status_entity` at, at the card level or for one sensor: see [Configuration](#configuration).

**`card_mod` styles have no effect.**
card-mod is a separate card and must be installed first: see [Styling](#styling).

**Will my device work?**
Any device that gives Home Assistant a numeric sensor works. Some are listed under [Compatible Hardware](#compatible-hardware).

Still stuck? [Open an issue](https://github.com/LouiS22/ha-air-monitor-card/issues) with your card YAML, your Home Assistant version and a screenshot.

---

## Support

This card is a fork of [wilsto/air-quality-card](https://github.com/wilsto/air-quality-card). To thank its original author:

[![coffee](https://www.buymeacoffee.com/assets/img/custom_images/black_img.png)](https://bmc.link/wilsto)

---

## Acknowledgments

This card wouldn't be what it is today without our amazing contributors!

- [rpirsc13](https://github.com/rpirsc13): Custom limits approach, and the ideas harvested from his fork (quality bands, blinking alert, window and fan entities)
- [renevelasco123](https://github.com/renevelasco123): Amazon Smart Air Quality Monitor report that led to the CO preset
- [LouiS22](https://github.com/LouiS22): Root cause of the element name conflict (air-monitor-card exists because of it)
- [arketec](https://github.com/arketec): Design of the derivative-driven trend indicators (chevrons), from his fork ([commit 4730f95](https://github.com/arketec/pool-monitor-card/commit/4730f95))
- [sierramike](https://github.com/sierramike): Home Assistant rendering compliance: the `ha-card` wrapper and the card picker registration ([pool-monitor-card#67](https://github.com/wilsto/pool-monitor-card/pull/67))
- [daveewall](https://github.com/daveewall): WaterGuru SENSE report that specified the card-level `battery_entity` and the per-sensor `status_entity` ([pool-monitor-card#77](https://github.com/wilsto/pool-monitor-card/issues/77))
- [ahuffman](https://github.com/ahuffman): Proposal to list several entities under one sensor type, which became the v2 configuration format ([pool-monitor-card#25](https://github.com/wilsto/pool-monitor-card/issues/25))
- [woopstar](https://github.com/woopstar): Showed that Danish plurals differ from one time unit to the next, which produced the `time_plural` block every locale carries ([pool-monitor-card#53](https://github.com/wilsto/pool-monitor-card/issues/53))
- [rocknrolla85](https://github.com/rocknrolla85): Named what both scale modes got wrong for ORP and TDS, which produced `direction: lower_is_better / higher_is_better` ([pool-monitor-card#85](https://github.com/wilsto/pool-monitor-card/issues/85))
- [Kraut-bob](https://github.com/Kraut-bob): Described the third scale mode, for readings whose best value is zero ([air-quality-card#2](https://github.com/wilsto/air-quality-card/issues/2))
- [Seebaer1976](https://github.com/seebaer1976): German translation
- [Splitti](https://github.com/splitti): German translation
- [Djgel](https://github.com/djgel): Portuguese translation
- [CosminFRC](https://github.com/CosminFRC): Romanian translation
- [Misa1515](https://github.com/misa1515): Slovak translation
- [ViPeR5000](https://github.com/ViPeR5000): Portuguese translation
- [Yehuda](https://github.com/Yehuda): Hebrew translation
- [mmiguel4](https://github.com/mmiguel4): Portuguese translation
- [MrSnakeSPb](https://github.com/MrSnakeSPb): Russian translation
- [taczirjak](https://github.com/taczirjak): Hungarian translation
- [KIDNORswe](https://github.com/KIDNORswe): Swedish translation
- [FejbyK](https://github.com/FejbyK): Czech translation
- [XattSPT](https://github.com/XattSPT): Catalan translation
- [Andreasb95](https://github.com/Andreasb95): Danish translation

## Monitor Cards Family

This card started from the **monitor-cards** family by wilsto, which shares one rendering engine with different presets:

| Card | For | Sensors |
|------|-----|---------|
| [Pool Monitor Card](https://github.com/wilsto/pool-monitor-card) | Pool & spa owners | 28 presets |
| [Aquarium Monitor Card](https://github.com/wilsto/aquarium-monitor-card) | Freshwater & saltwater aquarium keepers | 15 presets |
| [Air Monitor Card](https://github.com/LouiS22/ha-air-monitor-card) | Homeowners concerned about indoor air quality | 17 presets ← *you are here* |
| [Sensor Monitor Card](https://github.com/wilsto/sensor-monitor-card) | Home Assistant power users | unlimited (custom) |

<!-- Badges -->
[hacs-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=flat-square
[hacs-link]: https://www.hacs.xyz/docs/marketplace/
[build-shield]: https://img.shields.io/github/actions/workflow/status/LouiS22/ha-air-monitor-card/validate.yaml?style=flat-square
[build-link]: https://github.com/LouiS22/ha-air-monitor-card/actions
