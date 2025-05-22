// API für Zeiteinträge (Entries)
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

// GET - Zeiteinträge abrufen
export async function GET(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const { searchParams } = new URL(request.url);
    
    // Debug logging
    console.log('=== CLOCKODO API DEBUG ===');
    console.log('All search params:', Object.fromEntries(searchParams.entries()));
    
    // Datumsbereich setzen - Standard: letzten 7 Tage
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    // Clockodo erwartet Format: YYYY-MM-DDTHH:MM:SSZ (ohne Millisekunden)
    const formatForClockodo = (date) => {
      return date.toISOString().split('.')[0] + 'Z';
    };
    
    let timeSince = searchParams.get('time_since');
    let timeUntil = searchParams.get('time_until');
    
    // Wenn Parameter vorhanden sind, konvertiere sie ins richtige Format
    if (timeSince) {
      timeSince = formatForClockodo(new Date(timeSince));
    } else {
      timeSince = formatForClockodo(weekAgo);
    }
    
    if (timeUntil) {
      timeUntil = formatForClockodo(new Date(timeUntil));
    } else {
      timeUntil = formatForClockodo(now);
    }
    
    // Clockodo API URL bauen
    let url = `${CLOCKODO_API_BASE}/entries?time_since=${encodeURIComponent(timeSince)}&time_until=${encodeURIComponent(timeUntil)}`;
    
    console.log('Formatted dates:');
    console.log('- time_since:', timeSince);
    console.log('- time_until:', timeUntil);
    console.log('Clockodo API URL:', url);
    console.log('Headers:', clockodoHeaders);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: clockodoHeaders
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    const responseText = await response.text();
    console.log('Response body (first 500 chars):', responseText.substring(0, 500));

    if (!response.ok) {
      return NextResponse.json(
        { 
          error: 'Clockodo API Error', 
          status: response.status,
          body: responseText,
          url: url,
          headers: clockodoHeaders,
          formatted_dates: { timeSince, timeUntil }
        },
        { status: response.status }
      );
    }

    const data = JSON.parse(responseText);
    
    // Filter anwenden wenn nötig
    let filteredEntries = data.entries || [];
    
    const projectsId = searchParams.get('projects_id');
    const customersId = searchParams.get('customers_id');
    
    if (projectsId) {
      filteredEntries = filteredEntries.filter(entry => entry.projects_id == projectsId);
    }
    
    if (customersId) {
      filteredEntries = filteredEntries.filter(entry => entry.customers_id == customersId);
    }
    
    console.log(`Returning ${filteredEntries.length} entries (filtered from ${data.entries?.length || 0})`);
    
    return NextResponse.json({
      ...data,
      entries: filteredEntries
    });
    
  } catch (error) {
    console.error('Error fetching entries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch entries', details: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}

// POST - Neuen Zeiteintrag erstellen
export async function POST(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const body = await request.json();
    
    const response = await fetch(`${CLOCKODO_API_BASE}/entries`, {
      method: 'POST',
      headers: clockodoHeaders,
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error creating entry:', error);
    return NextResponse.json(
      { error: 'Failed to create entry', details: error.message },
      { status: 500 }
    );
  }
}

// PUT - Zeiteintrag bearbeiten
export async function PUT(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const body = await request.json();
    const { id, ...entryData } = body;
    
    if (!id) {
      return NextResponse.json(
        { error: 'Entry ID is required' },
        { status: 400 }
      );
    }
    
    const response = await fetch(`${CLOCKODO_API_BASE}/entries/${id}`, {
      method: 'PUT',
      headers: clockodoHeaders,
      body: JSON.stringify(entryData)
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error updating entry:', error);
    return NextResponse.json(
      { error: 'Failed to update entry', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Zeiteintrag löschen
export async function DELETE(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Entry ID is required' },
        { status: 400 }
      );
    }
    
    const response = await fetch(`${CLOCKODO_API_BASE}/entries/${id}`, {
      method: 'DELETE',
      headers: clockodoHeaders
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error deleting entry:', error);
    return NextResponse.json(
      { error: 'Failed to delete entry', details: error.message },
      { status: 500 }
    );
  }
}
