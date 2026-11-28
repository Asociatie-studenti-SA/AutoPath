# RoadScan — Web App (PWA)

Aplicație web standalone (instalabilă ca PWA) pentru raportarea în teren și cartografierea defectelor rutiere (**Semne · Gropi · Marcaje**), cu hartă vectorială interactivă și **mod demo** pentru plasarea liberă a punctelor pe hartă.

## Funcționalități

1. **Scanare video sau simulare drum + meniu rapid în 3 pași:**
   - Buton `ON/OFF` (dreapta-jos) → categorii stivuite vertical (**Semne · Gropi · Marcaje**) → stări extinse spre stânga:
     - **Semne:** Deteriorat · Rupt · Acoperit de vegetație
     - **Gropi:** Mică · Medie · Mare (1–3 puncte de severitate)
     - **Marcaje:** Șters · Deteriorat · Acoperit
   - Fiecare raport salvează automat coordonatele GPS, acuratețea, viteza, direcția, marcajul de timp și o captură foto în **IndexedDB**, cu opțiune **Anulează** timp de 5 s.

2. **Hartă vectorială interactivă (MapLibre GL JS + OpenFreeMap):**
   - Pini colorați pe categorii, poziția curentă GPS cu cerc de acuratețe, filtre rapide pe categorii, card de detalii cu fotografie, buton **Navighează** (Google Maps) și centrare directă din lista de rapoarte.

3. **Mod demo pe hartă (plasare liberă de puncte / waypoints):**
   - Accesibil din ecranul de pornire (**Mod demo pe hartă**), din bara camerei (**Demo hartă**) sau direct din hartă (**Mod demo: Plasează puncte**).
   - **Click oriunde pe hartă** pentru a plasa instant un punct cu defectul ales (sau **Aleatoriu**).
   - **Trage orice pin existent** pentru a-l repoziționa liber pe stradă sau intersecție.
   - **Trasează la tragere** (sau `Shift + drag`) pentru a înșira automat puncte de-a lungul oricărui bulevard sau drum.
   - **Linie traseu** cu numerotarea punctelor și calculul distanței totale (`m` / `km`), plus buton rapid **+5 în zonă**, **Anulează** (`Ctrl+Z`) și **Exportă GeoJSON**.

## Rulare locală

```bash
python3 -m http.server 8765 --directory app
```

Deschide `http://localhost:8765` în browser.
