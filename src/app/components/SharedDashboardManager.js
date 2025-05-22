'use client';

import { useState, useEffect } from 'react';

export default function SharedDashboardManager({ projects, customers, token }) {
  const [sharedLinks, setSharedLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [selectedType, setSelectedType] = useState('project');
  const [selectedEntity, setSelectedEntity] = useState('');
  const [expiresInDays, setExpiresInDays] = useState('');

  useEffect(() => {
    loadSharedLinks();
  }, []);

  const loadSharedLinks = async () => {
    try {
      const response = await fetch('/api/shared-links', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSharedLinks(data.links || []);
      }
    } catch (error) {
      console.error('Error loading shared links:', error);
    } finally {
      setLoading(false);
    }
  };

  const createSharedLink = async () => {
    if (!selectedEntity) {
      alert('Bitte wählen Sie ein Projekt oder einen Kunden aus.');
      return;
    }

    setCreating(true);

    try {
      const entityData = selectedType === 'project' 
        ? projects.find(p => p.id.toString() === selectedEntity)
        : customers.find(c => c.id.toString() === selectedEntity);

      const response = await fetch('/api/shared-links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          type: selectedType,
          entityId: parseInt(selectedEntity),
          entityName: entityData?.name || '',
          expiresInDays: expiresInDays ? parseInt(expiresInDays) : null
        })
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Geteilter Link erstellt!\n\nURL: ${data.url}\n\nDieser Link kann ohne Anmeldung verwendet werden.`);
        loadSharedLinks();
        setSelectedEntity('');
        setExpiresInDays('');
      }
    } catch (error) {
      console.error('Error creating shared link:', error);
      alert('Fehler beim Erstellen des geteilten Links.');
    } finally {
      setCreating(false);
    }
  };

  const deleteSharedLink = async (linkId) => {
    if (!confirm('Möchten Sie diesen geteilten Link wirklich löschen?')) {
      return;
    }

    try {
      const response = await fetch(`/api/shared-links?id=${linkId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        loadSharedLinks();
      }
    } catch (error) {
      console.error('Error deleting shared link:', error);
      alert('Fehler beim Löschen des geteilten Links.');
    }
  };

  const copyToClipboard = (url) => {
    navigator.clipboard.writeText(url).then(() => {
      alert('Link in Zwischenablage kopiert!');
    });
  };

  const getEntityOptions = () => {
    if (selectedType === 'project') {
      return projects.map(project => ({
        id: project.id,
        name: project.name,
        customer: customers.find(c => c.id === project.customers_id)?.name || 'Unbekannt'
      }));
    } else {
      return customers.map(customer => ({
        id: customer.id,
        name: customer.name
      }));
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-600">Lade geteilte Links...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Create new shared link */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Neuen geteilten Link erstellen
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Typ
            </label>
            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setSelectedEntity('');
              }}
              className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="project">Projekt</option>
              <option value="customer">Kunde</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {selectedType === 'project' ? 'Projekt' : 'Kunde'}
            </label>
            <select
              value={selectedEntity}
              onChange={(e) => setSelectedEntity(e.target.value)}
              className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="">Bitte wählen...</option>
              {getEntityOptions().map(entity => (
                <option key={entity.id} value={entity.id}>
                  {entity.name}
                  {entity.customer && ` (${entity.customer})`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ablauf (Tage)
            </label>
            <input
              type="number"
              min="1"
              value={expiresInDays}
              onChange={(e) => setExpiresInDays(e.target.value)}
              placeholder="Optional"
              className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={createSharedLink}
              disabled={creating || !selectedEntity}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {creating ? 'Erstelle...' : 'Link erstellen'}
            </button>
          </div>
        </div>
      </div>

      {/* Existing shared links */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Vorhandene geteilte Links ({sharedLinks.length})
        </h3>

        {sharedLinks.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            Noch keine geteilten Links erstellt.
          </p>
        ) : (
          <div className="space-y-4">
            {sharedLinks.map(link => {
              const url = `${window.location.origin}/shared/${link.id}`;
              const isExpired = link.expires_at && new Date(link.expires_at) < new Date();
              
              return (
                <div 
                  key={link.id} 
                  className={`border rounded-lg p-4 ${isExpired ? 'bg-red-50 border-red-200' : 'border-gray-200'}`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          link.type === 'project' 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {link.type === 'project' ? 'Projekt' : 'Kunde'}
                        </span>
                        <h4 className="font-medium text-gray-900">{link.entity_name}</h4>
                        {isExpired && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Abgelaufen
                          </span>
                        )}
                      </div>
                      
                      <div className="mt-2 text-sm text-gray-600">
                        <div>Erstellt: {new Date(link.created_at).toLocaleDateString('de-DE')}</div>
                        {link.expires_at && (
                          <div>Läuft ab: {new Date(link.expires_at).toLocaleDateString('de-DE')}</div>
                        )}
                      </div>
                      
                      <div className="mt-2">
                        <code className="bg-gray-100 px-2 py-1 rounded text-sm break-all">
                          {url}
                        </code>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => copyToClipboard(url)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Kopieren
                      </button>
                      <button
                        onClick={() => deleteSharedLink(link.id)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Löschen
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
