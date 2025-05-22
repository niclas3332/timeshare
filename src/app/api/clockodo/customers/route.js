// API für Kunden (Customers)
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

// GET - Alle Kunden abrufen
export async function GET(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || 1;
    
    const url = `${CLOCKODO_API_BASE}/customers?page=${page}`;
    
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
    console.error('Error fetching customers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch customers', details: error.message },
      { status: 500 }
    );
  }
}

// POST - Neuen Kunden erstellen
export async function POST(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const body = await request.json();
    
    const response = await fetch(`${CLOCKODO_API_BASE}/customers`, {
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
    console.error('Error creating customer:', error);
    return NextResponse.json(
      { error: 'Failed to create customer', details: error.message },
      { status: 500 }
    );
  }
}

// PUT - Kunden bearbeiten
export async function PUT(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const body = await request.json();
    const { id, ...customerData } = body;
    
    if (!id) {
      return NextResponse.json(
        { error: 'Customer ID is required' },
        { status: 400 }
      );
    }
    
    const response = await fetch(`${CLOCKODO_API_BASE}/customers/${id}`, {
      method: 'PUT',
      headers: clockodoHeaders,
      body: JSON.stringify(customerData)
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error updating customer:', error);
    return NextResponse.json(
      { error: 'Failed to update customer', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Kunden löschen
export async function DELETE(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Customer ID is required' },
        { status: 400 }
      );
    }
    
    const response = await fetch(`${CLOCKODO_API_BASE}/customers/${id}`, {
      method: 'DELETE',
      headers: clockodoHeaders
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error deleting customer:', error);
    return NextResponse.json(
      { error: 'Failed to delete customer', details: error.message },
      { status: 500 }
    );
  }
}
