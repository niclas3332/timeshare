// API für Projekte (Projects)
import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';

// Clockodo hat /api/v2/projects abgeschaltet (410). v4 liefert { paging, data: [...] }.
const CLOCKODO_API_BASE = 'https://my.clockodo.com/api/v4';
const API_USER = process.env.CLOCKODO_API_USER;
const API_KEY = process.env.CLOCKODO_API_KEY;

const clockodoHeaders = {
  'X-ClockodoApiUser': API_USER,
  'X-ClockodoApiKey': API_KEY,
  'X-Clockodo-External-Application': 'TimeShare;niclas@niclas.xyz',
  'Content-Type': 'application/json'
};

// GET - Alle Projekte abrufen
export async function GET(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || 1;
    const customersId = searchParams.get('customers_id');
    
    let url = `${CLOCKODO_API_BASE}/projects?page=${page}`;
    if (customersId) {
      url += `&filter[customers_id]=${customersId}`;
    }
    
    const response = await fetch(url, {
      method: 'GET',
      headers: clockodoHeaders
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    // Das Frontend erwartet die Liste unter "projects" (Format von v2).
    return NextResponse.json({ paging: data.paging, projects: data.data ?? [] });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      { error: 'Failed to fetch projects', details: error.message },
      { status: 500 }
    );
  }
}

// POST - Neues Projekt erstellen
export async function POST(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const body = await request.json();
    
    const response = await fetch(`${CLOCKODO_API_BASE}/projects`, {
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
    console.error('Error creating project:', error);
    return NextResponse.json(
      { error: 'Failed to create project', details: error.message },
      { status: 500 }
    );
  }
}

// PUT - Projekt bearbeiten
export async function PUT(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const body = await request.json();
    const { id, ...projectData } = body;
    
    if (!id) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      );
    }
    
    const response = await fetch(`${CLOCKODO_API_BASE}/projects/${id}`, {
      method: 'PUT',
      headers: clockodoHeaders,
      body: JSON.stringify(projectData)
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error updating project:', error);
    return NextResponse.json(
      { error: 'Failed to update project', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Projekt löschen
export async function DELETE(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      );
    }
    
    const response = await fetch(`${CLOCKODO_API_BASE}/projects/${id}`, {
      method: 'DELETE',
      headers: clockodoHeaders
    });

    if (!response.ok) {
      throw new Error(`Clockodo API Error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error deleting project:', error);
    return NextResponse.json(
      { error: 'Failed to delete project', details: error.message },
      { status: 500 }
    );
  }
}
