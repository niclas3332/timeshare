'use client';

export default function TimeEntryList({ 
  getFilteredTimeEntries,
  getGroupedTimeEntries,
  groupByProject,
  viewMode,
  currentDate,
  getDateRange,
  formatTime,
  formatDuration,
  formatPrice,
  calculateEntryPrice,
  getBillableStatus,
  getProjectName,
  getCustomerName,
  customer
}) {
  const filteredEntries = getFilteredTimeEntries();
  
  if (filteredEntries.length === 0) {
    return null;
  }

  const getDateRangeText = () => {
    if (viewMode === 'month') {
      return currentDate.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
    } else {
      const { startDate, endDate } = getDateRange();
      return `${startDate.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })} - ${endDate.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}`;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="px-6 py-4 border-b">
        <h3 className="text-lg font-medium text-gray-900">
          Alle Zeiteinträge
          <span className="text-sm text-gray-500 ml-2">
            ({viewMode === 'month' ? 'Monat' : 'Woche'}: {getDateRangeText()})
          </span>
        </h3>
      </div>

      {Object.entries(getGroupedTimeEntries()).map(([groupName, entries]) => (
        <div key={groupName} className="divide-y divide-gray-200">
          {groupByProject && Object.keys(getGroupedTimeEntries()).length > 1 && (
            <div className="px-6 py-3 bg-gray-50 border-b">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-gray-900">{groupName}</h4>
                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  <span>{entries.length} Einträge</span>
                  <span>{(entries.reduce((sum, entry) => sum + (entry.duration || 0), 0) / 3600).toFixed(1)}h</span>
                  <span className="font-medium text-green-600">
                    {formatPrice(entries.reduce((sum, entry) => sum + calculateEntryPrice(entry), 0))}
                  </span>
                </div>
              </div>
            </div>
          )}

          {entries.map(entry => {
            const billableStatus = getBillableStatus(entry.billable);

            return (
              <div key={entry.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4">
                      <div className="text-sm font-medium text-gray-900">
                        {new Date(entry.time_since).toLocaleDateString('de-DE')}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatTime(entry.time_since)} - {formatTime(entry.time_until)}
                      </div>
                      <div className="text-sm font-medium text-blue-600">
                        {formatDuration(entry.duration)}
                      </div>
                      {entry.hourly_rate && (
                        <>
                          <div className="text-sm text-gray-500">
                            {entry.hourly_rate}€/h
                          </div>
                          <div className="text-sm font-medium text-green-600">
                            {formatPrice(calculateEntryPrice(entry))}
                          </div>
                        </>
                      )}
                    </div>

                    <div className="mt-1 space-y-1">
                      {entry.text && (
                        <div className="text-sm text-gray-600">
                          <strong>Titel:</strong> {entry.text}
                        </div>
                      )}

                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        {!groupByProject && (
                          <>
                            <span>
                              <strong>Projekt:</strong> {getProjectName(entry)}
                            </span>
                            <span>
                              <strong>Kunde:</strong> {getCustomerName(entry)}
                            </span>
                          </>
                        )}
                        {groupByProject && customer && (
                          <span>
                            <strong>Kunde:</strong> {getCustomerName(entry)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${billableStatus.color}`}>
                      {billableStatus.text}
                    </span>

                    <div className="text-xs text-gray-400">
                      ID: {entry.id}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
