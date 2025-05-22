// API für Abwesenheiten (Absences)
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

// GET - Alle Abwesenheiten abrufen
export async function GET(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const { searchParams } = new URL(request.url);
    const year = searchParams.get('year') || new Date().getFullYear();
    const usersId = searchParams.get('users_id');
    
    let url = `${CLOCKODO_API_BASE}/absences?year=${year}`;
    if (usersId) {
      url += `&filter[users_id]=${usersId}`;
    }
    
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
    console.error('Error fetching absences:', error);
    return NextResponse.json(
      { error: 'Failed to fetch absences', details: error.message },
      { status: 500 }
    );
  }
}

// POST - Neue Abwesenheit erstellen
export async function POST(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const body = await request.json();
    
    const response = await fetch(`${CLOCKODO_API_BASE}/absences`, {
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
    console.error('Error creating absence:', error);
    return NextResponse.json(
      { error: 'Failed to create absence', details: error.message },
      { status: 500 }
    );
  }
}

// PUT - Abwesenheit bearbeiten
export async function PUT(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const body = await request.json();
    const { id, ...absenceData } = body;
    
    if (!id) {
      return NextResponse.json(
        { error: 'Absence ID is required' },
        { status: 400 }
      );
    }
    
    const response = await fetch(`${CLOCKODO_API_BASE}/absences/${id}`, {
      method: 'PUT',
      headers: clockodoHeaders,
      body: JSON.stringify(absenceData)
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error updating absence:', error);
    return NextResponse.json(
      { error: 'Failed to update absence', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Abwesenheit löschen
export async function DELETE(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Absence ID is required' },
        { status: 400 }
      );
    }
    
    const response = await fetch(`${CLOCKODO_API_BASE}/absences/${id}`, {
      method: 'DELETE',
      headers: clockodoHeaders
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error deleting absence:', error);
    return NextResponse.json(
      { error: 'Failed to delete absence', details: error.message },
      { status: 500 }
    );
  }
}
