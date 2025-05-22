'use client';

import { useState, useEffect } from 'react';
import TimeEntryCalendar from './TimeEntryCalendar';

export default function SharedCalendarView({ shareId }) {
  const [sharedInfo, setSharedInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadSharedInfo();
  }, [shareId]);

  const loadSharedInfo = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/clockodo/shared/${shareId}/info`);
      const data = await response.json();
      
      if (response.ok) {
        setSharedInfo(data);
      } else {
        setError(data.error || 'Fehler beim Laden der geteilten Ansicht');
      }
    } catch (error) {
      console.error('Error loading shared info:', error);
      setError('Verbindungsfehler. Bitte versuchen Sie es erneut.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Lade geteilte Kalenderansicht...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <div className="rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Geteilte Ansicht nicht verfügbar
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  {error}
                </div>
                <div className="mt-4">
                  <button
                    onClick={loadSharedInfo}
                    className="text-sm bg-red-100 px-3 py-2 rounded-md text-red-800 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    Erneut versuchen
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { shared_link, entity_data, related_data } = sharedInfo;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">TimeShare</h1>
              <span className="ml-2 text-sm text-gray-500">Geteilte Kalenderansicht</span>
            </div>
            
            <div className="text-sm text-gray-600">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                shared_link.type === 'project' 
                  ? 'bg-blue-100 text-blue-800' 
                  : 'bg-green-100 text-green-800'
              }`}>
                {shared_link.type === 'project' ? 'Projekt' : 'Kunde'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Shared Info */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {shared_link.entity_name}
              </h2>
              {shared_link.type === 'project' && related_data && (
                <p className="text-gray-600">
                  Kunde: {related_data.name}
                </p>
              )}
              {shared_link.type === 'customer' && related_data && (
                <p className="text-gray-600">
                  {related_data.length} {related_data.length === 1 ? 'Projekt' : 'Projekte'}
                </p>
              )}
            </div>
            
            <div className="text-sm text-gray-500">
              {shared_link.expires_at ? (
                <div>
                  Läuft ab: {new Date(shared_link.expires_at).toLocaleDateString('de-DE')}
                </div>
              ) : (
                <div>Kein Ablaufdatum</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TimeEntryCalendar 
          project={shared_link.type === 'project' ? { 
            id: shared_link.entity_id, 
            name: shared_link.entity_name,
            customers_id: entity_data?.customers_id
          } : null}
          customer={shared_link.type === 'customer' ? { 
            id: shared_link.entity_id, 
            name: shared_link.entity_name 
          } : null}
          isSharedView={true}
          shareId={shareId}
          onBack={null} // No back button in shared view
        />
      </main>
    </div>
  );
}
