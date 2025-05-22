// API für Eintragsgruppen (Entry Groups) - Gruppierte Zeiteinträge
import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';

const CLOCKODO_API_BASE = 'https://my.clockodo.com/api/v2';
const API_USER = process.env.CLOCKODO_API_USER || 'niclas@niclas.xyz';
const API_KEY = process.env.CLOCKODO_API_KEY || 'c6b964bfc30e417b3ee15abaeadbee54';

const clockodoHeaders = {
  'X-ClockodoApiUser': API_USER,
  'X-ClockodoApiKey': API_KEY,
  'X-Clockodo-External-Application': 'TimeShare;niclas@niclas.xyz',
  'Content-Type': 'application/json'
};

// GET - Gruppierte Zeiteinträge abrufen
export async function GET(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const { searchParams } = new URL(request.url);
    const timeSince = searchParams.get('time_since') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const timeUntil = searchParams.get('time_until') || new Date().toISOString();
    const grouping = searchParams.getAll('grouping'); // Array von Gruppierungsfeldern
    const usersId = searchParams.get('users_id');
    const customersId = searchParams.get('customers_id');
    const projectsId = searchParams.get('projects_id');
    const roundToMinutes = searchParams.get('round_to_minutes');
    
    let url = `${CLOCKODO_API_BASE}/entrygroups?time_since=${timeSince}&time_until=${timeUntil}`;
    
    // Gruppierung hinzufügen
    if (grouping.length > 0) {
      grouping.forEach(group => {
        url += `&grouping[]=${group}`;
      });
    } else {
      // Standard-Gruppierung
      url += '&grouping[]=customers_id&grouping[]=projects_id';
    }
    
    // Filter hinzufügen
    if (usersId) url += `&filter[users_id]=${usersId}`;
    if (customersId) url += `&filter[customers_id]=${customersId}`;
    if (projectsId) url += `&filter[projects_id]=${projectsId}`;
    if (roundToMinutes) url += `&round_to_minutes=${roundToMinutes}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: clockodoHeaders
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching entry groups:', error);
    return NextResponse.json(
      { error: 'Failed to fetch entry groups', details: error.message },
      { status: 500 }
    );
  }
}
