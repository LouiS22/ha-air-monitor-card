# Air Monitor Card in detail

Eight ways to configure the same card.

Back to the [README](../README.md).

## Default

Point it at your entities and stop there. Every preset carries its own unit, ideal value and thresholds, and the line at the bottom names the scale they come from.

![Default](default.png)

## Compact

The name, the reading and the verdict move inside the bar. A row takes half the height, which is what makes a dozen measurements fit on a phone.

![Compact](compact.png)

## Nothing but the bars

Names, labels, icons and units can each be turned off. Useful when the card sits under a heading that already says what it is.

![Nothing but the bars](bare.png)

## Your own colours

The eight colours of the card are yours to set, so the card can follow a theme instead of fighting it.

![Your own colours](colors.png)

## Thresholds you set yourself

When the ideal sits at one end rather than in the middle, give four boundaries, or two for three zones, and say which way the scale reads. The colours then run one way instead of meeting in the middle.

![Thresholds you set yourself](thresholds.png)

## Seventeen languages

Measurement names and verdicts are in Hungarian unless you pick another language, and `language: auto` follows Home Assistant. This one is the default, Hungarian.

![Seventeen languages](language.png)

## Status and battery

A device that publishes its own verdict can show it, for the whole card or for one measurement, and a battery is read once for the device rather than repeated on every row.

![Status and battery](status.png)

## When a sensor stops answering

A reading that is missing, unavailable or not a number is drawn grey and left flat, rather than pretending to be zero. An entity that does not exist is named in a warning.

![When a sensor stops answering](unavailable.png)
