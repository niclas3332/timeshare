'use client';

import { useState, useEffect } from 'react';

export default function CustomerList({ customers, onCustomerSelect, projects = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProject, setSelectedProject] = useState('all');

  // Erstelle eine Zuordnung von Customer-IDs zu deren Projekten
  const getProjectsForCustomer = (customerId) => {
    return projects.filter(project => project.customers_id === customerId);
  };

  // Filter Kunden basierend auf Suchbegriff und Projektfilter
  const filteredCustomers = customers.filter(customer => {
    // Text-Filter
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer.number && customer.number.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (!matchesSearch) return false;
    
    // Projekt-Filter
    if (selectedProject === 'all') return true;
    
    const customerProjects = getProjectsForCustomer(customer.id);
    return customerProjects.some(project => project.id.toString() === selectedProject);
  });

  // Alle verfügbaren Projekte für Filter-Dropdown
  const availableProjects = projects.filter(project => 
    customers.some(customer => customer.id === project.customers_id)
  );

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

  const formatDate = (dateString) => {
    if (!dateString) return 'Nicht gesetzt';
    return new Date(dateString).toLocaleDateString('de-DE');
  };

  return (
    <div className="space-y-6">
      {/* Header mit Such- und Filterfunktion */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <label htmlFor="customer-search" className="sr-only">Kunden suchen</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              id="customer-search"
              type="text"
              placeholder="Kunden suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
        
        {/* Projekt-Filter */}
        <div className="sm:w-64">
          <label htmlFor="project-filter" className="sr-only">Nach Projekt filtern</label>
          <select
            id="project-filter"
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="block w-full py-2 px-3 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">Alle Projekte</option>
            {availableProjects.map(project => (
              <option key={project.id} value={project.id.toString()}>
                {project.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Kunden Liste */}
      <div className="bg-white shadow-sm rounded-lg overflow-hidden">
        <ul className="divide-y divide-gray-200">
          {filteredCustomers.map(customer => (
            <li 
              key={customer.id}
              className="hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => onCustomerSelect(customer)}
            >
              <div className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <span className="text-blue-800 font-medium text-sm">
                            {customer.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-lg font-medium text-gray-900 truncate">
                          {customer.name}
                        </p>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          {customer.number && (
                            <span>Nr: {customer.number}</span>
                          )}
                          <span>•</span>
                          <span>Erstellt: {formatDate(customer.created)}</span>
                          <span>•</span>
                          <span>{getProjectsForCustomer(customer.id).length} Projekt(e)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    {getStatusBadge(customer.active)}
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Zeiteinträge anzeigen →
                    </button>
                  </div>
                </div>

                {/* Projekte des Kunden anzeigen */}
                {getProjectsForCustomer(customer.id).length > 0 && (
                  <div className="mt-3 ml-13">
                    <div className="flex flex-wrap gap-2">
                      {getProjectsForCustomer(customer.id).slice(0, 3).map(project => (
                        <span 
                          key={project.id}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {project.name}
                        </span>
                      ))}
                      {getProjectsForCustomer(customer.id).length > 3 && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          +{getProjectsForCustomer(customer.id).length - 3} weitere
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {customer.note && (
                  <div className="mt-3 ml-13">
                    <p className="text-sm text-gray-600">
                      {customer.note}
                    </p>
                  </div>
                )}

                {/* Kontaktinformationen */}
                <div className="mt-3 ml-13 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {customer.email && (
                    <div className="flex items-center text-sm text-gray-600">
                      <svg className="mr-2 h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                      {customer.email}
                    </div>
                  )}
                  
                  {customer.phone && (
                    <div className="flex items-center text-sm text-gray-600">
                      <svg className="mr-2 h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                      </svg>
                      {customer.phone}
                    </div>
                  )}

                  {(customer.city || customer.zip) && (
                    <div className="flex items-center text-sm text-gray-600">
                      <svg className="mr-2 h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                      {customer.zip} {customer.city}
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {filteredCustomers.length === 0 && (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">Keine Kunden gefunden</h3>
          <p className="mt-1 text-sm text-gray-500">
            Keine Kunden entsprechen Ihren Suchkriterien.
          </p>
        </div>
      )}
    </div>
  );
}
