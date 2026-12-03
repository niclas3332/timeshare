import { createSharedLink, getSharedLinks, deleteSharedLink } from '@/lib/database';
import { requireAuth } from '@/lib/auth';

export async function GET(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const links = await getSharedLinks();
    
    return new Response(
      JSON.stringify({ success: true, links }),
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
    
  } catch (error) {
    console.error('Error fetching shared links:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

export async function POST(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const { type, entityId, entityName, expiresInDays } = await request.json();
    
    if (!type || !entityId || !entityName) {
      return new Response(
        JSON.stringify({ error: 'Type, entityId, and entityName are required' }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    
    if (!['project', 'customer'].includes(type)) {
      return new Response(
        JSON.stringify({ error: 'Type must be either "project" or "customer"' }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    
    const linkId = await createSharedLink(type, entityId, entityName, expiresInDays);
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        linkId,
        url: `${(process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '')}/shared/${linkId}`
      }),
      { 
        status: 201,
        headers: { 'Content-Type': 'application/json' }
      }
    );
    
  } catch (error) {
    console.error('Error creating shared link:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

export async function DELETE(request) {
  const authResponse = requireAuth(request);
  if (authResponse) return authResponse;
  
  try {
    const url = new URL(request.url);
    const linkId = url.searchParams.get('id');
    
    if (!linkId) {
      return new Response(
        JSON.stringify({ error: 'Link ID is required' }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    
    await deleteSharedLink(linkId);
    
    return new Response(
      JSON.stringify({ success: true }),
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
    
  } catch (error) {
    console.error('Error deleting shared link:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
