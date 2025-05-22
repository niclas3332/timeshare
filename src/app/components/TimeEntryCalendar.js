'use client';

import { useState, useEffect } from 'react';

export default function TimeEntryCalendar({ project, customer, onBack, token, isSharedView = false, shareId = null }) {
    const [timeEntries, setTimeEntries] = useState([]);
    const [projects, setProjects] = useState({});
    const [customers, setCustomers] = useState({});
    const [loading, setLoading] = useState(true);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [viewMode, setViewMode] = useState('month');
    const [selectedProjectFilter, setSelectedProjectFilter] = useState('all');
    const [groupByProject, setGroupByProject] = useState(false);

    useEffect(() => {
        loadTimeEntries();
    }, [project, customer, currentDate]);

    const loadProjects = async () => {
        try {
            let url, headers = {};

            if (isSharedView && shareId) {
                url = `/api/clockodo/shared/${shareId}/projects`;
            } else {
                url = '/api/clockodo/projects';
                headers = { 'Authorization': `Bearer ${token}` };
            }

            const response = await fetch(url, { headers });
            if (response.ok) {
                const data = await response.json();
                const projectsMap = {};
                data.projects?.forEach(p => {
                    projectsMap[p.id] = p;
                });
                setProjects(projectsMap);
            }
        } catch (error) {
            console.error('Fehler beim Laden der Projekte:', error);
        }
    };

    const loadCustomers = async () => {
        try {
            let url, headers = {};

            if (isSharedView && shareId) {
                url = `/api/clockodo/shared/${shareId}/customers`;
            } else {
                url = '/api/clockodo/customers';
                headers = { 'Authorization': `Bearer ${token}` };
            }

            const response = await fetch(url, { headers });
            if (response.ok) {
                const data = await response.json();
                const customersMap = {};
                data.customers?.forEach(c => {
                    customersMap[c.id] = c;
                });
                setCustomers(customersMap);
            }
        } catch (error) {
            console.error('Fehler beim Laden der Kunden:', error);
        }
    };

    const loadTimeEntries = async () => {
        try {
            setLoading(true);

            // Lade Projekte und Kunden parallel
            await Promise.all([loadProjects(), loadCustomers()]);

            const { startDate, endDate } = getDateRange();

            // URL Parameter richtig formatieren
            const params = new URLSearchParams({
                time_since: startDate.toISOString(),
                time_until: endDate.toISOString()
            });

            let url;
            let headers = {};

            if (isSharedView && shareId) {
                // Für geteilte Ansichten - keine Authentifizierung erforderlich
                url = `/api/clockodo/shared/${shareId}/entries?${params.toString()}`;
            } else {
                // Für normale Ansichten - Authentifizierung erforderlich
                if (project) {
                    params.append('projects_id', project.id);
                } else if (customer) {
                    params.append('customers_id', customer.id);
                }

                url = `/api/clockodo/entries?${params.toString()}`;
                headers = {
                    'Authorization': `Bearer ${token}`
                };
            }

            console.log('Frontend API URL:', url);

            const response = await fetch(url, { headers });
            const data = await response.json();

            if (response.ok) {
                setTimeEntries(data.entries || []);
            } else {
                console.error('API Error:', data);
                setTimeEntries([]);
            }
        } catch (error) {
            console.error('Fehler beim Laden der Zeiteinträge:', error);
            setTimeEntries([]);
        } finally {
            setLoading(false);
        }
    };

    const getDateRange = () => {
        if (viewMode === 'month') {
            const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
            const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59);
            return { startDate, endDate };
        } else {
            const startDate = new Date(currentDate);
            startDate.setDate(currentDate.getDate() - currentDate.getDay() + 1);
            startDate.setHours(0, 0, 0, 0);

            const endDate = new Date(startDate);
            endDate.setDate(startDate.getDate() + 6);
            endDate.setHours(23, 59, 59, 999);

            return { startDate, endDate };
        }
    };

    // Filtere Zeiteinträge basierend auf aktueller Ansicht und Projekt-Filter
    const getFilteredTimeEntries = () => {
        const { startDate, endDate } = getDateRange();

        let filtered = timeEntries.filter(entry => {
            const entryDate = new Date(entry.time_since);
            return entryDate >= startDate && entryDate <= endDate;
        });

        // Projekt-Filter anwenden (nur bei Kundenansicht)
        if (customer && selectedProjectFilter !== 'all') {
            filtered = filtered.filter(entry => entry.projects_id.toString() === selectedProjectFilter);
        }

        return filtered;
    };

    // Gruppiere Zeiteinträge nach Projekt
    const getGroupedTimeEntries = () => {
        const filtered = getFilteredTimeEntries();

        if (!groupByProject) {
            return { 'Alle Einträge': filtered };
        }

        const grouped = {};
        filtered.forEach(entry => {
            const projectName = getProjectName(entry);
            if (!grouped[projectName]) {
                grouped[projectName] = [];
            }
            grouped[projectName].push(entry);
        });

        return grouped;
    };

    // Verfügbare Projekte für Filter (nur bei Kundenansicht)
    const getAvailableProjectsForCustomer = () => {
        if (!customer) return [];

        const customerProjects = Object.values(projects).filter(p => p.customers_id === customer.id);
        return customerProjects;
    };

    const navigateDate = (direction) => {
        const newDate = new Date(currentDate);
        if (viewMode === 'month') {
            newDate.setMonth(currentDate.getMonth() + direction);
        } else {
            newDate.setDate(currentDate.getDate() + (direction * 7));
        }
        setCurrentDate(newDate);
    };

    const formatDuration = (seconds) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${hours}:${minutes.toString().padStart(2, '0')}h`;
    };

    const calculateEntryPrice = (entry) => {
        if (!entry.hourly_rate || !entry.duration) return 0;
        const hours = entry.duration / 3600;
        return entry.hourly_rate * hours;
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('de-DE', {
            style: 'currency',
            currency: 'EUR'
        }).format(price);
    };

    const formatTime = (timeString) => {
        return new Date(timeString).toLocaleTimeString('de-DE', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getProjectName = (entry) => {
        if (entry.projects_id && projects[entry.projects_id]) {
            return projects[entry.projects_id].name;
        }
        return 'Kein Projekt';
    };

    const getCustomerName = (entry) => {
        if (entry.customers_id && customers[entry.customers_id]) {
            return customers[entry.customers_id].name;
        }
        return 'Kein Kunde';
    };

    const getEntryDisplayText = (entry) => {
        const projectName = getProjectName(entry);
        const title = entry.text || 'Kein Titel';

        if (projectName !== 'Kein Projekt') {
            return `${title} (${projectName})`;
        }
        return title;
    };

    const getBillableStatus = (billableValue) => {
        switch (billableValue) {
            case 0:
                return { text: 'Nicht abrechenbar', color: 'bg-gray-100 text-gray-800' };
            case 1:
                return { text: 'Abrechenbar', color: 'bg-green-100 text-green-800' };
            case 2:
                return { text: 'Bereits abgerechnet', color: 'bg-blue-100 text-blue-800' };
            default:
                return { text: 'Unbekannt', color: 'bg-gray-100 text-gray-800' };
        }
    };

    const groupEntriesByDate = () => {
        const grouped = {};
        timeEntries.forEach(entry => {
            const date = new Date(entry.time_since).toDateString();
            if (!grouped[date]) {
                grouped[date] = [];
            }
            grouped[date].push(entry);
        });
        return grouped;
    };

    const getDaysInMonth = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const startingDayOfWeek = (firstDay.getDay() + 6) % 7;

        const days = [];

        for (let i = 0; i < startingDayOfWeek; i++) {
            days.push(null);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            days.push(new Date(year, month, day));
        }

        return days;
    };

    const getWeekDays = () => {
        const days = [];
        const startDate = new Date(currentDate);
        startDate.setDate(currentDate.getDate() - currentDate.getDay() + 1);

        for (let i = 0; i < 7; i++) {
            const day = new Date(startDate);
            day.setDate(startDate.getDate() + i);
            days.push(day);
        }

        return days;
    };

    const getEntriesForDate = (date) => {
        if (!date) return [];
        const dateString = date.toDateString();

        // Verwende gefilterte Einträge basierend auf Projekt-Filter
        let entriesToUse = timeEntries;
        if (customer && selectedProjectFilter !== 'all') {
            entriesToUse = timeEntries.filter(entry => entry.projects_id.toString() === selectedProjectFilter);
        }

        const grouped = {};
        entriesToUse.forEach(entry => {
            const entryDateString = new Date(entry.time_since).toDateString();
            if (!grouped[entryDateString]) {
                grouped[entryDateString] = [];
            }
            grouped[entryDateString].push(entry);
        });

        return grouped[dateString] || [];
    };

    const getTotalHoursForDate = (date) => {
        const entries = getEntriesForDate(date);
        const totalSeconds = entries.reduce((sum, entry) => sum + (entry.duration || 0), 0);
        return totalSeconds / 3600;
    };

    const getTotalPriceForDate = (date) => {
        const entries = getEntriesForDate(date);
        return entries.reduce((sum, entry) => sum + calculateEntryPrice(entry), 0);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Lade Zeiteinträge...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header mit Navigation */}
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

            {/* Kalender */}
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

            {/* Zusammenfassung */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Zusammenfassung</h3>

                    {/* Filter-Steuerung für Kundenansicht */}
                    {customer && (
                        <div className="flex items-center space-x-4">
                            {getAvailableProjectsForCustomer().length > 0 && (
                                <div className="flex items-center space-x-2">
                                    <label htmlFor="project-filter" className="text-sm text-gray-700">Projekt:</label>
                                    <select
                                        id="project-filter"
                                        value={selectedProjectFilter}
                                        onChange={(e) => setSelectedProjectFilter(e.target.value)}
                                        className="text-sm border border-gray-300 rounded-md px-3 py-1"
                                    >
                                        <option value="all">Alle Projekte</option>
                                        {getAvailableProjectsForCustomer().map(proj => (
                                            <option key={proj.id} value={proj.id.toString()}>
                                                {proj.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="flex items-center space-x-2">
                                <label htmlFor="group-toggle" className="text-sm text-gray-700">Gruppierung:</label>
                                <button
                                    id="group-toggle"
                                    onClick={() => setGroupByProject(!groupByProject)}
                                    className={`text-sm px-3 py-1 rounded-md border ${
                                        groupByProject
                                            ? 'bg-blue-600 text-white border-blue-600'
                                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                    }`}
                                >
                                    {groupByProject ? 'Nach Projekt gruppiert' : 'Alle zusammen'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                            {getFilteredTimeEntries().length}
                        </div>
                        <div className="text-sm text-gray-500">Zeiteinträge</div>
                    </div>

                    <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                            {(getFilteredTimeEntries().reduce((sum, entry) => sum + (entry.duration || 0), 0) / 3600).toFixed(1)}h
                        </div>
                        <div className="text-sm text-gray-500">Gesamtstunden</div>
                    </div>

                    <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">
                            {formatPrice(getFilteredTimeEntries().reduce((sum, entry) => sum + calculateEntryPrice(entry), 0))}
                        </div>
                        <div className="text-sm text-gray-500">Gesamtwert</div>
                    </div>

                    <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">
                            {getFilteredTimeEntries().length > 0
                                ? Math.round((getFilteredTimeEntries().reduce((sum, entry) => sum + (entry.duration || 0), 0) / 3600) / getFilteredTimeEntries().length * 10) / 10
                                : 0
                            }h
                        </div>
                        <div className="text-sm text-gray-500">Ø pro Eintrag</div>
                    </div>
                </div>
            </div>

            {/* Detaillierte Liste */}
            {getFilteredTimeEntries().length > 0 && (
                <div className="bg-white rounded-lg shadow-sm border">
                    <div className="px-6 py-4 border-b">
                        <h3 className="text-lg font-medium text-gray-900">
                            Alle Zeiteinträge
                            <span className="text-sm text-gray-500 ml-2">
                ({viewMode === 'month' ? 'Monat' : 'Woche'}: {
                                viewMode === 'month'
                                    ? currentDate.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })
                                    : `${getDateRange().startDate.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })} - ${getDateRange().endDate.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}`
                            })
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
            )}
        </div>
    );
}
