# Schneeorte der Sonnen-App
`orte.json`: Kennung, Breite, Länge, Höhe aller Schneeorte plus Codes der automatischen SLF-Stationen. Daraus holt `schnee-holen.mjs` das Wetter.
Namen, Art, Kanton und Fahrminuten stehen in der App selber (Konstante `SOO`), beide Listen müssen dieselben Kennungen haben.
Quellen: OpenStreetMap (Skilifte, Schlittelwege, Hügel, Hütten), SLF, MeteoSchweiz, OSRM (Fahrzeiten), Open-Meteo (Höhen). Stand 1. Januar 2027, am besten vor jedem Winter erneuern.
