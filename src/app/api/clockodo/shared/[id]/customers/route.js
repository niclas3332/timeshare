// API für geteilte Kalenderansichten - Kunden
import { NextResponse } from 'next/server';
import { getSharedLink } from '@/lib/database';

// Clockodo hat /api/v2/customers abgeschaltet (410). v3 liefert { paging, data: [...] }.
const CLOCKODO_API_BASE = 'https://my.clockodo.com/api/v3';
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
    
    // Only allow customer data access for customer-type shared links
    if (sharedLink.type !== 'customer') {
      return NextResponse.json(
        { error: 'This shared link does not provide access to customer data' },
        { status: 403 }
      );
    }
    
    const response = await fetch(`${CLOCKODO_API_BASE}/customers`, {
      next: {revalidate: 6000},
      method: 'GET',
      headers: clockodoHeaders
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    
    // Filter the customers to only return the specific customer that was shared
    const filteredData = {
      paging: data.paging,
      customers: data.data?.filter(customer => customer.id === sharedLink.entity_id) || []
    };
    
    // Add shared link context to response
    const responseData = {
      ...filteredData,
      shared_context: {
        type: sharedLink.type,
        entity_id: sharedLink.entity_id,
        entity_name: sharedLink.entity_name
      }
    };
    
    return NextResponse.json(responseData);
    
  } catch (error) {
    console.error('Error fetching shared customers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customers', details: error.message },
      { status: 500 }
    );
  }
}
