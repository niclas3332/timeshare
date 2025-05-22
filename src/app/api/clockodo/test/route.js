// Test-Route für Clockodo API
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

export async function GET(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  try {
    console.log('Testing Clockodo API connection...');
    console.log('API User:', API_USER);
    console.log('API Key:', API_KEY ? `${API_KEY.substring(0, 8)}...` : 'NOT SET');
    console.log('Headers:', clockodoHeaders);
    
    // Test verschiedene Endpunkte
    const tests = [
      { name: 'Users', url: `${CLOCKODO_API_BASE}/users` },
      { name: 'Services', url: `${CLOCKODO_API_BASE}/services` },
      { name: 'Customers', url: `${CLOCKODO_API_BASE}/customers` },
    ];
    
    const results = {};
    
    for (const test of tests) {
      try {
        console.log(`Testing ${test.name}:`, test.url);
        
        const response = await fetch(test.url, {
          method: 'GET',
          headers: clockodoHeaders
        });
        
        const responseText = await response.text();
        
        results[test.name] = {
          status: response.status,
          ok: response.ok,
          headers: Object.fromEntries(response.headers.entries()),
          body: response.ok ? JSON.parse(responseText) : responseText
        };
        
        console.log(`${test.name} Result:`, {
          status: response.status,
          ok: response.ok,
          bodyLength: responseText.length
        });
        
      } catch (error) {
        results[test.name] = {
          error: error.message
        };
        console.error(`${test.name} Error:`, error.message);
      }
    }
    
    return NextResponse.json({
      message: 'Clockodo API Test Results',
      config: {
        api_user: API_USER,
        api_key_set: !!API_KEY,
        api_base: CLOCKODO_API_BASE
      },
      results
    });
    
  } catch (error) {
    console.error('Test Error:', error);
    return NextResponse.json(
      { error: 'Test failed', details: error.message },
      { status: 500 }
    );
  }
}
