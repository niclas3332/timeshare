'use client';

export default function ProjectSummaryTable({ 
  getFilteredTimeEntries,
  projects,
  formatPrice,
  formatDuration,
  calculateEntryPrice,
  customer,
  selectedProjectFilter
}) {
  // Nur anzeigen wenn:
  // 1. Ein Kunde ausgewählt ist
  // 2. Alle Projekte angezeigt werden (kein spezifischer Projekt-Filter)
  if (!customer || selectedProjectFilter !== 'all') {
    return null;
  }

  const filteredEntries = getFilteredTimeEntries();
  
  if (filteredEntries.length === 0) {
    return null;
  }

  // Gruppiere Einträge nach Projekt
  const projectSummary = {};
  
  filteredEntries.forEach(entry => {
    const projectId = entry.projects_id;
    const project = projects[projectId];
    const projectName = project?.name || `Projekt ${projectId}`;
    
    if (!projectSummary[projectId]) {
      projectSummary[projectId] = {
        name: projectName,
        entries: [],
        totalSeconds: 0,
        totalPrice: 0
      };
    }
    
    projectSummary[projectId].entries.push(entry);
    projectSummary[projectId].totalSeconds += entry.duration || 0;
    projectSummary[projectId].totalPrice += calculateEntryPrice(entry);
  });

  // Sortiere Projekte nach Gesamtstunden (absteigend)
  const sortedProjects = Object.values(projectSummary).sort((a, b) => b.totalSeconds - a.totalSeconds);

  if (sortedProjects.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="px-6 py-4 border-b">
        <h3 className="text-lg font-medium text-gray-900">
          Übersicht nach Projekten
          <span className="text-sm text-gray-500 ml-2">
            ({customer.name})
          </span>
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Projekt
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Anzahl Einträge
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Gesamtstunden
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                Durchschnitt/Eintrag
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Gesamtwert
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedProjects.map((project, index) => {
              const totalHours = project.totalSeconds / 3600;
              const averageHours = project.entries.length > 0 
                ? project.totalSeconds / 3600 / project.entries.length 
                : 0;
              
              return (
                <tr key={project.name} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {project.name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="text-sm text-gray-900">
                      {project.entries.length}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="text-sm font-medium text-blue-600">
                      {totalHours.toFixed(1)}h
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="text-sm text-gray-600">
                      {averageHours.toFixed(1)}h
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-sm font-medium text-green-600">
                      {formatPrice(project.totalPrice)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-gray-100">
            <tr>
              <td className="px-6 py-4 text-sm font-medium text-gray-900">
                Gesamt
              </td>
              <td className="px-6 py-4 text-center text-sm font-medium text-gray-900">
                {filteredEntries.length}
              </td>
              <td className="px-6 py-4 text-center text-sm font-medium text-blue-600">
                {(filteredEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0) / 3600).toFixed(1)}h
              </td>
              <td className="px-6 py-4 text-center text-sm text-gray-600">
                {filteredEntries.length > 0 
                  ? (filteredEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0) / 3600 / filteredEntries.length).toFixed(1) 
                  : 0}h
              </td>
              <td className="px-6 py-4 text-right text-sm font-medium text-green-600">
                {formatPrice(filteredEntries.reduce((sum, entry) => sum + calculateEntryPrice(entry), 0))}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
