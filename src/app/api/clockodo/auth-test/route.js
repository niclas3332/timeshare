// Einfacher Authentifizierungs-Test
import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';

const CLOCKODO_API_BASE = 'https://my.clockodo.com/api/v2';
const API_USER = process.env.CLOCKODO_API_USER || 'niclas@niclas.xyz';
const API_KEY = process.env.CLOCKODO_API_KEY || 'c6b964bfc30e417b3ee15abaeadbee54';

export async function GET(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    // Teste einfachsten Endpunkt - users
    const url = `${CLOCKODO_API_BASE}/users`;
    const headers = {
      'X-ClockodoApiUser': API_USER,
      'X-ClockodoApiKey': API_KEY,
      'X-Clockodo-External-Application': 'TimeShare;niclas@niclas.xyz'
    };

    console.log('=== AUTH TEST ===');
    console.log('URL:', url);
    console.log('API_USER:', API_USER);
    console.log('API_KEY present:', !!API_KEY);
    console.log('Headers:', headers);

    const response = await fetch(url, {
      method: 'GET',
      headers: headers
    });

    const responseText = await response.text();
    
    console.log('Response Status:', response.status);
    console.log('Response Headers:', Object.fromEntries(response.headers.entries()));
    console.log('Response Body:', responseText);

    return NextResponse.json({
      test: 'Clockodo Authentication Test',
      config: {
        api_user: API_USER,
        api_key_length: API_KEY?.length || 0,
        api_base: CLOCKODO_API_BASE
      },
      response: {
        status: response.status,
        ok: response.ok,
        headers: Object.fromEntries(response.headers.entries()),
        body: response.ok ? JSON.parse(responseText) : responseText
      }
    });

  } catch (error) {
    console.error('Auth test error:', error);
    return NextResponse.json({
      error: 'Authentication test failed',
      details: error.message,
      config: {
        api_user: API_USER,
        api_key_set: !!API_KEY,
        api_base: CLOCKODO_API_BASE
      }
    }, { status: 500 });
  }
}
