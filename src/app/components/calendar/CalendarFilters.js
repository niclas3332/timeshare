'use client';

export default function CalendarFilters({ 
  customer, 
  selectedProjectFilter, 
  setSelectedProjectFilter, 
  groupByProject, 
  setGroupByProject, 
  getAvailableProjectsForCustomer 
}) {
  if (!customer) return null;

  return (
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
  );
}
