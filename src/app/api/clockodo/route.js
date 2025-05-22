// Hauptroute für Clockodo API - Übersicht über alle verfügbaren Endpunkte
import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';

export async function GET(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  const apiEndpoints = {
    message: "TimeShare - Clockodo API Wrapper",
    version: "1.0.0",
    base_url: "/api/clockodo",
    endpoints: {
      clock: {
        description: "Stoppuhr-Steuerung",
        url: "/api/clockodo/clock",
        methods: ["GET", "POST", "PUT"],
        examples: {
          "GET": "Aktuellen Stoppuhr-Status abrufen",
          "POST": "Stoppuhr starten/stoppen (body: {action: 'start'|'stop', ...})",
          "PUT": "Laufende Stoppuhr bearbeiten"
        }
      },
      entries: {
        description: "Zeiteinträge verwalten",
        url: "/api/clockodo/entries",
        methods: ["GET", "POST", "PUT", "DELETE"],
        examples: {
          "GET": "Zeiteinträge abrufen (?time_since=2024-01-01T00:00:00Z&time_until=2024-12-31T23:59:59Z)",
          "POST": "Neuen Zeiteintrag erstellen",
          "PUT": "Zeiteintrag bearbeiten (body: {id: number, ...})",
          "DELETE": "Zeiteintrag löschen (?id=123)"
        }
      },
      entrygroups: {
        description: "Gruppierte Zeiteinträge",
        url: "/api/clockodo/entrygroups",
        methods: ["GET"],
        examples: {
          "GET": "Zeiteinträge gruppiert abrufen (?grouping[]=customers_id&grouping[]=projects_id)"
        }
      },
      customers: {
        description: "Kunden verwalten",
        url: "/api/clockodo/customers",
        methods: ["GET", "POST", "PUT", "DELETE"],
        examples: {
          "GET": "Alle Kunden abrufen (?page=1)",
          "POST": "Neuen Kunden erstellen",
          "PUT": "Kunde bearbeiten (body: {id: number, ...})",
          "DELETE": "Kunde löschen (?id=123)"
        }
      },
      projects: {
        description: "Projekte verwalten",
        url: "/api/clockodo/projects",
        methods: ["GET", "POST", "PUT", "DELETE"],
        examples: {
          "GET": "Alle Projekte abrufen (?customers_id=123)",
          "POST": "Neues Projekt erstellen",
          "PUT": "Projekt bearbeiten (body: {id: number, ...})",
          "DELETE": "Projekt löschen (?id=123)"
        }
      },
      services: {
        description: "Leistungen/Services verwalten",
        url: "/api/clockodo/services",
        methods: ["GET", "POST", "PUT", "DELETE"],
        examples: {
          "GET": "Alle Services abrufen",
          "POST": "Neuen Service erstellen",
          "PUT": "Service bearbeiten (body: {id: number, ...})",
          "DELETE": "Service löschen (?id=123)"
        }
      },
      users: {
        description: "Benutzer/Mitarbeiter verwalten",
        url: "/api/clockodo/users",
        methods: ["GET", "POST", "PUT", "DELETE"],
        examples: {
          "GET": "Alle Benutzer abrufen",
          "POST": "Neuen Benutzer erstellen",
          "PUT": "Benutzer bearbeiten (body: {id: number, ...})",
          "DELETE": "Benutzer löschen (?id=123)"
        }
      },
      teams: {
        description: "Teams verwalten",
        url: "/api/clockodo/teams",
        methods: ["GET", "POST", "PUT", "DELETE"],
        examples: {
          "GET": "Alle Teams abrufen",
          "POST": "Neues Team erstellen",
          "PUT": "Team bearbeiten (body: {id: number, ...})",
          "DELETE": "Team löschen (?id=123)"
        }
      },
      absences: {
        description: "Abwesenheiten verwalten",
        url: "/api/clockodo/absences",
        methods: ["GET", "POST", "PUT", "DELETE"],
        examples: {
          "GET": "Abwesenheiten abrufen (?year=2024&users_id=123)",
          "POST": "Neue Abwesenheit erstellen",
          "PUT": "Abwesenheit bearbeiten (body: {id: number, ...})",
          "DELETE": "Abwesenheit löschen (?id=123)"
        }
      }
    },
    authentication: {
      description: "Authentifizierung erfolgt über Umgebungsvariablen",
      variables: {
        "CLOCKODO_API_USER": "E-Mail-Adresse des Clockodo-Benutzers",
        "CLOCKODO_API_KEY": "API-Schlüssel aus dem Clockodo-Account",
        "CLOCKODO_API_BASE": "Basis-URL der Clockodo API (https://my.clockodo.com/api/v2)"
      }
    },
    notes: [
      "Alle Endpunkte unterstützen JSON-Requests und -Responses",
      "Zeitangaben sollten im ISO 8601 Format übermittelt werden (YYYY-MM-DDTHH:mm:ssZ)",
      "Paginierung wird über den 'page' Parameter gesteuert (Standard: 1)",
      "Fehler werden mit entsprechenden HTTP-Status-Codes und JSON-Fehlermeldungen zurückgegeben"
    ]
  };

  return NextResponse.json(apiEndpoints, { status: 200 });
}
