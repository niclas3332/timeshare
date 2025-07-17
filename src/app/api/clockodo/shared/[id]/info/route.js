// API für geteilte Kalenderansichten - Basis-Informationen
import { NextResponse } from 'next/server';
import { getSharedLink } from '@/lib/database';

const CLOCKODO_API_BASE = 'https://my.clockodo.com/api/v2';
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
      const projectResponse = await fetch(`${CLOCKODO_API_BASE}/projects/${sharedLink.entity_id}`, {
        method: 'GET',
        headers: clockodoHeaders,
        next: {revalidate: 6000},
      });
      
      if (projectResponse.ok) {
        const projectData = await projectResponse.json();
        entityData = projectData.project;
        
        // Also fetch customer info for the project
        if (entityData.customers_id) {
          const customerResponse = await fetch(`${CLOCKODO_API_BASE}/customers/${entityData.customers_id}`, {
            method: 'GET',
            headers: clockodoHeaders,
            next: {revalidate: 6000},
          });
          
          if (customerResponse.ok) {
            const customerData = await customerResponse.json();
            relatedData = customerData.customer;
          }
        }
      }
    } else if (sharedLink.type === 'customer') {
      // Fetch customer details
      const customerResponse = await fetch(`${CLOCKODO_API_BASE}/customers/${sharedLink.entity_id}`, {
        method: 'GET',
        headers: clockodoHeaders,
        next: {revalidate: 6000},
      });
      
      if (customerResponse.ok) {
        const customerData = await customerResponse.json();
        entityData = customerData.customer;
        
        // Also fetch projects for this customer
        const projectsResponse = await fetch(`${CLOCKODO_API_BASE}/projects?filter[customers_id]=${sharedLink.entity_id}`, {
          method: 'GET',
          headers: clockodoHeaders,
          next: {revalidate: 6000},
        });
        
        if (projectsResponse.ok) {
          const projectsData = await projectsResponse.json();
          relatedData = projectsData.projects || [];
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
