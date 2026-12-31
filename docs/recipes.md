# Air Monitor Card: Recipes

Home Assistant `template` sensors that plug into this card. The card reads
entities; these build the entities it cannot build itself. Paste a block into
your Home Assistant configuration, reload templates, and point the card at the
entity it creates.

Every entity id written `sensor.YOUR_SOMETHING` is a placeholder for one of
yours. Nothing on this page is a card option, and nothing here needs a new
release of the card to work.

## Reading the card's own bands from an automation

The card colours a reading and names its band on screen, and that name never
leaves the browser. These sensors put its English name in an entity state, so an
automation can trigger on it:

```yaml
trigger:
  - platform: state
    entity_id: sensor.co_band
    to: "Very Poor"
```

The four boundaries and their order are the card's own, read from the same
registry the card reads, so a threshold that moves in a release moves here
too. What the card does *not* apply, and neither do these, is any per-sensor
`limits` you wrote in your own card configuration: these follow the presets.

**Not verified.** These blocks have not been run on a Home Assistant instance. Their numbers and their band order are checked against the card by a test; their YAML is not.

### Carbon Monoxide (`co`)

| Reading, in ppm | Band |
| --- | --- |
| below 6 | Good |
| 6 to 9 | Fair |
| 9 to 30 | Moderate |
| 30 to 87 | Poor |
| 87 and above | Very Poor |

```yaml
template:
  - sensor:
      - name: "Carbon Monoxide band"
        unique_id: co_band
        state: >
          {% set v = states('sensor.YOUR_CO') | float(0) %}
          {{ 'Good' if v < 6 else 'Fair' if v < 9 else 'Moderate' if v < 30 else 'Poor' if v < 87 else 'Very Poor' }}
        availability: "{{ states('sensor.YOUR_CO') | is_number }}"
```

Sources the registry cites for these bounds: <https://www.ncbi.nlm.nih.gov/books/NBK138710/>.

### CO2 (`co2`)

| Reading, in ppm | Band |
| --- | --- |
| below 1200 | Within guideline |
| 1200 to 1500 | Above guideline |
| 1500 and above | Above action level |

```yaml
template:
  - sensor:
      - name: "CO2 band"
        unique_id: co2_band
        state: >
          {% set v = states('sensor.YOUR_CO2') | float(0) %}
          {{ 'Within guideline' if v < 1200 else 'Above guideline' if v < 1500 else 'Above action level' }}
        availability: "{{ states('sensor.YOUR_CO2') | is_number }}"
```

