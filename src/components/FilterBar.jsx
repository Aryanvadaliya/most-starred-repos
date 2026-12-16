import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import WhatshotIcon from "@mui/icons-material/Whatshot";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import SortIcon from "@mui/icons-material/Sort";
import StarOutlineIcon from "@mui/icons-material/StarOutline";
import CustomSelect from "./CustomSelect";
import {
  getLanguageColor,
  MIN_STARS_OPTIONS,
  POPULAR_LANGUAGES,
  SORT_OPTIONS,
  TIMEFRAME_OPTIONS,
} from "../utils/repoHelpers";

const QUICK_TOPICS = ["ai", "llm", "agents", "mcp", "cli", "react", "rust"];

const LANGUAGE_OPTIONS = POPULAR_LANGUAGES.map((lang) => ({
  label: lang === "All" ? "All Languages" : lang,
  value: lang,
}));

const SORT_SELECT_OPTIONS = SORT_OPTIONS.map((opt) => ({
  label: `Sort: ${opt.label}`,
  value: opt.value,
}));

function FilterBar({
  searchInput,
  onSearchChange,
  timeframe,
  onTimeframeChange,
  language,
  onLanguageChange,
  sort,
  onSortChange,
  minStars,
  onMinStarsChange,
  onResetFilters,
}) {
  const hasActiveFilters =
    searchInput.trim() !== "" ||
    timeframe !== 7 ||
    language !== "All" ||
    sort !== "stars" ||
    minStars !== 0;

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3.5">
      {/* Top Row: Search + Custom Selects */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        {/* Search Input */}
        <div className="lg:col-span-4 relative">
          <SearchIcon
            sx={{ fontSize: 18 }}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search repos, topics (e.g. ai, mcp, cli)..."
            className="w-full pl-9 pr-8 py-2 rounded-xl text-sm bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <CloseIcon sx={{ fontSize: 16 }} />
            </button>
          )}
        </div>

        {/* Timeframe */}
        <div className="lg:col-span-2">
          <CustomSelect
            label="Timeframe"
            value={timeframe}
            options={TIMEFRAME_OPTIONS}
            onChange={onTimeframeChange}
            icon={<CalendarTodayIcon sx={{ fontSize: 15 }} />}
          />
        </div>

        {/* Language */}
        <div className="lg:col-span-2">
          <CustomSelect
            label="Programming Language"
            value={language}
            options={LANGUAGE_OPTIONS}
            onChange={onLanguageChange}
            renderDot={(val) =>
              val === "All" ? "#6366f1" : getLanguageColor(val)
            }
          />
        </div>

        {/* Sort */}
        <div className="lg:col-span-2">
          <CustomSelect
            label="Sort By"
            value={sort}
            options={SORT_SELECT_OPTIONS}
            onChange={onSortChange}
            icon={<SortIcon sx={{ fontSize: 16 }} />}
          />
        </div>

        {/* Min Stars */}
        <div className="lg:col-span-2">
          <CustomSelect
            label="Minimum Stars"
            value={minStars}
            options={MIN_STARS_OPTIONS}
            onChange={onMinStarsChange}
            icon={<StarOutlineIcon sx={{ fontSize: 16 }} />}
          />
        </div>
      </div>

      {/* Bottom Row: Quick Trending Topics + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            <WhatshotIcon sx={{ fontSize: 14 }} className="text-amber-500" />
            Hot topics:
          </span>
          {QUICK_TOPICS.map((topic) => {
            const isActive = searchInput.trim().toLowerCase() === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => onSearchChange(isActive ? "" : topic)}
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                #{topic}
              </button>
            );
          })}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-500 dark:text-slate-400 dark:hover:text-indigo-400 transition cursor-pointer"
          >
            <RestartAltIcon sx={{ fontSize: 15 }} />
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}

export default FilterBar;
