'use client';

import { useState } from 'react';

export default function ProjectList({ projects, customers, onProjectSelect }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomerFilter, setSelectedCustomerFilter] = useState('');

  // Filter projekte basierend auf Suchbegriff und Kunde
  const filteredProjects = projects.filter(project => {
    const customer = customers.find(c => c.id === project.customers_id);
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customer?.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCustomer = !selectedCustomerFilter || project.customers_id.toString() === selectedCustomerFilter;
    
    return matchesSearch && matchesCustomer;
  });

  const getCustomerName = (customerId) => {
    return customers.find(c => c.id === customerId)?.name || 'Unbekannt';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Nicht gesetzt';
    return new Date(dateString).toLocaleDateString('de-DE');
  };

  const getStatusBadge = (active) => {
    return active ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        Aktiv
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
        Inaktiv
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header mit Suchfunktion */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <label htmlFor="search" className="sr-only">Projekte suchen</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              id="search"
              type="text"
              placeholder="Projekte oder Kunden suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
        
        <div className="sm:w-64">
          <label htmlFor="customer-filter" className="sr-only">Nach Kunde filtern</label>
          <select
            id="customer-filter"
            value={selectedCustomerFilter}
            onChange={(e) => setSelectedCustomerFilter(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Alle Kunden</option>
            {customers.map(customer => (
              <option key={customer.id} value={customer.id}>
                {customer.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Projekte Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map(project => (
          <div
            key={project.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => onProjectSelect(project)}
          >
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-medium text-gray-900 truncate">
                    {project.name}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {getCustomerName(project.customers_id)}
                  </p>
                </div>
                <div className="ml-4 flex-shrink-0">
                  {getStatusBadge(project.active)}
                </div>
              </div>

              {project.note && (
                <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                  {project.note}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                <span>
                  Erstellt: {formatDate(project.created)}
                </span>
                {project.budget_money && (
                  <span className="text-blue-600 font-medium">
                    Budget: {(project.budget_money / 100).toFixed(2)}€
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div className="text-xs text-gray-400">
                  ID: {project.id}
                </div>
                <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                  Zeiteinträge anzeigen →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">Keine Projekte gefunden</h3>
          <p className="mt-1 text-sm text-gray-500">
            Keine Projekte entsprechen Ihren Suchkriterien.
          </p>
        </div>
      )}
    </div>
  );
}
