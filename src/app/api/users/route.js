import { createUser, getAllUsers } from '@/lib/database';
import { requireAuth } from '@/lib/auth';

// GET - Alle Benutzer abrufen
export async function GET(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const users = await getAllUsers();
    
    return new Response(
      JSON.stringify({ success: true, users }),
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
    
  } catch (error) {
    console.error('Error fetching users:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// POST - Neuen Benutzer erstellen
export async function POST(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const { username, password, email, role } = await request.json();
    
    if (!username || !password) {
      return new Response(
        JSON.stringify({ error: 'Benutzername und Passwort sind erforderlich' }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    
    if (password.length < 6) {
      return new Response(
        JSON.stringify({ error: 'Passwort muss mindestens 6 Zeichen lang sein' }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    
    const userId = await createUser(username, password, email, role);
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Benutzer erfolgreich erstellt',
        userId 
      }),
      { 
        status: 201,
        headers: { 'Content-Type': 'application/json' }
      }
    );
    
  } catch (error) {
    console.error('Error creating user:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Fehler beim Erstellen des Benutzers' 
      }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
