# 💸 SpendSmart — Spese in 1-Tap

<p align="center">
  <img src="app/src/main/assets/logo.png" alt="SpendSmart Logo" width="120" style="border-radius: 24px; box-shadow: 0 8px 24px rgba(0,0,0,0.3);" />
</p>

<p align="center">
  <strong>Monitora le spese quotidiane, gestisci il budget mensile, ricevi notifiche di scadenza e controlla le spese ricorrenti in un singolo tocco.</strong>
</p>

<p align="center">
  <a href="https://github.com/davide23567/SpendSmart/raw/main/spendsmart.apk">
    <img src="https://img.shields.io/badge/SCARICA%20APK-v1.1%20Android-38BDF8?style=for-the-badge&logo=android&logoColor=white" alt="Scarica APK SpendSmart" />
  </a>
  <a href="https://www.instagram.com/davide.raimondi94">
    <img src="https://img.shields.io/badge/Instagram-@davide.raimondi94-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram Davide Raimondi" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.1-38bdf8?style=flat-square" alt="Version" />
  <img src="https://img.shields.io/badge/Platform-Android%20%7C%20Web-blue?style=flat-square" alt="Platform" />
  <img src="https://img.shields.io/badge/Language-Kotlin%20%2F%20JavaScript-orange?style=flat-square" alt="Language" />
  <img src="https://img.shields.io/badge/Privacy-100%25%20Offline-emerald?style=flat-square" alt="Privacy" />
  <img src="https://img.shields.io/badge/UI-Dark%20Obsidian%20Glass-indigo?style=flat-square" alt="UI" />
</p>

---

## 📲 Download Diretto APK per Android

Puoi installare subito **SpendSmart v1.1** sul tuo smartphone Android senza bisogno di configurare ambienti di sviluppo:

