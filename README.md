# TimeShare - Clockodo Dashboard

Ein modernes Next.js Frontend für die Clockodo Zeiterfassungs-API mit integriertem API-Wrapper.

## 🚀 Features

### 📊 **Dashboard**
- **Projekt-Übersicht**: Alle Projekte mit Suchfunktion und Filterung nach Kunden
- **Kunden-Übersicht**: Alle Kunden mit Kontaktinformationen und Status
- **Kalender-Ansicht**: Zeiteinträge in Monats- oder Wochenansicht visualisiert
- **Detailansichten**: Ausführliche Listen und Statistiken

### 🔌 **API-Wrapper**
Vollständige REST-API-Endpunkte für:
- **Zeiterfassung**: Stoppuhr-Steuerung und Zeiteinträge-Verwaltung
- **Stammdaten**: Kunden, Projekte, Services, Benutzer, Teams
- **Auswertungen**: Gruppierte Zeiteinträge und Statistiken
- **Abwesenheiten**: Urlaubs- und Abwesenheitsverwaltung

## 🛠️ Installation

1. **Repository klonen**
   ```bash
   git clone <your-repo-url>
   cd timeshare
   ```

2. **Dependencies installieren**
   ```bash
   npm install
   ```

3. **Umgebungsvariablen konfigurieren**
   Erstelle eine `.env.local` Datei:
   ```env
   CLOCKODO_API_USER=ihre-email@domain.com
   CLOCKODO_API_KEY=ihr-clockodo-api-key
   CLOCKODO_API_BASE=https://my.clockodo.com/api/v2
   ```

4. **Entwicklungsserver starten**
   ```bash
   npm run dev
   ```

