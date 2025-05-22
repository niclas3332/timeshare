'use client';

export default function CalendarGrid({ 
  viewMode, 
  currentDate, 
  getDaysInMonth, 
  getFullCalendarMonth,
  getWeekDays, 
  getEntriesForDate, 
  getTotalHoursForDate, 
  getTotalPriceForDate,
  formatTime,
  formatDuration,
  formatPrice,
  getEntryDisplayText,
  getBillableStatus,
  calculateEntryPrice,
  getFilteredTimeEntries,
  projects,
  customer
}) {
  // Berechne Gesamtsummen für die aktuelle Ansicht
  const filteredEntries = getFilteredTimeEntries();
  const totalEntriesCount = filteredEntries.length;
  const totalSeconds = filteredEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0);
  const totalHours = totalSeconds / 3600;
  const totalPrice = filteredEntries.reduce((sum, entry) => sum + calculateEntryPrice(entry), 0);
  
  // Gruppiere nach Projekten für Projekt-Summe
  const projectSummary = {};
  filteredEntries.forEach(entry => {
    const projectId = entry.projects_id;
    const project = projects[projectId];
    const projectName = project?.name || `Projekt ${projectId}`;
    
    if (!projectSummary[projectName]) {
      projectSummary[projectName] = 0;
    }
    projectSummary[projectName] += calculateEntryPrice(entry);
  });
  
  // Sortiere Projekte nach Wert (absteigend)
  const sortedProjects = Object.entries(projectSummary)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3); // Zeige nur die Top 3 Projekte

  // Hilfsfunktion für korrekte Kalenderwoche
  const getCalendarWeek = (date) => {
    if (!date) return '';
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    // Donnerstag der aktuellen Woche
    d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
    // 1. Januar
    const week1 = new Date(d.getFullYear(), 0, 4);
    // Kalenderwoche berechnen
    return 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
  };

  // Hilfsfunktion für Wochensummen in Monatsansicht
  const getWeekSummary = (weekDays) => {
    let weekEntries = 0;
    let weekHours = 0;
    let weekPrice = 0;
    const weekProjectSummary = {};
    
    weekDays.forEach(date => {
      if (date) {
        const entries = getEntriesForDate(date);
        weekEntries += entries.length;
        weekHours += getTotalHoursForDate(date);
        weekPrice += getTotalPriceForDate(date);
        
        // Projekt-Aufschlüsselung für die Woche
        entries.forEach(entry => {
          const projectId = entry.projects_id;
          const project = projects[projectId];
          const projectName = project?.name || `Projekt ${projectId}`;
          
          if (!weekProjectSummary[projectName]) {
            weekProjectSummary[projectName] = 0;
          }
          weekProjectSummary[projectName] += calculateEntryPrice(entry);
        });
      }
    });
    
    // Sortiere Projekte nach Wert
    const sortedWeekProjects = Object.entries(weekProjectSummary)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3); // Top 3 für Wochenansicht
    
    return { weekEntries, weekHours, weekPrice, sortedWeekProjects };
  };

  if (viewMode === 'month') {
    const days = getFullCalendarMonth(); // Verwende vollständige Kalenderwochen
    // Gruppiere Tage in Wochen (7 Tage pro Woche)
    const weeks = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    return (
      <div className="bg-white rounded-lg shadow-sm border">
        {/* Wochentage Header + Summe */}
        <div className="grid grid-cols-8 border-b">
          {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(day => (
            <div key={day} className="p-4 text-center text-sm font-medium text-gray-700 border-r">
              {day}
            </div>
          ))}
          <div className="p-4 text-center text-sm font-medium text-white bg-blue-600">
            Wochen-Σ
          </div>
        </div>

        {/* Kalender Wochen */}
        {weeks.map((week, weekIndex) => {
          // Finde das erste gültige Datum der Woche für die KW-Berechnung
          const validDate = week.find(date => date && date.getMonth() === currentDate.getMonth());
          const weekNumber = validDate ? getCalendarWeek(validDate) : '';
          
          return (
            <div key={weekIndex} className="grid grid-cols-8">
              {/* 7 Tage der Woche */}
              {week.map((date, dayIndex) => {
                const entries = getEntriesForDate(date);
                const totalHours = getTotalHoursForDate(date);
                const isToday = date && date.toDateString() === new Date().toDateString();
                const isCurrentMonth = date && date.getMonth() === currentDate.getMonth();

                const maxEntriesToShow = 3;
                const showMoreIndicator = entries.length > 3;

                return (
                  <div
                    key={dayIndex}
                    className={`min-h-32 p-2 border-r border-b ${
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

              {/* Wochensumme */}
              {(() => {
                const { weekEntries, weekHours, weekPrice, sortedWeekProjects } = getWeekSummary(week);
                return (
                  <div className="min-h-32 p-2 bg-blue-50 border-b">
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-blue-900 mb-2">
                        {weekNumber ? `KW ${weekNumber}` : ''}
                      </div>
                      
                      {weekEntries > 0 && (
                        <>
                          <div className="bg-white rounded p-1 border border-blue-200">
                            <div className="text-xs text-gray-600">{weekEntries} Einträge</div>
                            <div className="text-sm font-bold text-blue-600">{weekHours.toFixed(1)}h</div>
                          </div>
                          
                          {weekPrice > 0 && (
                            <div className="bg-white rounded p-1 border border-green-200">
                              <div className="text-xs text-gray-600">Wert</div>
                              <div className="text-sm font-bold text-green-600">{formatPrice(weekPrice)}</div>
                            </div>
                          )}
                          
                          {/* Projekt-Aufschlüsselung für Kundenansicht */}
                          {customer && sortedWeekProjects.length > 0 && (
                            <div className="bg-white rounded p-1 border border-purple-200">
                              <div className="text-xs text-gray-600 mb-1">Projekte</div>
                              <div className="space-y-1">
                                {sortedWeekProjects.map(([projectName, value]) => (
                                  <div key={projectName} className="flex justify-between items-center">
                                    <div className="text-xs text-purple-700 truncate flex-1" title={projectName}>
                                      {projectName.length > 6 ? `${projectName.substring(0, 6)}...` : projectName}
                                    </div>
                                    <div className="text-xs font-medium text-purple-600 ml-1">
                                      {formatPrice(value)}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          );
        })}

        {/* Monatssumme am Ende */}
        <div className="grid grid-cols-8 bg-gray-100 border-t-2">
          <div className="col-span-7 p-3 text-sm font-medium text-gray-900">
            Monatssumme ({currentDate.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })})
          </div>
          <div className="p-2 bg-blue-100">
            <div className="space-y-1">
              <div className="text-xs text-gray-600">{totalEntriesCount} Einträge</div>
              <div className="text-sm font-bold text-blue-600">{totalHours.toFixed(1)}h</div>
              <div className="text-sm font-bold text-green-600">{formatPrice(totalPrice)}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Wochenansicht (bestehender Code)
  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Wochentage Header + Summe */}
      <div className="grid grid-cols-8 border-b">
        {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(day => (
          <div key={day} className="p-4 text-center text-sm font-medium text-gray-700 border-r">
            {day}
          </div>
        ))}
        <div className="p-4 text-center text-sm font-medium text-white bg-blue-600">
          Wochen-Σ
        </div>
      </div>

      {/* Kalender Tage + Summen-Spalte */}
      <div className="grid grid-cols-8">
        {(getWeekDays()).map((date, index) => {
          const entries = getEntriesForDate(date);
          const totalHours = getTotalHoursForDate(date);
          const isToday = date && date.toDateString() === new Date().toDateString();
          const isCurrentMonth = date && date.getMonth() === currentDate.getMonth();

          // Für Wochenansicht: zeige alle Einträge
          const maxEntriesToShow = entries.length;

          return (
            <div
              key={index}
              className={`min-h-48 p-2 border-r border-b ${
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
                  </div>
                </>
              )}
            </div>
          );
        })}
        
        {/* Summen-Spalte für Wochenansicht */}
        <div className="min-h-48 p-3 bg-blue-50 border-b">
          <div className="space-y-3">
            <div className="text-sm font-medium text-blue-900 mb-3">
              Woche
            </div>
            
            {/* Anzahl Einträge */}
            <div className="bg-white rounded p-2 border border-blue-200">
              <div className="text-xs text-gray-600">Einträge</div>
              <div className="text-sm font-bold text-blue-600">{totalEntriesCount}</div>
            </div>
            
            {/* Gesamtstunden */}
            <div className="bg-white rounded p-2 border border-blue-200">
              <div className="text-xs text-gray-600">Stunden</div>
              <div className="text-sm font-bold text-blue-600">{totalHours.toFixed(1)}h</div>
            </div>
            
            {/* Gesamtwert */}
            <div className="bg-white rounded p-2 border border-green-200">
              <div className="text-xs text-gray-600">Gesamt</div>
              <div className="text-sm font-bold text-green-600">{formatPrice(totalPrice)}</div>
            </div>
            
            {/* Top Projekte */}
            {sortedProjects.length > 0 && (
              <div className="bg-white rounded p-2 border border-purple-200">
                <div className="text-xs text-gray-600 mb-1">
                  {customer ? 'Projekte' : 'Top Projekte'}
                </div>
                <div className="space-y-1">
                  {sortedProjects.map(([projectName, value]) => (
                    <div key={projectName} className="flex justify-between items-center">
                      <div className="text-xs text-purple-700 truncate flex-1" title={projectName}>
                        {projectName.length > 8 ? `${projectName.substring(0, 8)}...` : projectName}
                      </div>
                      <div className="text-xs font-medium text-purple-600 ml-1">
                        {formatPrice(value)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
