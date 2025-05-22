'use client';

export default function CalendarHeader({ 
  currentDate, 
  viewMode, 
  setViewMode, 
  navigateDate, 
  getWeekDays 
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigateDate(-1)}
          className="p-2 rounded-md hover:bg-gray-100"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <h2 className="text-xl font-semibold text-gray-900">
          {viewMode === 'month'
            ? currentDate.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })
            : `Woche vom ${getWeekDays()[0].toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })} - ${getWeekDays()[6].toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}`
          }
        </h2>

        <button
          onClick={() => navigateDate(1)}
          className="p-2 rounded-md hover:bg-gray-100"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="flex items-center space-x-2">
        <button
          onClick={() => setCurrentDate(new Date())}
          className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Heute
        </button>

        <div className="flex rounded-md shadow-sm">
          <button
            onClick={() => setViewMode('month')}
            className={`px-3 py-2 text-sm font-medium rounded-l-md border ${
              viewMode === 'month'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            Monat
          </button>
          <button
            onClick={() => setViewMode('week')}
            className={`px-3 py-2 text-sm font-medium rounded-r-md border-t border-r border-b ${
              viewMode === 'week'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            Woche
          </button>
        </div>
      </div>
    </div>
  );
}
