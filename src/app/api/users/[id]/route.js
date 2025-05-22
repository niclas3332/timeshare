import { updateUser, deleteUser, changeUserPassword } from '@/lib/database';
import { requireAuth } from '@/lib/auth';

// PUT - Benutzer aktualisieren
export async function PUT(request, { params }) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const { id } = params;
    const body = await request.json();
    
    if (body.password) {
      // Passwort ändern
      await changeUserPassword(parseInt(id), body.password);
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Passwort erfolgreich geändert' 
        }),
        { 
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    } else {
      // Andere Felder aktualisieren
      const { password, ...updates } = body;
      updateUser(parseInt(id), updates);
      
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Benutzer erfolgreich aktualisiert' 
        }),
        { 
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    
  } catch (error) {
    console.error('Error updating user:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Fehler beim Aktualisieren des Benutzers' 
      }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// DELETE - Benutzer deaktivieren
export async function DELETE(request, { params }) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const { id } = params;
    
    deleteUser(parseInt(id));
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Benutzer erfolgreich deaktiviert' 
      }),
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
    
  } catch (error) {
    console.error('Error deleting user:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Fehler beim Deaktivieren des Benutzers' 
      }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
