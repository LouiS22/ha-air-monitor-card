# Air Monitor Card: Sensor Details

This document explains each sensor, why it matters, and what the ideal ranges mean.

## Comfort

*Temperature, humidity, and noise directly affect how comfortable you feel at home.*

### Temperature (`temperature`)

- **Unit**: °C
- **Defaults**: 21

The ideal band is 20-22°C. Below 18°C increases respiratory issues.

### Humidity (`humidity`)

- **Unit**: %
- **Defaults**: 40

The ideal band is 30-55%, the range the Hungarian NNGYK recommends indoors (40-60% on the other scales). Below 30% dries mucous membranes. Above 60% promotes mold.

### Noise Level (`noise`)

- **Unit**: dB
- **Defaults**: 35 / 45 / 55 / 65

Lower is better, a quiet room is never a fault. 35 dB is the WHO figure inside dwellings over 16 hours, 45 dB its limit for a single event in a bedroom at night, 55 dB its level of serious annoyance outdoors; 65 dB is ours. WHO puts a bedroom at 30 dB LAeq at night for sleep, with single events below 45 dB LAmax. Its other 45 dB figure is measured outside the window, not indoors. Long-term exposure above 65 dB is associated with cardiovascular effects, but WHO sets no guideline value there.

## Particulates

*Fine particles penetrate deep into lungs. PM2.5 is the most health-critical air metric.*

### PM1 (`pm1`)

- **Unit**: µg/m³
- **Defaults**: 10 / 37.5

The finest fraction, contained inside PM2.5. No authority publishes a scale for it, so these bounds are the PM2.5 ones of the chosen standard, applied here by choice: a good PM1 is not evidence of good air, since the particles between 1 and 2.5 µm are not counted.

### PM2.5 (`pm25`)

- **Unit**: µg/m³
- **Defaults**: 10 / 37.5

WHO 2021 guideline: 5 µg/m³ as an annual mean, 15 µg/m³ over 24 hours. The default is the Hungarian indoor guideline, `air_quality_standard` selects an outdoor index or the WHO figures. Fine particles cause cardiovascular issues.

### PM4 (`pm4`)

- **Unit**: µg/m³
- **Defaults**: 10 / 37.5

The respirable fraction, cut at 4 µm by ISO 7708, and it contains PM2.5. No published scale for it either, so these bounds are the PM2.5 ones of the chosen standard, applied here by choice: a good PM4 always means a good PM2.5.

### PM10 (`pm10`)

- **Unit**: µg/m³
- **Defaults**: 20 / 75

Larger particles (dust, pollen). WHO 2021 guideline: 15 µg/m³ as an annual mean, 45 µg/m³ over 24 hours. The default is the Hungarian indoor guideline, `air_quality_standard` selects an outdoor index or the WHO figures.

### Air Quality Index (`aqi`)

- **Unit**: AQI
- **Defaults**: 51 / 101 / 151 / 201

US EPA index, lower is better: 0-50 Good, 51-100 Moderate, 101-150 Unhealthy for sensitive groups, 151-200 Unhealthy, 201 and above Very Unhealthy. The card names these five bands Good, Fair, Moderate, Poor and Very Poor. For the European index, set `air_quality_standard: eu_outdoor`. For another national one, give the sensor its own `limits`.

## Gases & Chemicals

*CO2 indicates ventilation quality. VOCs and formaldehyde signal chemical pollution.*

### Carbon Monoxide (`co`)

- **Unit**: ppm
- **Defaults**: 6 / 9 / 30 / 87

Colourless and odourless, so the reading is the only warning. Every bound is a WHO indoor air quality guideline value converted at 1 ppm = 1.145 mg/m³ ([WHO Guidelines for Indoor Air Quality: Selected Pollutants](https://www.ncbi.nlm.nih.gov/books/NBK138710/)), and each one belongs to a different exposure time: 6 ppm is the 24-hour figure (7 mg/m³), 9 ppm the 8-hour one (10 mg/m³), 30 ppm the 1-hour one (35 mg/m³), 87 ppm the 15-minute one (100 mg/m³). The bands therefore say how long a level may last, not how bad it is, and all four are set to keep blood carboxyhaemoglobin under 2%, which WHO ties to reduced exercise tolerance in people with ischaemic heart disease, the unborn and adults with heart disease being the groups it names as most at risk. The Hungarian NNGYK gives a stricter action value for indoor air, 4 mg/m³ or about 3.5 ppm, which the card does not use. A card displays, it does not sound: this is not a substitute for a CO alarm.

### CO2 (`co2`)

- **Unit**: ppm
- **Defaults**: 1200 / 1500

A ventilation signal more than a health threshold. The default is the Hungarian NNGYK recommendation: 1200 ppm for the long term, 1500 ppm over an hour as the value that calls for action. The other scales use 500 / 800 / 1000 / 2000. Outdoor baseline: ~420 ppm. Above 800 ppm the French High Council for Public Health reads the airing as insufficient, above 1000 ppm the room is under-aired, and above 2000 ppm the Airthings guide these bands come from reports headaches and loss of concentration.

### VOC (`voc`)

- **Unit**: ppb
- **Defaults**: 250 / 500 / 1000 / 2000

Volatile organic compounds from paints, cleaners, furniture. Below 250 ppb is good.

### TVOC (`tvoc`)

- **Unit**: µg/m³
- **Defaults**: 300 / 1000 / 3000 / 10000

Total VOC measurement. Useful as a general "chemical pollution" indicator.

### VOC Index (`voc_index`)

- **Unit**: none, an index
- **Defaults**: 200 / 250 / 350 / 400

Sensirion's index from 1 to 500, relative to the last 24 hours in the same room, where 100 is the average. It says "more than usual", never "safe". Not a concentration: a sensor in ppb belongs to `voc`.

### NOx Index (`nox_index`)

- **Unit**: none, an index
- **Defaults**: 50 / 100 / 300 / 350

Sensirion's index of nitrogen oxide events, from 1 to 500. 1 is the usual state, gas cooking or a candle raises it. Not a concentration.

### Formaldehyde (`formaldehyde`)

- **Unit**: µg/m³
- **Defaults**: 30 / 100

Off-gases from pressed wood, carpets. Carcinogenic. WHO indoor guideline: 100 µg/m³, not to be exceeded over any 30-minute period. The Hungarian indoor guideline, the default, is 30 µg/m³ for the long term and 100 µg/m³ over a week as the action value. The other scales add the French long-term value of 10 µg/m³.

### Radon (`radon`)

- **Unit**: Bq/m³
- **Defaults**: 50 / 100 / 150 / 300

Radioactive gas from soil, and a major cause of lung cancer: WHO attributes 3 to 14% of cases to it. WHO reference level: 100 Bq/m³ as an annual average, and no higher than 300 Bq/m³ where 100 cannot be reached.

## Environment

*Atmospheric pressure changes can trigger migraines and affect weather-sensitive people.*

### Atmospheric Pressure (`pressure`)

- **Unit**: hPa
- **Defaults**: 1013

Atmospheric pressure. Rapid changes can trigger migraines in sensitive individuals.