5. **Anwendung öffnen**
   Öffne [http://localhost:3000](http://localhost:3000) in deinem Browser

## 📁 Projektstruktur

```
src/
├── app/
│   ├── api/clockodo/          # API-Wrapper Endpunkte
│   │   ├── clock/            # Stoppuhr-Steuerung
│   │   ├── entries/          # Zeiteinträge
│   │   ├── customers/        # Kunden
│   │   ├── projects/         # Projekte
│   │   ├── services/         # Leistungen
│   │   ├── users/            # Benutzer
│   │   ├── teams/            # Teams
│   │   ├── absences/         # Abwesenheiten
│   │   └── entrygroups/      # Gruppierte Einträge
│   │
│   ├── components/           # React Komponenten
│   │   ├── Dashboard.js      # Haupt-Dashboard
│   │   ├── ProjectList.js    # Projekt-Übersicht
│   │   ├── CustomerList.js   # Kunden-Übersicht
│   │   └── TimeEntryCalendar.js # Kalender-Ansicht
│   │
│   ├── globals.css          # Globale Styles
│   ├── layout.js            # App Layout
│   └── page.js              # Startseite
```

## 🔗 API-Endpunkte

### Übersicht
- `GET /api/clockodo` - API-Dokumentation und verfügbare Endpunkte

### Zeiterfassung
- `GET|POST|PUT|DELETE /api/clockodo/entries` - Zeiteinträge verwalten
- `GET|POST|PUT /api/clockodo/clock` - Stoppuhr steuern
- `GET /api/clockodo/entrygroups` - Gruppierte Zeiteinträge

### Stammdaten
- `GET|POST|PUT|DELETE /api/clockodo/customers` - Kunden verwalten
- `GET|POST|PUT|DELETE /api/clockodo/projects` - Projekte verwalten
- `GET|POST|PUT|DELETE /api/clockodo/services` - Services verwalten
- `GET|POST|PUT|DELETE /api/clockodo/users` - Benutzer verwalten
- `GET|POST|PUT|DELETE /api/clockodo/teams` - Teams verwalten

### Abwesenheiten
- `GET|POST|PUT|DELETE /api/clockodo/absences` - Abwesenheiten verwalten

## 💡 Verwendung

### Dashboard Navigation
1. **Projekte-Tab**: Zeigt alle Projekte an
   - Suche nach Projekt- oder Kundennamen
   - Filterung nach spezifischen Kunden
   - Klick auf Projekt → Zeiteinträge-Kalender

2. **Kunden-Tab**: Zeigt alle Kunden an
   - Suche nach Kundennamen oder -nummer
   - Klick auf Kunde → Zeiteinträge-Kalender

3. **Kalender-Ansicht**: Visualisiert Zeiteinträge
   - Monats- oder Wochenansicht wählbar
   - Navigation durch Monate/Wochen
   - Detailansicht aller Einträge
   - Statistiken und Zusammenfassungen

### API-Nutzung
```javascript
// Beispiel: Zeiteinträge abrufen
const response = await fetch('/api/clockodo/entries?time_since=2024-01-01T00:00:00Z&time_until=2024-12-31T23:59:59Z');
const data = await response.json();

// Beispiel: Stoppuhr starten
const response = await fetch('/api/clockodo/clock', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    action: 'start',
    customers_id: 123,
    projects_id: 456,
    services_id: 789
  })
});
```

## 🔧 Technologie-Stack

- **Frontend**: Next.js 15, React, Tailwind CSS
- **Backend**: Next.js API Routes
- **Styling**: Tailwind CSS mit Custom Components
- **Icons**: Heroicons (SVG)
- **HTTP Client**: Fetch API

## 🔐 Authentifizierung

Die Authentifizierung erfolgt über die Clockodo API-Credentials:
- **E-Mail**: Clockodo-Benutzername
- **API-Key**: Aus dem Clockodo-Account unter "Persönliche Daten"

Alle API-Requests verwenden die erforderlichen Clockodo-Header:
- `X-ClockodoApiUser`: Benutzer-E-Mail
- `X-ClockodoApiKey`: API-Schlüssel  
- `X-Clockodo-External-Application`: App-Identifikation

## 🚦 Status Codes

- `200`: Erfolgreiche Anfrage
- `400`: Fehlerhafte Anfrage (fehlende Parameter)
- `401`: Authentifizierung fehlgeschlagen
- `404`: Ressource nicht gefunden
- `500`: Server-/API-Fehler

## 🎨 Styling

Das Design verwendet Tailwind CSS mit:
- **Responsive Design** für Desktop, Tablet und Mobile
- **Konsistente Farbpalette** (Blau/Grau-Töne)
- **Hover-Effekte** und smooth transitions
- **Loading States** und Error Handling
- **Accessibility** Features

## 📝 Lizenz

Dieses Projekt ist für den persönlichen/internen Gebrauch bestimmt.

## 🤝 Beitragen

1. Fork das Repository
2. Erstelle einen Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit deine Änderungen (`git commit -m 'Add some AmazingFeature'`)
4. Push zum Branch (`git push origin feature/AmazingFeature`)
5. Öffne einen Pull Request

## 📞 Support

Bei Fragen oder Problemen:
- Überprüfe die Clockodo API-Dokumentation
- Kontrolliere die Browser-Konsole auf Fehler
- Validiere die API-Credentials in der `.env` Datei

---

**Entwickelt mit ❤️ für effiziente Zeiterfassung**

## Betrieb (Docker auf Unraid)

- Push auf `main` → GitHub Actions baut `ghcr.io/niclas3332/timeshare:latest`.
- Container `timeshare` auf Unraid (192.168.178.91), Netz `web_internal`, Port 3000 intern, keine Port-Freigabe.
  Vorlage `my-timeshare.xml`, Geheimnisse in `/mnt/user/appdata/timeshare/.env` (siehe `.env.example`).
- `https://time.niclas.xyz` → Cloudflare-Tunnel → NPM → `timeshare:3000`.
- Datenbank: MySQL 192.168.178.150, Datenbank `timeshare`, eigener Benutzer `timeshare` (nur von 192.168.178.91).
  Tabellen legt die App beim Start an.
- Update: `update_container timeshare` auf Unraid.
