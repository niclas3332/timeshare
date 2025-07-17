import { getSharedLink } from '@/lib/database';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    const link = await getSharedLink(id);
    if (!link) {
      return new Response(
        JSON.stringify({ error: 'Shared link not found or expired' }),
        { 
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
    
    return new Response(
      JSON.stringify({ success: true, link }),
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
    
  } catch (error) {
    console.error('Error fetching shared link:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
