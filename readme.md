# Latvijas Valsts Simulācija v6.4

## Netlify izvietošana

### 1. Augšupielādē uz Netlify

1. Atver [app.netlify.com](https://app.netlify.com)
2. "Add new site" → "Deploy manually"  
3. Velc un nolaid **visu šo mapi** uz Netlify

### 2. Pievieno DeepSeek API atslēgu (DROŠĪ)

API atslēga NEKAD nav kodā — tā glabājas tikai Netlify serverī:

1. Netlify → tava vietne → **Site configuration** → **Environment variables**
2. Noklikšķini **"Add a variable"**
3. Ievadi:
   - **Key:** `DEEPSEEK_API_KEY`
   - **Value:** `sk-...` (tava jaunā atslēga)
4. Saglabā un **redeploy** vietni

### 3. Pārbaudi

Atver vietni → ievadi politikas pasākumu → noklikšķini **"AI Interpretēt & simulēt"**

---

## Failu struktūra

```
/
├── index.html                    ← Galvenā lietne
├── netlify.toml                  ← Netlify konfigurācija  
└── netlify/
    └── functions/
        └── ai.js                 ← DeepSeek proxy (API atslēga šeit ir DROŠA)
```

## Drošība

- ✅ API atslēga **nekad** nav HTML failā
- ✅ Visi AI zvani iet caur servera funkciju  
- ✅ Klients neredz atslēgu pat DevTools konsolē
