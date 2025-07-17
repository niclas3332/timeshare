// API für geteilte Kalenderansichten - Zeiteinträge
import { NextResponse } from 'next/server';
import { getSharedLink } from '@/lib/database';

const CLOCKODO_API_BASE = 'https://my.clockodo.com/api/v2';
const API_USER = process.env.CLOCKODO_API_USER || 'niclas@niclas.xyz';
const API_KEY = process.env.CLOCKODO_API_KEY || 'c6b964bfc30e417b3ee15abaeadbee54';

const clockodoHeaders = {
  'X-ClockodoApiUser': API_USER,
  'X-ClockodoApiKey': API_KEY,
  'X-Clockodo-External-Application': 'TimeShare;niclas@niclas.xyz',
  'Content-Type': 'application/json'
};

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const { searchParams } = new URL(request.url);
    
    console.log('=== SHARED API DEBUG ===');
    console.log('Shared link ID:', id);
    console.log('All search params:', Object.fromEntries(searchParams.entries()));
    
    // Verify shared link
    const sharedLink = await getSharedLink(id);
    if (!sharedLink) {
      return NextResponse.json(
        { error: 'Shared link not found or expired' },
        { status: 404 }
      );
    }
    
    console.log('Shared link found:', sharedLink);
    
    // Datumsformatierung - gleich wie in der funktionierenden API
    const formatForClockodo = (date) => {
      return date.toISOString().split('.')[0] + 'Z';
    };
    
    // Datumsbereich verarbeiten
    let timeSince = searchParams.get('time_since');
    let timeUntil = searchParams.get('time_until');
    
    // Fallback: letzten 7 Tage wenn keine Daten angegeben
    if (!timeSince || !timeUntil) {
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      if (!timeSince) timeSince = formatForClockodo(weekAgo);
      if (!timeUntil) timeUntil = formatForClockodo(now);
    } else {
      // Konvertiere die übergebenen Daten ins richtige Format
      timeSince = formatForClockodo(new Date(timeSince));
      timeUntil = formatForClockodo(new Date(timeUntil));
    }
    
    console.log('Formatted dates:');
    console.log('- time_since:', timeSince);
    console.log('- time_until:', timeUntil);
    
    // Build Clockodo API URL - wie in der funktionierenden API
    let clockodoUrl = `${CLOCKODO_API_BASE}/entries?time_since=${encodeURIComponent(timeSince)}&time_until=${encodeURIComponent(timeUntil)}`;
    
    // Filter nach Projekt oder Kunde basierend auf dem shared link type
    if (sharedLink.type === 'project') {
      clockodoUrl += `&filter[projects_id]=${sharedLink.entity_id}`;
    } else if (sharedLink.type === 'customer') {
      clockodoUrl += `&filter[customers_id]=${sharedLink.entity_id}`;
    }
    
    // Weitere Parameter
    const page = searchParams.get('page');
    if (page) {
      clockodoUrl += `&page=${page}`;
    }
    
    console.log('Clockodo API URL:', clockodoUrl);
    console.log('Headers:', clockodoHeaders);
    
    const response = await fetch(clockodoUrl, {
      method: 'GET',
      headers: clockodoHeaders,
      next: {revalidate: 600},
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
          url: clockodoUrl,
          headers: clockodoHeaders,
          formatted_dates: { timeSince, timeUntil },
          shared_link: sharedLink
        },
        { status: 500 }
      );
    }

    const data = JSON.parse(responseText);
    
    console.log(`Returning ${data.entries?.length || 0} entries`);
    
    // Add shared link context to response
    return NextResponse.json({
      ...data,
      shared_context: {
        type: sharedLink.type,
        entity_id: sharedLink.entity_id,
        entity_name: sharedLink.entity_name
      }
    });
    
  } catch (error) {
    console.error('Error fetching shared entries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch entries', details: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}
