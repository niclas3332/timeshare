// API für geteilte Kalenderansichten - Projekte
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
      clockodoUrl += `?filter[projects_id]=${sharedLink.entity_id}`;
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
    console.error('Error fetching shared projects:', error);
    return NextResponse.json(
      { error: 'Failed to fetch projects', details: error.message },
      { status: 500 }
    );
  }
}
