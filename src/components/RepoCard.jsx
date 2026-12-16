import moment from "moment";
import StarIcon from "@mui/icons-material/Star";
import CallSplitIcon from "@mui/icons-material/CallSplit";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import BalanceIcon from "@mui/icons-material/Balance";

import Charts from "./Charts";
import {
  formatCompactNumber,
  getLanguageColor,
  getStarVelocity,
} from "../utils/repoHelpers";

function getRankBadgeStyle(rank) {
  if (rank === 1)
    return "bg-amber-500/15 text-amber-500 border-amber-500/30";
  if (rank === 2)
    return "bg-slate-400/15 text-slate-400 border-slate-400/30";
  if (rank === 3)
    return "bg-orange-500/15 text-orange-400 border-orange-500/30";
  return "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700";
}

function RepoCard({
  repo,
  rank,
  isExpanded,
  onToggleExpand,
  isBookmarked,
  onToggleBookmark,
  isCompared,
  onToggleCompare,
  isDark,
}) {
  const velocity = getStarVelocity(repo.stargazers_count, repo.created_at);
  const langColor = getLanguageColor(repo.language);

  return (
    <article
      className={`rounded-2xl border transition-all duration-200 bg-white dark:bg-slate-900/80 ${
        isExpanded
          ? "border-indigo-500/60 shadow-lg shadow-indigo-500/10"
          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm"
      }`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          {/* Left: Rank + Avatar + Repo Title & Description */}
          <div className="flex items-start gap-3.5 min-w-0 flex-1">
            <div className="flex flex-col items-center gap-2 shrink-0">
              <span
                className={`px-2 py-0.5 rounded-lg text-xs font-bold border ${getRankBadgeStyle(
                  rank
                )}`}
              >
                #{rank}
              </span>
              <img
                src={repo.owner.avatar_url}
                alt={repo.owner.login}
                loading="lazy"
                className="w-12 h-12 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-1.5 text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition truncate"
                >
                  <span className="font-normal text-slate-500 dark:text-slate-400">
                    {repo.owner.login} /
                  </span>
                  <span className="truncate">{repo.name}</span>
                  <OpenInNewIcon
                    sx={{ fontSize: 14 }}
                    className="opacity-0 group-hover:opacity-100 transition shrink-0"
                  />
                </a>

                <span
                  title="Average stars gained per day since creation"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                >
                  <TrendingUpIcon sx={{ fontSize: 13 }} />
                  {velocity} ★/day
                </span>
              </div>

              <p
                className={`mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed ${
                  isExpanded ? "" : "line-clamp-2"
                }`}
              >
                {repo.description || "No description provided."}
              </p>

              {/* Topics */}
              {repo.topics?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {repo.topics.slice(0, 5).map((topic) => (
                    <span
                      key={topic}
                      className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/15"
                    >
                      {topic}
                    </span>
                  ))}
                  {repo.topics.length > 5 && (
                    <span className="px-2 py-0.5 rounded-md text-[11px] text-slate-400">
                      +{repo.topics.length - 5}
                    </span>
                  )}
                </div>
              )}

              {/* Metrics Row */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3.5 text-xs text-slate-600 dark:text-slate-400">
                {repo.language && (
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: langColor }}
                    />
                    {repo.language}
                  </span>
                )}

                <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                  <StarIcon sx={{ fontSize: 15 }} />
                  {formatCompactNumber(repo.stargazers_count)}
                </span>

                <span className="inline-flex items-center gap-1">
                  <CallSplitIcon sx={{ fontSize: 14 }} />
                  {formatCompactNumber(repo.forks_count)} forks
                </span>

                <span className="inline-flex items-center gap-1">
                  <ErrorOutlineIcon sx={{ fontSize: 14 }} />
                  {formatCompactNumber(repo.open_issues_count)} issues
                </span>

                {repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION" && (
                  <span className="inline-flex items-center gap-1">
                    <BalanceIcon sx={{ fontSize: 13 }} />
                    {repo.license.spdx_id}
                  </span>
                )}

                <span className="text-slate-400 dark:text-slate-500">
                  Updated {moment(repo.pushed_at || repo.updated_at).fromNow()}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Action Buttons */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onToggleCompare(repo)}
                title={isCompared ? "Remove from comparison" : "Compare repo"}
                className={`p-2 rounded-xl border text-xs font-medium transition cursor-pointer ${
                  isCompared
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-500/50"
                }`}
              >
                <CompareArrowsIcon sx={{ fontSize: 17 }} />
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(repo)}
                title={isBookmarked ? "Remove bookmark" : "Save repository"}
                className={`p-2 rounded-xl border text-xs font-medium transition cursor-pointer ${
                  isBookmarked
                    ? "bg-amber-500/15 text-amber-500 border-amber-500/30"
                    : "bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-500/50"
                }`}
              >
                {isBookmarked ? (
                  <BookmarkIcon sx={{ fontSize: 17 }} />
                ) : (
                  <BookmarkBorderIcon sx={{ fontSize: 17 }} />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleExpand(repo.id)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                isExpanded
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              <span>{isExpanded ? "Hide Analytics" : "Analytics"}</span>
              <ExpandMoreIcon
                sx={{ fontSize: 16 }}
                className={`transition-transform duration-200 ${
                  isExpanded ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* Expanded Analytics Panel */}
        {isExpanded && (
          <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800">
            <Charts repoData={repo} isDark={isDark} />
          </div>
        )}
      </div>
    </article>
  );
}

export default RepoCard;
