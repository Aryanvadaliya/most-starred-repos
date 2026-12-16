import moment from "moment";

export const LANGUAGE_COLORS = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Rust: "#dea584",
  Go: "#00ADD8",
  "C++": "#f34b7d",
  C: "#555555",
  Java: "#b07219",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  Ruby: "#701516",
  PHP: "#4F5D95",
  "C#": "#178600",
  Shell: "#89e051",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Vue: "#41b883",
  Dart: "#00B4AB",
  Zig: "#ec915c",
  Lua: "#000080",
  Jupyter: "#DA5B0B",
  "Jupyter Notebook": "#DA5B0B",
};

export const POPULAR_LANGUAGES = [
  "All",
  "TypeScript",
  "Python",
  "JavaScript",
  "Rust",
  "Go",
  "C++",
  "Java",
  "Swift",
  "Kotlin",
  "C#",
  "PHP",
  "Ruby",
  "Shell",
];

export const TIMEFRAME_OPTIONS = [
  { label: "Last 24 Hours", value: 1 },
  { label: "Last 7 Days", value: 7 },
  { label: "Last 14 Days", value: 14 },
  { label: "Last 30 Days", value: 30 },
  { label: "Last 90 Days", value: 90 },
  { label: "Last Year", value: 365 },
  { label: "All Time", value: "all" },
];

export const SORT_OPTIONS = [
  { label: "Most Stars", value: "stars" },
  { label: "Most Forks", value: "forks" },
  { label: "Recently Updated", value: "updated" },
];

export const MIN_STARS_OPTIONS = [
  { label: "Any Stars", value: 0 },
  { label: "50+ ★", value: 50 },
  { label: "100+ ★", value: 100 },
  { label: "500+ ★", value: 500 },
  { label: "1k+ ★", value: 1000 },
  { label: "5k+ ★", value: 5000 },
  { label: "10k+ ★", value: 10000 },
];

export function getLanguageColor(language) {
  return LANGUAGE_COLORS[language] || "#8b949e";
}

export function formatCompactNumber(num) {
  if (num == null) return "0";
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}k`;
  return num.toLocaleString();
}

export function getStarVelocity(stars, createdAt) {
  if (!stars || !createdAt) return "0";
  const days = Math.max(1, moment().diff(moment(createdAt), "days"));
  const perDay = stars / days;
  if (perDay >= 1000) return `${(perDay / 1000).toFixed(1)}k`;
  if (perDay >= 10) return Math.round(perDay).toLocaleString();
  return perDay.toFixed(1);
}

export function formatRepoSize(kb) {
  if (!kb) return "0 KB";
  if (kb >= 1024 * 1024) return `${(kb / (1024 * 1024)).toFixed(1)} GB`;
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}
