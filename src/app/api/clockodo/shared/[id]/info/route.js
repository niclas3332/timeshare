// API für geteilte Kalenderansichten - Basis-Informationen
import { NextResponse } from 'next/server';
import { getSharedLink } from '@/lib/database';

// Clockodo hat /api/v2/customers und /api/v2/projects abgeschaltet (410).
// Kunden: v3, Projekte: v4. Beide liefern { data: ... }.
const CUSTOMERS_API = 'https://my.clockodo.com/api/v3';
const PROJECTS_API = 'https://my.clockodo.com/api/v4';
const API_USER = process.env.CLOCKODO_API_USER;
const API_KEY = process.env.CLOCKODO_API_KEY;

const clockodoHeaders = {
  'X-ClockodoApiUser': API_USER,
  'X-ClockodoApiKey': API_KEY,
  'X-Clockodo-External-Application': 'TimeShare;niclas@niclas.xyz',
  'Content-Type': 'application/json'
};

export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    // Verify shared link
    const sharedLink = await getSharedLink(id);
    if (!sharedLink) {
      return NextResponse.json(
        { error: 'Shared link not found or expired' },
        { status: 404 }
      );
    }
    
    // Fetch relevant data based on shared link type
    let entityData = null;
    let relatedData = null;
    
    if (sharedLink.type === 'project') {
      // Fetch project details
      const projectResponse = await fetch(`${PROJECTS_API}/projects/${sharedLink.entity_id}`, {
        method: 'GET',
        headers: clockodoHeaders,
        next: {revalidate: 6000},
      });
      
      if (projectResponse.ok) {
        const projectData = await projectResponse.json();
        entityData = projectData.data;
        
        // Also fetch customer info for the project
        if (entityData.customers_id) {
          const customerResponse = await fetch(`${CUSTOMERS_API}/customers/${entityData.customers_id}`, {
            method: 'GET',
            headers: clockodoHeaders,
            next: {revalidate: 6000},
          });
          
          if (customerResponse.ok) {
            const customerData = await customerResponse.json();
            relatedData = customerData.data;
          }
        }
      }
    } else if (sharedLink.type === 'customer') {
      // Fetch customer details
      const customerResponse = await fetch(`${CUSTOMERS_API}/customers/${sharedLink.entity_id}`, {
        method: 'GET',
        headers: clockodoHeaders,
        next: {revalidate: 6000},
      });
      
      if (customerResponse.ok) {
        const customerData = await customerResponse.json();
        entityData = customerData.data;
        
        // Also fetch projects for this customer
        const projectsResponse = await fetch(`${PROJECTS_API}/projects?filter[customers_id]=${sharedLink.entity_id}`, {
          method: 'GET',
          headers: clockodoHeaders,
          next: {revalidate: 6000},
        });
        
        if (projectsResponse.ok) {
          const projectsData = await projectsResponse.json();
          relatedData = projectsData.data || [];
        }
      }
    }
    
    return NextResponse.json({
      shared_link: {
        type: sharedLink.type,
        entity_id: sharedLink.entity_id,
        entity_name: sharedLink.entity_name,
        created_at: sharedLink.created_at,
        expires_at: sharedLink.expires_at
      },
      entity_data: entityData,
      related_data: relatedData
    });
    
  } catch (error) {
    console.error('Error fetching shared info:', error);
    return NextResponse.json(
      { error: 'Failed to fetch shared info', details: error.message },
      { status: 500 }
    );
  }
}
