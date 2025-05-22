// Formatierungs-Utilities
export const formatDuration = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}:${minutes.toString().padStart(2, '0')}h`;
};

export const formatPrice = (price) => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR'
  }).format(price);
};

export const formatTime = (timeString) => {
  return new Date(timeString).toLocaleTimeString('de-DE', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Berechnungs-Utilities
export const calculateEntryPrice = (entry) => {
  if (!entry.hourly_rate || !entry.duration) return 0;
  const hours = entry.duration / 3600;
  return entry.hourly_rate * hours;
};

// Status-Utilities
export const getBillableStatus = (billableValue) => {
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

// Datum-Utilities
export const getDateRange = (currentDate, viewMode) => {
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

export const getDaysInMonth = (currentDate) => {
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

// Vollständige Kalenderwochen für Monatsansicht - nur unvollständige Wochen auffüllen
export const getFullCalendarMonth = (currentDate) => {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startingDayOfWeek = (firstDay.getDay() + 6) % 7;

  const days = [];

  // Füge Tage vom vorherigen Monat hinzu (nur am Anfang)
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    const prevMonth = new Date(year, month - 1, 0);
    const prevDate = new Date(year, month - 1, prevMonth.getDate() - i);
    days.push(prevDate);
  }

  // Füge Tage des aktuellen Monats hinzu
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(new Date(year, month, day));
  }

  // Füge nur die fehlenden Tage der letzten Woche hinzu (nicht eine ganze neue Woche)
  const lastDayOfWeek = (days[days.length - 1].getDay() + 6) % 7; // 0=Mo, 1=Di, ..., 6=So
  const daysToAdd = (6 - lastDayOfWeek) % 7; // Tage bis Sonntag
  
  for (let day = 1; day <= daysToAdd; day++) {
    days.push(new Date(year, month + 1, day));
  }

  return days;
};

export const getWeekDays = (currentDate) => {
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

// Projekt- und Kunden-Utilities
export const getProjectName = (entry, projects) => {
  if (entry.projects_id && projects[entry.projects_id]) {
    return projects[entry.projects_id].name;
  }
  return 'Kein Projekt';
};

export const getCustomerName = (entry, customers) => {
  if (entry.customers_id && customers[entry.customers_id]) {
    return customers[entry.customers_id].name;
  }
  return 'Kein Kunde';
};

export const getEntryDisplayText = (entry, projects) => {
  const projectName = getProjectName(entry, projects);
  const title = entry.text || 'Kein Titel';

  if (projectName !== 'Kein Projekt') {
    return `${title} (${projectName})`;
  }
  return title;
};
