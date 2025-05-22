// API für Stoppuhr-Steuerung (Clock)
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

// GET - Aktuellen Stoppuhr-Status abrufen
export async function GET(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const response = await fetch(`${CLOCKODO_API_BASE}/clock`, {
      method: 'GET',
      headers: clockodoHeaders
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching clock status:', error);
    return NextResponse.json(
      { error: 'Failed to fetch clock status', details: error.message },
      { status: 500 }
    );
  }
}

// POST - Stoppuhr starten
export async function POST(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const body = await request.json();
    const { action, ...clockData } = body;
    
    if (action === 'start') {
      // Stoppuhr starten
      const response = await fetch(`${CLOCKODO_API_BASE}/clock`, {
        method: 'POST',
        headers: clockodoHeaders,
        body: JSON.stringify(clockData)
      });

      if (!response.ok) {
        throw new Error(`Clockodo API Error: ${response.status}`);
      }

      const data = await response.json();
      return NextResponse.json(data);
    } else if (action === 'stop') {
      // Stoppuhr stoppen
      const response = await fetch(`${CLOCKODO_API_BASE}/clock`, {
        method: 'DELETE',
        headers: clockodoHeaders
      });

      if (!response.ok) {
        throw new Error(`Clockodo API Error: ${response.status}`);
      }

      const data = await response.json();
      return NextResponse.json(data);
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Use "start" or "stop"' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error controlling clock:', error);
    return NextResponse.json(
      { error: 'Failed to control clock', details: error.message },
      { status: 500 }
    );
  }
}

// PUT - Laufende Stoppuhr bearbeiten
export async function PUT(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const body = await request.json();
    
    const response = await fetch(`${CLOCKODO_API_BASE}/clock`, {
      method: 'PUT',
      headers: clockodoHeaders,
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error updating clock:', error);
    return NextResponse.json(
      { error: 'Failed to update clock', details: error.message },
      { status: 500 }
    );
  }
}