Hungarian indoor guideline (NNGYK), the default of `air_quality_standard`. For another scale, use its boundaries from the [README](../README.md#indoor-and-outdoor-scales).

### PM1 (`pm1`)

| Reading, in µg/m³ | Band |
| --- | --- |
| below 10 | Within guideline |
| 10 to 37.5 | Above guideline |
| 37.5 and above | Above action level |

```yaml
template:
  - sensor:
      - name: "PM1 band"
        unique_id: pm1_band
        state: >
          {% set v = states('sensor.YOUR_PM1') | float(0) %}
          {{ 'Within guideline' if v < 10 else 'Above guideline' if v < 37.5 else 'Above action level' }}
        availability: "{{ states('sensor.YOUR_PM1') | is_number }}"
```

Hungarian indoor guideline (NNGYK), the default of `air_quality_standard`. For another scale, use its boundaries from the [README](../README.md#indoor-and-outdoor-scales).

### PM2.5 (`pm25`)

| Reading, in µg/m³ | Band |
| --- | --- |
| below 10 | Within guideline |
| 10 to 37.5 | Above guideline |
| 37.5 and above | Above action level |

```yaml
template:
  - sensor:
      - name: "PM2.5 band"
        unique_id: pm25_band
        state: >
          {% set v = states('sensor.YOUR_PM25') | float(0) %}
          {{ 'Within guideline' if v < 10 else 'Above guideline' if v < 37.5 else 'Above action level' }}
        availability: "{{ states('sensor.YOUR_PM25') | is_number }}"
```

Hungarian indoor guideline (NNGYK), the default of `air_quality_standard`. For another scale, use its boundaries from the [README](../README.md#indoor-and-outdoor-scales).

### PM4 (`pm4`)

| Reading, in µg/m³ | Band |
| --- | --- |
| below 10 | Within guideline |
| 10 to 37.5 | Above guideline |
| 37.5 and above | Above action level |

```yaml
template:
  - sensor:
      - name: "PM4 band"
        unique_id: pm4_band
        state: >
          {% set v = states('sensor.YOUR_PM4') | float(0) %}
          {{ 'Within guideline' if v < 10 else 'Above guideline' if v < 37.5 else 'Above action level' }}
        availability: "{{ states('sensor.YOUR_PM4') | is_number }}"
```

Hungarian indoor guideline (NNGYK), the default of `air_quality_standard`. For another scale, use its boundaries from the [README](../README.md#indoor-and-outdoor-scales).

### PM10 (`pm10`)

| Reading, in µg/m³ | Band |
| --- | --- |
| below 20 | Within guideline |
| 20 to 75 | Above guideline |
| 75 and above | Above action level |

```yaml
template:
  - sensor:
      - name: "PM10 band"
        unique_id: pm10_band
        state: >
          {% set v = states('sensor.YOUR_PM10') | float(0) %}
          {{ 'Within guideline' if v < 20 else 'Above guideline' if v < 75 else 'Above action level' }}
        availability: "{{ states('sensor.YOUR_PM10') | is_number }}"
```

Hungarian indoor guideline (NNGYK), the default of `air_quality_standard`. For another scale, use its boundaries from the [README](../README.md#indoor-and-outdoor-scales).

### VOC (`voc`)

| Reading, in ppb | Band |
| --- | --- |
| below 250 | Good |
| 250 to 500 | Fair |
| 500 to 1000 | Moderate |
| 1000 to 2000 | Poor |
| 2000 and above | Very Poor |

```yaml
template:
  - sensor:
      - name: "VOC band"
        unique_id: voc_band
        state: >
          {% set v = states('sensor.YOUR_VOC') | float(0) %}
          {{ 'Good' if v < 250 else 'Fair' if v < 500 else 'Moderate' if v < 1000 else 'Poor' if v < 2000 else 'Very Poor' }}
        availability: "{{ states('sensor.YOUR_VOC') | is_number }}"
```

Not every bound here is a published figure: the registry marks `OURS` the ones it deduced. It cites, alongside them: <https://www.airthings.com/what-is-voc>.

### TVOC (`tvoc`)

| Reading, in µg/m³ | Band |
| --- | --- |
| below 300 | Good |
| 300 to 1000 | Fair |
| 1000 to 3000 | Moderate |
| 3000 to 10000 | Poor |
| 10000 and above | Very Poor |

```yaml
template:
  - sensor:
      - name: "TVOC band"
        unique_id: tvoc_band
        state: >
          {% set v = states('sensor.YOUR_TVOC') | float(0) %}
          {{ 'Good' if v < 300 else 'Fair' if v < 1000 else 'Moderate' if v < 3000 else 'Poor' if v < 10000 else 'Very Poor' }}
        availability: "{{ states('sensor.YOUR_TVOC') | is_number }}"
```

Sources the registry cites for these bounds: <https://www.umweltbundesamt.de/system/files/medien/pdfs/Handreichung.pdf>.

### Formaldehyde (`formaldehyde`)

| Reading, in µg/m³ | Band |
| --- | --- |
| below 30 | Within guideline |
| 30 to 100 | Above guideline |
| 100 and above | Above action level |

```yaml
template:
  - sensor:
      - name: "Formaldehyde band"
        unique_id: formaldehyde_band
        state: >
          {% set v = states('sensor.YOUR_FORMALDEHYDE') | float(0) %}
          {{ 'Within guideline' if v < 30 else 'Above guideline' if v < 100 else 'Above action level' }}
        availability: "{{ states('sensor.YOUR_FORMALDEHYDE') | is_number }}"
```

Hungarian indoor guideline (NNGYK), the default of `air_quality_standard`. For another scale, use its boundaries from the [README](../README.md#indoor-and-outdoor-scales).

### Radon (`radon`)

| Reading, in Bq/m³ | Band |
| --- | --- |
| below 50 | Good |
| 50 to 100 | Fair |
| 100 to 150 | Moderate |
| 150 to 300 | Poor |
| 300 and above | Very Poor |

```yaml
template:
  - sensor:
      - name: "Radon band"
        unique_id: radon_band
        state: >
          {% set v = states('sensor.YOUR_RADON') | float(0) %}
          {{ 'Good' if v < 50 else 'Fair' if v < 100 else 'Moderate' if v < 150 else 'Poor' if v < 300 else 'Very Poor' }}
        availability: "{{ states('sensor.YOUR_RADON') | is_number }}"
```

Not every bound here is a published figure: the registry marks `OURS` the ones it deduced. It cites, alongside them: <https://www.airthings.com/resources/radon-levels>, <https://www.who.int/news-room/fact-sheets/detail/radon-and-health>.

### Air Quality Index (`aqi`)

| Reading, in AQI | Band |
| --- | --- |
| below 51 | Good |
| 51 to 101 | Fair |
| 101 to 151 | Moderate |
| 151 to 201 | Poor |
| 201 and above | Very Poor |

```yaml
template:
  - sensor:
      - name: "Air Quality Index band"
        unique_id: aqi_band
        state: >
          {% set v = states('sensor.YOUR_AQI') | float(0) %}
          {{ 'Good' if v < 51 else 'Fair' if v < 101 else 'Moderate' if v < 151 else 'Poor' if v < 201 else 'Very Poor' }}
        availability: "{{ states('sensor.YOUR_AQI') | is_number }}"
```

Source: <https://www.airnow.gov/aqi/aqi-basics/>.

### Noise Level (`noise`)

| Reading, in dB | Band |
| --- | --- |
| below 35 | Good |
| 35 to 45 | Fair |
| 45 to 55 | Moderate |
| 55 to 65 | Poor |
| 65 and above | Very Poor |

```yaml
template:
  - sensor:
      - name: "Noise Level band"
        unique_id: noise_band
        state: >
          {% set v = states('sensor.YOUR_NOISE') | float(0) %}
          {{ 'Good' if v < 35 else 'Fair' if v < 45 else 'Moderate' if v < 55 else 'Poor' if v < 65 else 'Very Poor' }}
        availability: "{{ states('sensor.YOUR_NOISE') | is_number }}"
```

The 65 dB bound is ours. Source of the others: <https://cpcb.nic.in/who-guidelines-for-noise-quality/>.

### VOC Index (`voc_index`)

| Reading, index | Band |
| --- | --- |
| below 200 | Good |
| 200 to 250 | Fair |
| 250 to 350 | Moderate |
| 350 to 400 | Poor |
| 400 and above | Very Poor |

```yaml
template:
  - sensor:
      - name: "VOC Index band"
        unique_id: voc_index_band
        state: >
          {% set v = states('sensor.YOUR_VOC_INDEX') | float(0) %}
          {{ 'Good' if v < 200 else 'Fair' if v < 250 else 'Moderate' if v < 350 else 'Poor' if v < 400 else 'Very Poor' }}
        availability: "{{ states('sensor.YOUR_VOC_INDEX') | is_number }}"
```

Sensirion publishes no bands for its index, these are the ones Atmotube uses: <https://support.atmotube.com/en/articles/10450324-sensor-thresholds>.

### NOx Index (`nox_index`)

| Reading, index | Band |
| --- | --- |
| below 50 | Good |
| 50 to 100 | Fair |
| 100 to 300 | Moderate |
| 300 to 350 | Poor |
| 350 and above | Very Poor |

```yaml
template:
  - sensor:
      - name: "NOx Index band"
        unique_id: nox_index_band
        state: >
          {% set v = states('sensor.YOUR_NOX_INDEX') | float(0) %}
          {{ 'Good' if v < 50 else 'Fair' if v < 100 else 'Moderate' if v < 300 else 'Poor' if v < 350 else 'Very Poor' }}
        availability: "{{ states('sensor.YOUR_NOX_INDEX') | is_number }}"
```

Sensirion publishes no bands for its index, these are the ones Atmotube uses: <https://support.atmotube.com/en/articles/10450324-sensor-thresholds>.
