// API für Leistungen/Services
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

// GET - Alle Services abrufen
export async function GET(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const response = await fetch(`${CLOCKODO_API_BASE}/services`, {
      method: 'GET',
      headers: clockodoHeaders
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching services:', error);
    return NextResponse.json(
      { error: 'Failed to fetch services', details: error.message },
      { status: 500 }
    );
  }
}

// POST - Neuen Service erstellen
export async function POST(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const body = await request.json();
    
    const response = await fetch(`${CLOCKODO_API_BASE}/services`, {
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
    console.error('Error creating service:', error);
    return NextResponse.json(
      { error: 'Failed to create service', details: error.message },
      { status: 500 }
    );
  }
}

// PUT - Service bearbeiten
export async function PUT(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const body = await request.json();
    const { id, ...serviceData } = body;
    
    if (!id) {
      return NextResponse.json(
        { error: 'Service ID is required' },
        { status: 400 }
      );
    }
    
    const response = await fetch(`${CLOCKODO_API_BASE}/services/${id}`, {
      method: 'PUT',
      headers: clockodoHeaders,
      body: JSON.stringify(serviceData)
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error updating service:', error);
    return NextResponse.json(
      { error: 'Failed to update service', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Service löschen
export async function DELETE(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Service ID is required' },
        { status: 400 }
      );
    }
    
    const response = await fetch(`${CLOCKODO_API_BASE}/services/${id}`, {
      method: 'DELETE',
      headers: clockodoHeaders
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error deleting service:', error);
    return NextResponse.json(
      { error: 'Failed to delete service', details: error.message },
      { status: 500 }
    );
  }
}
