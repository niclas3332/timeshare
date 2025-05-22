'use client';

import { useState } from 'react';

export default function DebugPanel() {
  const [testResults, setTestResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const runTests = async () => {
    setLoading(true);
    try {
      // Test API Endpoints
      const endpoints = [
        { name: 'Projects', url: '/api/clockodo/projects' },
        { name: 'Customers', url: '/api/clockodo/customers' },
        { name: 'Services', url: '/api/clockodo/services' },
        { name: 'Users', url: '/api/clockodo/users' },
        { name: 'Entries (Basic)', url: '/api/clockodo/entries' }
      ];

      const results = {};

      for (const endpoint of endpoints) {
        try {
          console.log(`Testing ${endpoint.name}...`);
          const response = await fetch(endpoint.url);
          const data = await response.json();
          
          results[endpoint.name] = {
            status: response.status,
            ok: response.ok,
            data: data,
            error: null
          };
        } catch (error) {
          results[endpoint.name] = {
            status: 'ERROR',
            ok: false,
            data: null,
            error: error.message
          };
        }
      }

      setTestResults(results);
    } catch (error) {
      console.error('Test Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-sm border">
      <h2 className="text-xl font-bold mb-4">Clockodo API Debug Panel</h2>
      
      <button
        onClick={runTests}
        disabled={loading}
        className="mb-6 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Testing...' : 'Test API Endpoints'}
      </button>

      {testResults && (
        <div className="space-y-4">
          {Object.entries(testResults).map(([name, result]) => (
            <div
              key={name}
              className={`p-4 rounded-md border ${
                result.ok ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium">{name}</h3>
                <span
                  className={`px-2 py-1 rounded text-sm ${
                    result.ok
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {result.status}
                </span>
              </div>
              
              {result.error && (
                <p className="text-red-600 text-sm mb-2">Error: {result.error}</p>
              )}
              
              {result.data && (
                <details className="text-xs">
                  <summary className="cursor-pointer text-gray-600 hover:text-gray-900">
                    Show Response Data
                  </summary>
                  <pre className="mt-2 p-2 bg-gray-100 rounded overflow-auto max-h-40">
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
