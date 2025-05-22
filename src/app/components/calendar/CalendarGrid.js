'use client';

export default function CalendarGrid({ 
  viewMode, 
  currentDate, 
  getDaysInMonth, 
  getWeekDays, 
  getEntriesForDate, 
  getTotalHoursForDate, 
  getTotalPriceForDate,
  formatTime,
  formatDuration,
  formatPrice,
  getEntryDisplayText,
  getBillableStatus,
  calculateEntryPrice
}) {
  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Wochentage Header */}
      <div className="grid grid-cols-7 border-b">
        {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(day => (
          <div key={day} className="p-4 text-center text-sm font-medium text-gray-700 border-r last:border-r-0">
            {day}
          </div>
        ))}
      </div>

      {/* Kalender Tage */}
      <div className="grid grid-cols-7">
        {(viewMode === 'month' ? getDaysInMonth() : getWeekDays()).map((date, index) => {
          const entries = getEntriesForDate(date);
          const totalHours = getTotalHoursForDate(date);
          const isToday = date && date.toDateString() === new Date().toDateString();
          const isCurrentMonth = date && date.getMonth() === currentDate.getMonth();

          // Für Wochenansicht: zeige alle Einträge, für Monatsansicht: beschränke auf 3
          const maxEntriesToShow = viewMode === 'week' ? entries.length : 3;
          const showMoreIndicator = viewMode === 'month' && entries.length > 3;

          return (
            <div
              key={index}
              className={`${viewMode === 'week' ? 'min-h-48' : 'min-h-32'} p-2 border-r border-b last:border-r-0 ${
                !date ? 'bg-gray-50' : ''
              } ${
                isToday ? 'bg-blue-50' : ''
              } ${
                date && !isCurrentMonth ? 'text-gray-400 bg-gray-50' : ''
              }`}
            >
              {date && (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium ${
                      isToday ? 'text-blue-600' : 'text-gray-900'
                    }`}>
                      {date.getDate()}
                    </span>
                    {totalHours > 0 && (
                      <div className="flex flex-col items-end space-y-1">
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                          {totalHours.toFixed(1)}h
                        </span>
                        {getTotalPriceForDate(date) > 0 && (
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                            {formatPrice(getTotalPriceForDate(date))}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    {entries.slice(0, maxEntriesToShow).map(entry => (
                      <div
                        key={entry.id}
                        className="text-xs p-1 bg-blue-100 text-blue-800 rounded"
                        title={`${formatTime(entry.time_since)} - ${formatTime(entry.time_until)}: ${getEntryDisplayText(entry)} (${formatDuration(entry.duration)}) - ${getBillableStatus(entry.billable).text}${entry.hourly_rate ? ` - ${entry.hourly_rate}€/h - ${formatPrice(calculateEntryPrice(entry))}` : ''}`}
                      >
                        <div className="font-medium truncate">
                          {formatTime(entry.time_since)} - {formatTime(entry.time_until)}
                        </div>
                        <div className="truncate opacity-75">
                          {getEntryDisplayText(entry)}
                        </div>
                        {entry.hourly_rate && (
                          <div className="truncate text-green-700 font-medium">
                            {formatPrice(calculateEntryPrice(entry))}
                          </div>
                        )}
                      </div>
                    ))}

                    {showMoreIndicator && (
                      <div className="text-xs text-gray-500 pl-1">
                        +{entries.length - 3} weitere
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
