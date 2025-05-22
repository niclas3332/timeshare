'use client';

import { useState, useEffect } from 'react';

export function useTimeEntryData(project, customer, currentDate, isSharedView, shareId, token) {
  const [timeEntries, setTimeEntries] = useState([]);
  const [projects, setProjects] = useState({});
  const [customers, setCustomers] = useState({});
  const [loading, setLoading] = useState(true);

  const loadProjects = async () => {
    try {
      let url, headers = {};

      if (isSharedView && shareId) {
        url = `/api/clockodo/shared/${shareId}/projects`;
      } else {
        url = '/api/clockodo/projects';
        headers = { 'Authorization': `Bearer ${token}` };
      }

      const response = await fetch(url, { headers });
      if (response.ok) {
        const data = await response.json();
        const projectsMap = {};
        data.projects?.forEach(p => {
          projectsMap[p.id] = p;
        });
        setProjects(projectsMap);
      }
    } catch (error) {
      console.error('Fehler beim Laden der Projekte:', error);
    }
  };

  const loadCustomers = async () => {
    try {
      let url, headers = {};

      if (isSharedView && shareId) {
        url = `/api/clockodo/shared/${shareId}/customers`;
      } else {
        url = '/api/clockodo/customers';
        headers = { 'Authorization': `Bearer ${token}` };
      }

      const response = await fetch(url, { headers });
      if (response.ok) {
        const data = await response.json();
        const customersMap = {};
        data.customers?.forEach(c => {
          customersMap[c.id] = c;
        });
        setCustomers(customersMap);
      }
    } catch (error) {
      console.error('Fehler beim Laden der Kunden:', error);
    }
  };

  const loadTimeEntries = async () => {
    try {
      setLoading(true);

      // Lade Projekte und Kunden parallel
      await Promise.all([loadProjects(), loadCustomers()]);

      const { startDate, endDate } = getDateRange(currentDate, 'month');

      // URL Parameter richtig formatieren
      const params = new URLSearchParams({
        time_since: startDate.toISOString(),
        time_until: endDate.toISOString()
      });

      let url;
      let headers = {};

      if (isSharedView && shareId) {
        // Für geteilte Ansichten - keine Authentifizierung erforderlich
        url = `/api/clockodo/shared/${shareId}/entries?${params.toString()}`;
      } else {
        // Für normale Ansichten - Authentifizierung erforderlich
        if (project) {
          params.append('projects_id', project.id);
        } else if (customer) {
          params.append('customers_id', customer.id);
        }

        url = `/api/clockodo/entries?${params.toString()}`;
        headers = {
          'Authorization': `Bearer ${token}`
        };
      }

      console.log('Frontend API URL:', url);

      const response = await fetch(url, { headers });
      const data = await response.json();

      if (response.ok) {
        setTimeEntries(data.entries || []);
      } else {
        console.error('API Error:', data);
        setTimeEntries([]);
      }
    } catch (error) {
      console.error('Fehler beim Laden der Zeiteinträge:', error);
      setTimeEntries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTimeEntries();
  }, [project, customer, currentDate]);

  return {
    timeEntries,
    projects,
    customers,
    loading,
    loadTimeEntries
  };
}

function getDateRange(currentDate, viewMode) {
  if (viewMode === 'month') {
    const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59);
    return { startDate, endDate };
  } else {
    const startDate = new Date(currentDate);
    startDate.setDate(currentDate.getDate() - currentDate.getDay() + 1);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    endDate.setHours(23, 59, 59, 999);

    return { startDate, endDate };
  }
}
