

export default function SearchBar({ value, onChange }) {
  return (
    <div className="mb-10 max-w-xl mx-auto"> {/* Added mx-auto to center align */}
      <div className="relative flex items-center">
        <span className="material-symbols-outlined absolute left-4 text-outline select-none">
          search
        </span>
        <input
          type="text"
          placeholder="Search for research batches..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white border border-outline-variant rounded-xl font-body-sm text-on-surface placeholder:text-outline/70 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200 shadow-sm"
        />
        {value && (
          <button 
            onClick={() => onChange('')}
            className="absolute right-4 text-outline hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        )}
      </div>
    </div>
  );
}