'use client';

import { useState, useEffect } from 'react';
import Login from './Login';
import ProjectList from './ProjectList';
import CustomerList from './CustomerList';
import TimeEntryCalendar from './TimeEntryCalendar';
import SharedDashboardManager from './SharedDashboardManager';
import UserManagement from './UserManagement';

export default function Dashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [activeTab, setActiveTab] = useState('projects');
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [projects, setProjects] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);

  // Check for existing authentication on component mount
  useEffect(() => {
    const checkAuth = async () => {
      const savedToken = localStorage.getItem('auth_token');
      const savedUser = localStorage.getItem('user');
      
      if (savedToken && savedUser) {
        try {
          const response = await fetch('/api/auth/verify', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ token: savedToken }),
          });
          
          if (response.ok) {
            const data = await response.json();
            setUser(data.user);
            setToken(savedToken);
            setIsAuthenticated(true);
          } else {
            // Token is invalid, clear storage
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');
          }
        } catch (error) {
          console.error('Auth verification error:', error);
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
        }
      }
      setAuthLoading(false);
    };
    
    checkAuth();
  }, []);

  // Load data when authenticated
  useEffect(() => {
    if (isAuthenticated && token) {
      loadData();
    }
  }, [isAuthenticated, token]);

  const handleLogin = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    setActiveTab('projects');
    setSelectedProject(null);
    setSelectedCustomer(null);
  };

  const loadData = async () => {
    try {
      setLoading(true);
      
      console.log('Loading dashboard data...');
      
      // Projekte laden
      try {
        const projectsResponse = await fetch('/api/clockodo/projects', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const projectsData = await projectsResponse.json();
        
        if (projectsResponse.ok) {
          console.log('Projects loaded:', projectsData);
          setProjects(projectsData.projects || []);
        } else {
          console.error('Projects API Error:', projectsData);
          setProjects([]);
        }
      } catch (error) {
        console.error('Error loading projects:', error);
        setProjects([]);
      }
      
      // Kunden laden
      try {
        const customersResponse = await fetch('/api/clockodo/customers', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const customersData = await customersResponse.json();
        
        if (customersResponse.ok) {
          console.log('Customers loaded:', customersData);
          setCustomers(customersData.customers || []);
        } else {
          console.error('Customers API Error:', customersData);
          setCustomers([]);
        }
      } catch (error) {
        console.error('Error loading customers:', error);
        setCustomers([]);
      }
      
    } catch (error) {
      console.error('Fehler beim Laden der Daten:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProjectSelect = (project) => {
    setSelectedProject(project);
    setActiveTab('calendar');
  };

  const handleCustomerSelect = (customer) => {
    setSelectedCustomer(customer);
    setActiveTab('calendar');
  };

  const handleBackToOverview = () => {
    setSelectedProject(null);
    setSelectedCustomer(null);
    setActiveTab('projects');
  };

  // Show loading spinner while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Überprüfe Anmeldung...</p>
        </div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  // Show loading spinner while loading data
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Lade Clockodo Daten...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">TimeShare</h1>
              <span className="ml-2 text-sm text-gray-500">Clockodo Dashboard</span>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Willkommen, <span className="font-medium">{user?.username}</span>
              </span>
              
              {(selectedProject || selectedCustomer) && (
                <button
                  onClick={handleBackToOverview}
                  className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  ← Zurück zur Übersicht
                </button>
              )}
              
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Abmelden
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      {!selectedProject && !selectedCustomer && (
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-8">
              <button
                onClick={() => setActiveTab('projects')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'projects'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Projekte ({projects.length})
              </button>
              <button
                onClick={() => setActiveTab('customers')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'customers'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Kunden ({customers.length})
              </button>
              <button
                onClick={() => setActiveTab('shared')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'shared'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Geteilte Dashboards
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'users'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Benutzerverwaltung
              </button>
            </div>
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {selectedProject && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Zeiteinträge für Projekt: {selectedProject.name}
            </h2>
            <p className="text-gray-600">
              Kunde: {customers.find(c => c.id === selectedProject.customers_id)?.name || 'Unbekannt'}
            </p>
          </div>
        )}

        {selectedCustomer && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              Zeiteinträge für Kunde: {selectedCustomer.name}
            </h2>
          </div>
        )}

        {/* Content based on current state */}
        {!selectedProject && !selectedCustomer ? (
          <>
            {activeTab === 'projects' && (
              <ProjectList 
                projects={projects} 
                customers={customers}
                onProjectSelect={handleProjectSelect}
              />
            )}
            {activeTab === 'customers' && (
              <CustomerList 
                customers={customers}
                projects={projects}
                onCustomerSelect={handleCustomerSelect}
              />
            )}
            {activeTab === 'shared' && (
              <SharedDashboardManager 
                projects={projects}
                customers={customers}
                token={token}
              />
            )}
            {activeTab === 'users' && (
              <UserManagement 
                token={token}
              />
            )}
          </>
        ) : (
          <TimeEntryCalendar 
            project={selectedProject}
            customer={selectedCustomer}
            onBack={handleBackToOverview}
            token={token}
          />
        )}
      </main>
    </div>
  );
}
