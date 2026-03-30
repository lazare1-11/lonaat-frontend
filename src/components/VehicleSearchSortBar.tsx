// VehicleSearchSortBar.tsx
interface VehicleSearchSortBarProps {
  search: string;
  onSearch: (v: string) => void;
  sort: string;
  onSort: (v: string) => void;
  sortOptions: string[];
}

export default function VehicleSearchSortBar({ search, onSearch, sort, onSort, sortOptions }: VehicleSearchSortBarProps) {
  return (
    <div className="flex flex-wrap gap-4 mb-4 items-center">
      <input
        id="vehicle-search"
        name="vehicleSearch"
        type="text"
        placeholder="Search vehicles..."
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        className="flex-1 min-w-[200px] px-4 py-2 border rounded"
        aria-label="Search vehicles"
      />
      <select
        value={sort}
        onChange={e => onSort(e.target.value)}
        className="border rounded px-3 py-1 text-sm"
      >
        {sortOptions.map(opt => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );
}
