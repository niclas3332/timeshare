'use client';

import CalendarFilters from './CalendarFilters';

export default function CalendarSummary({ 
  getFilteredTimeEntries, 
  calculateEntryPrice, 
  formatPrice,
  customer,
  selectedProjectFilter,
  setSelectedProjectFilter,
  groupByProject,
  setGroupByProject,
  getAvailableProjectsForCustomer
}) {
  const filteredEntries = getFilteredTimeEntries();
  const totalSeconds = filteredEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0);
  const totalHours = totalSeconds / 3600;
  const totalPrice = filteredEntries.reduce((sum, entry) => sum + calculateEntryPrice(entry), 0);
  const averageHours = filteredEntries.length > 0 
    ? Math.round((totalHours / filteredEntries.length) * 10) / 10 
    : 0;

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Zusammenfassung</h3>
        
        <CalendarFilters
          customer={customer}
          selectedProjectFilter={selectedProjectFilter}
          setSelectedProjectFilter={setSelectedProjectFilter}
          groupByProject={groupByProject}
          setGroupByProject={setGroupByProject}
          getAvailableProjectsForCustomer={getAvailableProjectsForCustomer}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {filteredEntries.length}
          </div>
          <div className="text-sm text-gray-500">Zeiteinträge</div>
        </div>

        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {totalHours.toFixed(1)}h
          </div>
          <div className="text-sm text-gray-500">Gesamtstunden</div>
        </div>

        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600">
            {formatPrice(totalPrice)}
          </div>
          <div className="text-sm text-gray-500">Gesamtwert</div>
        </div>

        <div className="text-center">
          <div className="text-2xl font-bold text-orange-600">
            {averageHours}h
          </div>
          <div className="text-sm text-gray-500">Ø pro Eintrag</div>
        </div>
      </div>
    </div>
  );
}
