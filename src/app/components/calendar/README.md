# Calendar Components

Diese Dateien enthalten die refakorierten Komponenten der ursprünglich monolithischen `TimeEntryCalendar.js`.

## Struktur

### Komponenten

- **`CalendarHeader.js`** - Navigation und Ansichtsumschaltung (Monat/Woche)
- **`CalendarGrid.js`** - Der eigentliche Kalender mit Tagen und Zeiteinträgen
- **`CalendarSummary.js`** - Zusammenfassungsstatistiken mit Filtern
- **`TimeEntryList.js`** - Detaillierte Liste aller Zeiteinträge
- **`CalendarFilters.js`** - Filter-Komponenten (Projekt-Filter, Gruppierung)

### Hooks

- **`useTimeEntryData.js`** - Custom Hook für das Laden und Verwalten von Zeiteinträgen, Projekten und Kunden

### Utilities

- **`calendarUtils.js`** - Utilities für Formatierung, Berechnungen und Datums-Operationen

### Hauptkomponente

- **`TimeEntryCalendar.js`** - Orchestriert alle Sub-Komponenten und verwaltet den globalen State

## Vorteile der neuen Struktur

1. **Bessere Wartbarkeit** - Jede Komponente hat eine klare Verantwortlichkeit
2. **Wiederverwendbarkeit** - Komponenten können einzeln getestet und wiederverwendet werden
3. **Bessere Testbarkeit** - Kleinere Komponenten sind einfacher zu testen
4. **Klarere Trennung** - Business Logic (Hooks/Utils) getrennt von UI-Komponenten
5. **Einfachere Entwicklung** - Entwickler können sich auf einzelne Bereiche konzentrieren

## Verwendung

```javascript
import TimeEntryCalendar from './components/TimeEntryCalendar';

// Oder einzelne Komponenten importieren
import { CalendarHeader, CalendarGrid } from './components/calendar';
```

## Migration

Die ursprüngliche `TimeEntryCalendar.js` wurde vollständig refaktoriert, behält aber die gleiche externe API bei. Alle Props und Funktionalitäten bleiben unverändert.
