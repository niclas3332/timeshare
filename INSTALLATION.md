# TimeShare Installation

TimeShare ist ein erweiterbares Next.js Dashboard für Clockodo mit Authentifizierung und geteilten Kalenderansichten.

## Features

✅ **Authentifizierung**
- Login mit hardkodierten Zugangsdaten (admin/admin123)
- JWT-basierte Session-Verwaltung
- Geschützte API-Routen

✅ **Dashboard Teilen**
- Eindeutige Links für Projekt- oder Kundenansichten
- Öffentlicher Zugriff ohne Login für geteilte Links
- Ablaufzeit für geteilte Links (optional)
- SQLite-Datenbank für Link-Verwaltung

✅ **Kalenderansichten**
- Monats- und Wochenansicht
- Zeiteinträge nach Projekt oder Kunde filtern
- Zusammenfassungen und Statistiken

## Installation

### 1. Dependencies installieren

```bash
npm install
```

### 2. Umgebungsvariablen konfigurieren

Bearbeiten Sie die `.env` Datei:

```env
# Clockodo API Zugangsdaten
CLOCKODO_API_USER=ihre-email@domain.com
CLOCKODO_API_KEY=ihr-api-key

# JWT Secret (in Produktion ändern!)
JWT_SECRET=ihr-super-geheimer-jwt-key

# Base URL für geteilte Links
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 3. Datenbank initialisieren

Die SQLite-Datenbank wird automatisch beim ersten Start erstellt. Standardmäßiger Admin-Benutzer:
- **Benutzername:** admin
- **Passwort:** admin123

### 4. Development Server starten

```bash
npm run dev
```

Die Anwendung ist jetzt unter `http://localhost:3000` verfügbar.

## Verwendung

### Login
1. Besuchen Sie `http://localhost:3000`
2. Verwenden Sie die Demo-Zugangsdaten oder geben Sie `admin` / `admin123` ein

### Geteilte Kalenderansichten erstellen

1. Navigieren Sie zum Tab "Geteilte Dashboards"
2. Wählen Sie Typ (Projekt oder Kunde)
3. Wählen Sie das gewünschte Projekt/Kunde
4. Optional: Setzen Sie eine Ablaufzeit
5. Klicken Sie "Link erstellen"
6. Der generierte Link kann ohne Anmeldung verwendet werden

### Geteilte Links verwalten

- Alle aktiven geteilten Links werden im Dashboard angezeigt
- Links können kopiert oder gelöscht werden
- Abgelaufene Links werden automatisch deaktiviert

## Cloudflare Workers Deployment

**Hinweis:** SQLite funktioniert nicht direkt mit Cloudflare Workers. Für Produktion empfehlen wir:

1. **Cloudflare D1** (SQLite-kompatible Database)
2. **Planetscale** oder **Supabase** (PostgreSQL)
3. **Redis** für Session-Management

### Anpassungen für Cloudflare Workers

Die Datenbank-Konfiguration muss angepasst werden:

```javascript
// src/lib/database.js
// Ersetzen Sie better-sqlite3 mit D1 oder anderem Cloud-Provider
```

## Sicherheitshinweise

### Für Produktion wichtig:

1. **JWT Secret ändern**
   ```env
   JWT_SECRET=ein-wirklich-sicherer-random-string
   ```

2. **Admin-Passwort ändern**
   - Bearbeiten Sie `src/lib/database.js`
   - Generieren Sie einen neuen bcrypt-Hash

3. **HTTPS verwenden**
   ```env
   NEXT_PUBLIC_BASE_URL=https://ihre-domain.com
   ```

4. **API-Schlüssel schützen**
   - Verwenden Sie Umgebungsvariablen
   - Niemals im Client-Code einbetten

## Troubleshooting

### SQLite-Probleme
- Stellen Sie sicher, dass der Prozess Schreibrechte hat
- In Docker: Volume für `/tmp` mounten

### Authentifizierung funktioniert nicht
- JWT_SECRET prüfen
- Browser-Cache leeren
- LocalStorage leeren

### Clockodo API-Fehler
- API-Zugangsdaten prüfen
- Netzwerk-Verbindung testen
- Rate-Limits beachten

## Architektur

```
src/
├── app/
│   ├── api/                 # API Routes
│   │   ├── auth/           # Authentifizierung
│   │   ├── shared-links/   # Link-Verwaltung
│   │   └── clockodo/       # Clockodo API Proxy
│   ├── components/         # React Komponenten
│   ├── shared/[id]/        # Öffentliche geteilte Ansichten
│   └── page.js            # Hauptseite
├── lib/
│   ├── auth.js            # JWT & Auth Utils
│   └── database.js        # SQLite Database
└── README.md
```

## API Endpunkte

### Authentifizierung
- `POST /api/auth/login` - Anmeldung
- `POST /api/auth/verify` - Token verifizieren

### Geteilte Links
- `GET /api/shared-links` - Liste aller Links
- `POST /api/shared-links` - Neuen Link erstellen
- `DELETE /api/shared-links?id=` - Link löschen
- `GET /api/shared-links/[id]` - Link-Details

### Clockodo API (Authentifiziert)
- `GET /api/clockodo/projects` - Projekte
- `GET /api/clockodo/customers` - Kunden
- `GET /api/clockodo/entries` - Zeiteinträge

### Geteilte Ansichten (Öffentlich)
- `GET /api/clockodo/shared/[id]/info` - Link-Informationen
- `GET /api/clockodo/shared/[id]/entries` - Zeiteinträge für geteilten Link

## Support

Bei Fragen oder Problemen erstellen Sie bitte ein Issue im Repository.
