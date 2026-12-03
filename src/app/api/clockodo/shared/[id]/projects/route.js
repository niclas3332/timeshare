// API für geteilte Kalenderansichten - Projekte
import { NextResponse } from 'next/server';
import { getSharedLink } from '@/lib/database';

// Clockodo hat /api/v2/projects abgeschaltet (410). v4 liefert { paging, data: [...] }
// bzw. für ein einzelnes Projekt { data: {...} }.
const CLOCKODO_API_BASE = 'https://my.clockodo.com/api/v4';
const API_USER = process.env.CLOCKODO_API_USER;
const API_KEY = process.env.CLOCKODO_API_KEY;

const clockodoHeaders = {
  'X-ClockodoApiUser': API_USER,
  'X-ClockodoApiKey': API_KEY,
  'X-Clockodo-External-Application': 'TimeShare;niclas@niclas.xyz',
  'Content-Type': 'application/json'
};

export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    // Verify shared link
    const sharedLink = await getSharedLink(id);
    if (!sharedLink) {
      return NextResponse.json(
        { error: 'Shared link not found or expired' },
        { status: 404 }
      );
    }
    
    let clockodoUrl = `${CLOCKODO_API_BASE}/projects`;

    // Filter based on shared link type
    if (sharedLink.type === 'project') {
      // If shared link is for a specific project, only return that project
      clockodoUrl += `/${sharedLink.entity_id}`;
    } else if (sharedLink.type === 'customer') {
      // If shared link is for a customer, return all projects of that customer
      clockodoUrl += `?filter[customers_id]=${sharedLink.entity_id}`;
    } else {
      return NextResponse.json(
        { error: 'Invalid shared link type' },
        { status: 400 }
      );
    }
    
    const response = await fetch(clockodoUrl, {
      method: 'GET',
      headers: clockodoHeaders,
      next: {revalidate: 6000},
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    // Das Frontend erwartet eine Liste unter "projects" (Format von v2).
    const projects = Array.isArray(data.data) ? data.data : (data.data ? [data.data] : []);

    // Add shared link context to response
    return NextResponse.json({
      paging: data.paging,
      projects,
      shared_context: {
        type: sharedLink.type,
        entity_id: sharedLink.entity_id,
        entity_name: sharedLink.entity_name
      }
    });
    
  } catch (error) {
    console.error('Error fetching shared projects:', error);
    return NextResponse.json(
      { error: 'Failed to fetch projects', details: error.message },
      { status: 500 }
    );
  }
}