👉 **[Scarica SpendSmart APK pronto all'uso (spendsmart.apk)](https://github.com/davide23567/SpendSmart/raw/main/spendsmart.apk)**

1. Scarica il file `spendsmart.apk` direttamente sul tuo smartphone.
2. Apri il file scaricato e tocca **Installa** (autorizza se richiesto l'installazione da browser/fonti sconosciute).
3. Apri l'app e inizia subito a tracciare spese, budget e scadenze!

---

## 📖 Panoramica

**SpendSmart** è un'applicazione Android ibrida, leggera e 100% offline-first progettata per semplificare la gestione finanziaria personale. Non richiede registrazione, non invia dati all'esterno ed è ottimizzata per gestire spese e scadenze in **1-tap**.

Combina un'interfaccia moderna in **Glassmorphism** con un wrapper nativo **Android (Kotlin)** edge-to-edge dotato di notifiche locali giornaliere e backup su file.

---

## ✨ Funzionalità Principali

- ⚡ **1-Tap Action:** Segna una spesa come *Pagata* o *Da Pagare* con un solo tocco.
- 🔔 **Notifiche Locali di Scadenza (Android):**
  - Promemoria giornaliero configurabile all'orario preferito dal pannello **⚙️ Impostazioni & Backup**.
  - Avvisa automaticamente per le spese in scadenza oggi o già scadute (con ripristino automatico dopo il riavvio del dispositivo) e include un pulsante **Prova Notifica**.
- 💰 **Budget Mensile & Saldo Rimanente:**
  - Imposta il tuo budget/entrate mensili direttamente dalla dashboard per monitorare in tempo reale il saldo rimanente o l'eventuale sforamento.
- 🏷️ **Categorie, Note & Grafico Distribuzione:**
  - Classifica ogni spesa (*🏠 Casa*, *⚡ Bollette*, *📱 Abbonamenti*, *🚗 Trasporti*, *🛒 Spesa*, *🎯 Altro*) con note opzionali e barra grafica delle percentuali nella dashboard.
- 📅 **Navigazione Mensile Dinamica & "Torna a oggi":** Scorri tra mesi passati, presenti e futuri con ricalcolo immediato dei totali e pulsante rapido per tornare al mese corrente.
- 📊 **Dashboard Finanziaria & Progress Bar:**
  - **Totale Mese**, **Pagate**, **Da Pagare** e barra di avanzamento animata con percentuale di completamento.
- 🔁 **Spese Fisse e Ricorrenti Avanzate (con Gestione Storico):**
  - Modalità **Periodo** (*Da Mese* a *A Mese* o *Senza scadenza*) e **Mesi Specifici** (bimestrali, trimestrali, annuali).
  - Quando modifichi o elimini una spesa ricorrente, puoi scegliere se applicare la variazione **solo da questo mese in poi** (preservando i mesi passati) oppure **a tutti i mesi**.
- 🔍 **Ricerca, Filtri Intelligenti & Ordinamento:**
  - Filtri rapidi (`Tutte`, `Da Pagare`, `⚠️ Scadute`, `Pagate`), barra di ricerca per nome/nota/categoria e ordinamento (`Manuale`, `Scadenza`, `Importo ↓`, `Da pagare`).
  - **Riordino Drag & Drop anche su Touch (Mobile):** trascina la maniglia `⠿` per riordinare le spese direttamente dallo smartphone.
- 💾 **Backup, Export & Import Offline (JSON / CSV):**
  - Esporta e ripristina un backup completo in **`.json`** oppure esporta il riepilogo del mese corrente in **`.csv`** compatibile con Excel.
- ↩️ **Undo / Annulla Istantaneo:** Toast floating con pulsante *"Annulla"* per ripristinare eliminazioni o marcature involontarie.
- 🔒 **100% Privacy & Offline-First:** Tutti i dati risiedono esclusivamente sul dispositivo. Nessun permesso `INTERNET`, nessun tracking, nessuna pubblicità.

---

## 🎨 Design System

- **Tema Scuro Obsidian Slate:** Palette su toni ardesia profondi (`#0f172a`) con accenti ciano elettrico (`#38bdf8`), verde smeraldo (`#10b981`) e ambra (`#f59e0b`).
- **Glassmorphism:** Schede semitrasparenti (`backdrop-filter: blur(20px) saturate(180%)`), bordi luminosi e mesh ambientale animata.
- **Edge-to-Edge Nativo:** Gestione completa degli inset di sistema (`WindowInsetsCompat`) e navigazione *Indietro* Android (`OnBackPressedDispatcher`) integrata con le modali dell'app.

---

## 🛠️ Architettura e Stack Tecnologico

### Frontend (Web Core)
- **HTML5 / CSS3 / Vanilla JS (ES6+):** zero dipendenze esterne, caricamento istantaneo completamente offline.

### Applicazione Android (Kotlin)
- **Single-Activity (`MainActivity.kt`):** `Android WebView` + `@JavascriptInterface` (`AndroidBridge`) per salvataggio nativo di file (`CreateDocument`), file picker (`ACTION_OPEN_DOCUMENT`), sincronizzazione dati e notifiche.
- **Notifiche Locali:** `ReminderScheduler.kt`, `DueReminderEvaluator.kt`, `DueReminderReceiver.kt` e `BootReceiver.kt` basati su `AlarmManager` e `NotificationCompat`.
- **Build System:** Gradle Kotlin DSL (`build.gradle.kts`) con Version Catalog (`gradle/libs.versions.toml`), `minSdk = 24`, `targetSdk = 36`.

---

## 📂 Struttura del Progetto

```text
SpendSmart/
├── spendsmart.apk                                # APK Android v1.1 pronto all'installazione
├── app/
│   ├── src/
│   │   ├── main/
│   │   │   ├── assets/                           # Interfaccia Web Core (100% offline)
│   │   │   │   ├── index.html                    # Markup applicazione e modali
│   │   │   │   ├── styles.css                    # Design System & Glassmorphism
│   │   │   │   ├── script.js                     # Logica di business, LocalStorage & Bridge
│   │   │   │   └── logo.png                      # Logo ufficiale
│   │   │   ├── java/com/example/spendsmart/      # Codice nativo Kotlin
│   │   │   │   ├── MainActivity.kt               # WebView, Insets, Back Dispatcher & AndroidBridge
│   │   │   │   ├── ReminderScheduler.kt          # Gestione AlarmManager & NotificationChannel
│   │   │   │   ├── DueReminderEvaluator.kt       # Calcolo scadenze giornaliere/arretrate
│   │   │   │   ├── DueReminderReceiver.kt        # BroadcastReceiver notifiche giornaliere
│   │   │   │   └── BootReceiver.kt               # Ripristino notifiche al riavvio
│   │   │   ├── res/                              # Icone adattive mipmap e temi
│   │   │   └── AndroidManifest.xml
│   │   └── test/java/com/example/spendsmart/     # Unit test JUnit
│   └── build.gradle.kts
├── gradle/
│   └── libs.versions.toml
├── build.gradle.kts
├── settings.gradle.kts
└── README.md
```

---

## 🚀 Come Eseguire e Compilare il Progetto

### 1. Installazione APK sul telefono (Consigliato)
Scarica direttamente [spendsmart.apk](https://github.com/davide23567/SpendSmart/raw/main/spendsmart.apk) e installalo sul tuo smartphone Android.

### 2. Test Rapido nel Browser
```bash
git clone https://github.com/davide23567/SpendSmart.git
```
Apri `app/src/main/assets/index.html` con qualsiasi browser moderno.

### 3. Build & Test da Riga di Comando
```powershell
# Esegui gli unit test e genera l'APK debug su Windows:
.\gradlew.bat testDebugUnitTest assembleDebug

# L'APK generato sarà disponibile in:
# app/build/outputs/apk/debug/app-debug.apk
```

---

## 🤝 Crediti e Contatti

Progettata e sviluppata da **Davide Raimondi**.
- **GitHub**: [@davide23567](https://github.com/davide23567)
- **Instagram**: [@davide.raimondi94](https://www.instagram.com/davide.raimondi94)

---

## 📄 Licenza

Questo progetto è rilasciato sotto licenza [MIT](LICENSE).
