'use client';

import { useState } from 'react';
import CalendarHeader from './calendar/CalendarHeader';
import CalendarGrid from './calendar/CalendarGrid';
import CalendarSummary from './calendar/CalendarSummary';
import ProjectSummaryTable from './calendar/ProjectSummaryTable';
import TimeEntryList from './calendar/TimeEntryList';
import { useTimeEntryData } from './calendar/hooks/useTimeEntryData';
import {
  formatDuration,
  formatPrice,
  formatTime,
  calculateEntryPrice,
  getBillableStatus,
  getDateRange,
  getDaysInMonth,
  getFullCalendarMonth,
  getWeekDays,
  getProjectName,
  getCustomerName,
  getEntryDisplayText
} from './calendar/utils/calendarUtils';

export default function TimeEntryCalendar({ project, customer, onBack, token, isSharedView = false, shareId = null }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month');
  const [selectedProjectFilter, setSelectedProjectFilter] = useState('all');
  const [groupByProject, setGroupByProject] = useState(false);

  const { timeEntries, projects, customers, loading } = useTimeEntryData(
    project, 
    customer, 
    currentDate, 
    isSharedView, 
    shareId, 
    token
  );

  // Navigation
  const navigateDate = (direction) => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(currentDate.getMonth() + direction);
    } else {
      newDate.setDate(currentDate.getDate() + (direction * 7));
    }
    setCurrentDate(newDate);
  };

  // Datum-Utilities
  const getDateRangeForView = () => getDateRange(currentDate, viewMode);
  const getDaysInMonthForView = () => getDaysInMonth(currentDate);
  const getFullCalendarMonthForView = () => getFullCalendarMonth(currentDate);
  const getWeekDaysForView = () => getWeekDays(currentDate);

  // Filtere Zeiteinträge basierend auf aktueller Ansicht und Projekt-Filter
  const getFilteredTimeEntries = () => {
    const { startDate, endDate } = getDateRangeForView();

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
      const projectName = getProjectName(entry, projects);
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
    return Object.values(projects).filter(p => p.customers_id === customer.id);
  };

  // Einträge für ein spezifisches Datum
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

  // Wrapper-Funktionen für Utilities mit Context
  const getProjectNameWithContext = (entry) => getProjectName(entry, projects);
  const getCustomerNameWithContext = (entry) => getCustomerName(entry, customers);
  const getEntryDisplayTextWithContext = (entry) => getEntryDisplayText(entry, projects);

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
      <CalendarHeader
        currentDate={currentDate}
        setCurrentDate={setCurrentDate}
        viewMode={viewMode}
        setViewMode={setViewMode}
        navigateDate={navigateDate}
        getWeekDays={getWeekDaysForView}
      />

      {/* Kalender */}
      <CalendarGrid
        viewMode={viewMode}
        currentDate={currentDate}
        getDaysInMonth={getDaysInMonthForView}
        getFullCalendarMonth={getFullCalendarMonthForView}
        getWeekDays={getWeekDaysForView}
        getEntriesForDate={getEntriesForDate}
        getTotalHoursForDate={getTotalHoursForDate}
        getTotalPriceForDate={getTotalPriceForDate}
        formatTime={formatTime}
        formatDuration={formatDuration}
        formatPrice={formatPrice}
        getEntryDisplayText={getEntryDisplayTextWithContext}
        getBillableStatus={getBillableStatus}
        calculateEntryPrice={calculateEntryPrice}
        getFilteredTimeEntries={getFilteredTimeEntries}
        projects={projects}
        customer={customer}
      />

      {/* Zusammenfassung */}
      <CalendarSummary
        getFilteredTimeEntries={getFilteredTimeEntries}
        calculateEntryPrice={calculateEntryPrice}
        formatPrice={formatPrice}
        customer={customer}
        selectedProjectFilter={selectedProjectFilter}
        setSelectedProjectFilter={setSelectedProjectFilter}
        groupByProject={groupByProject}
        setGroupByProject={setGroupByProject}
        getAvailableProjectsForCustomer={getAvailableProjectsForCustomer}
      />

      {/* Projekt-Übersicht (nur bei Kundenansicht und "alle Projekte") */}
      <ProjectSummaryTable
        getFilteredTimeEntries={getFilteredTimeEntries}
        projects={projects}
        formatPrice={formatPrice}
        formatDuration={formatDuration}
        calculateEntryPrice={calculateEntryPrice}
        customer={customer}
        selectedProjectFilter={selectedProjectFilter}
      />

      {/* Detaillierte Liste */}
      <TimeEntryList
        getFilteredTimeEntries={getFilteredTimeEntries}
        getGroupedTimeEntries={getGroupedTimeEntries}
        groupByProject={groupByProject}
        viewMode={viewMode}
        currentDate={currentDate}
        getDateRange={getDateRangeForView}
        formatTime={formatTime}
        formatDuration={formatDuration}
        formatPrice={formatPrice}
        calculateEntryPrice={calculateEntryPrice}
        getBillableStatus={getBillableStatus}
        getProjectName={getProjectNameWithContext}
        getCustomerName={getCustomerNameWithContext}
        customer={customer}
      />
    </div>
  );
}
