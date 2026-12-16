import { useEffect, useMemo, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { useDispatch } from "react-redux";
import moment from "moment";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import SearchOffIcon from "@mui/icons-material/SearchOff";

import {
  getStoredToken,
  searchApi,
  useLazySearchQuery,
} from "../store/services/searchService";
import { reset } from "../store/slices/activitySlice";
import Header from "../components/Header";
import FilterBar from "../components/FilterBar";
import RepoCard from "../components/RepoCard";
import CompareModal from "../components/CompareModal";
import TokenModal from "../components/TokenModal";
import Loader from "../components/Loader";
import { formatCompactNumber } from "../utils/repoHelpers";

function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-5 animate-pulse">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
        <div className="flex-1 space-y-3">
          <div className="h-5 w-1/3 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-3/4 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="flex gap-3 pt-1">
            <div className="h-4 w-16 rounded-md bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-16 rounded-md bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-20 rounded-md bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    </div>
  );
}

function HomePage() {
  const dispatch = useDispatch();

  // Theme state
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem("starpulse_theme");
      return saved ? saved === "dark" : true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem("starpulse_theme", isDark ? "dark" : "light");
    } catch {
      // ignore
    }
  }, [isDark]);

  // Navigation & Modals
  const [activeTab, setActiveTab] = useState("explore");
  const [expandedId, setExpandedId] = useState(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isTokenOpen, setIsTokenOpen] = useState(false);
  const [tokenState, setTokenState] = useState(() => getStoredToken() || "");

  // Filters & Pagination
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [timeframe, setTimeframe] = useState(7);
  const [language, setLanguage] = useState("All");
  const [sort, setSort] = useState("stars");
  const [minStars, setMinStars] = useState(0);
  const [page, setPage] = useState(1);
  const [repos, setRepos] = useState([]);
  const [hasMore, setHasMore] = useState(true);

  // Saved & Compare Lists
  const [savedRepos, setSavedRepos] = useState(() => {
    try {
      const raw = localStorage.getItem("starpulse_saved_repos");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [compareRepos, setCompareRepos] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem("starpulse_saved_repos", JSON.stringify(savedRepos));
    } catch {
      // ignore
    }
  }, [savedRepos]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (debouncedQuery !== searchInput) {
        setDebouncedQuery(searchInput);
        setRepos([]);
        setPage(1);
        setExpandedId(null);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, debouncedQuery]);

  const date = useMemo(() => {
    if (timeframe === "all") return null;
    return moment().subtract(timeframe, "days").format("YYYY-MM-DD");
  }, [timeframe]);

  const [fetchRepos, { data: reposData, isFetching, isError, error }] =
    useLazySearchQuery();

  useEffect(() => {
    fetchRepos({
      date,
      page,
      language,
      query: debouncedQuery,
      sort,
      minStars,
    });
  }, [date, page, language, debouncedQuery, sort, minStars, fetchRepos]);

  useEffect(() => {
    if (!reposData) return;
    const incoming = reposData.items ?? [];
    setRepos((prev) => {
      const existingIds = new Set(prev.map((r) => r.id));
      const uniqueIncoming = incoming.filter((r) => !existingIds.has(r.id));
      const nextList = page === 1 ? incoming : [...prev, ...uniqueIncoming];
      const maxAvailable = Math.min(reposData.total_count || 0, 1000);
      setHasMore(nextList.length < maxAvailable && incoming.length > 0);
      return nextList;
    });
  }, [reposData, page]);

  const resetPagination = () => {
    setRepos([]);
    setPage(1);
    setExpandedId(null);
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedQuery("");
    setTimeframe(7);
    setLanguage("All");
    setSort("stars");
    setMinStars(0);
    resetPagination();
  };

  const handleToggleExpand = (repoId) => {
    setExpandedId((prev) => (prev === repoId ? null : repoId));
    dispatch(reset());
  };

  const handleToggleBookmark = (repo) => {
    setSavedRepos((prev) => {
      const exists = prev.some((r) => r.id === repo.id);
      return exists ? prev.filter((r) => r.id !== repo.id) : [repo, ...prev];
    });
  };

  const handleToggleCompare = (repo) => {
    setCompareRepos((prev) => {
      const exists = prev.some((r) => r.id === repo.id);
      if (exists) return prev.filter((r) => r.id !== repo.id);
      if (prev.length >= 3) {
        return [...prev.slice(1), repo];
      }
      return [...prev, repo];
    });
  };

  const handleSaveToken = (newToken) => {
    try {
      if (newToken) {
        localStorage.setItem("github_pat_token", newToken);
      } else {
        localStorage.removeItem("github_pat_token");
      }
    } catch {
      // ignore
    }
    setTokenState(newToken);
    dispatch(searchApi.util.resetApiState());
    resetPagination();
    fetchRepos({
      date,
      page: 1,
      language,
      query: debouncedQuery,
      sort,
      minStars,
    });
  };

  const displayedRepos = activeTab === "saved" ? savedRepos : repos;
  const savedIds = useMemo(
    () => new Set(savedRepos.map((r) => r.id)),
    [savedRepos]
  );
  const compareIds = useMemo(
    () => new Set(compareRepos.map((r) => r.id)),
    [compareRepos]
  );

  // Summary metrics for displayed repos
  const summaryStats = useMemo(() => {
    const totalStars = displayedRepos.reduce(
      (sum, r) => sum + (r.stargazers_count || 0),
      0
    );
    const langCounts = {};
    displayedRepos.forEach((r) => {
      if (r.language) {
        langCounts[r.language] = (langCounts[r.language] || 0) + 1;
      }
    });
    const topLang =
      Object.entries(langCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
    return { totalStars, topLang };
  }, [displayedRepos]);

  const errorMessage =
    error?.data?.message ||
    (error?.status === 403
      ? "GitHub API rate limit exceeded. Add a personal access token to continue."
      : "Failed to fetch repositories from GitHub.");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={savedRepos.length}
        compareCount={compareRepos.length}
        onOpenCompare={() => setIsCompareOpen(true)}
        onOpenTokenModal={() => setIsTokenOpen(true)}
        hasToken={Boolean(tokenState)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {activeTab === "explore" && (
          <FilterBar
            searchInput={searchInput}
            onSearchChange={setSearchInput}
            timeframe={timeframe}
            onTimeframeChange={(val) => {
              setTimeframe(val);
              resetPagination();
            }}
            language={language}
            onLanguageChange={(val) => {
              setLanguage(val);
              resetPagination();
            }}
            sort={sort}
            onSortChange={(val) => {
              setSort(val);
              resetPagination();
            }}
            minStars={minStars}
            onMinStarsChange={(val) => {
              setMinStars(val);
              resetPagination();
            }}
            onResetFilters={handleResetFilters}
          />
        )}

        {/* Summary Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {activeTab === "explore" ? (
              <span>
                Showing{" "}
                <strong className="text-slate-900 dark:text-slate-100">
                  {repos.length}
                </strong>{" "}
                {reposData?.total_count != null && (
                  <>
                    of{" "}
                    <strong className="text-slate-900 dark:text-slate-100">
                      {reposData.total_count.toLocaleString()}
                    </strong>{" "}
                    matching
                  </>
                )}{" "}
                repositories
              </span>
            ) : (
              <span>
                <strong className="text-slate-900 dark:text-slate-100">
                  {savedRepos.length}
                </strong>{" "}
                saved repositories
              </span>
            )}

            {displayedRepos.length > 0 && (
              <>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span>
                  Combined Stars:{" "}
                  <strong className="text-amber-500">
                    ★ {formatCompactNumber(summaryStats.totalStars)}
                  </strong>
                </span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span>
                  Top Language:{" "}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {summaryStats.topLang}
                  </strong>
                </span>
              </>
            )}
          </div>

          {compareRepos.length > 0 && (
            <button
              type="button"
              onClick={() => setIsCompareOpen(true)}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Open comparison ({compareRepos.length}/3) →
            </button>
          )}
        </div>

        {/* Error Banner */}
        {activeTab === "explore" && isError && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-sm text-rose-600 dark:text-rose-300">
              <WarningAmberIcon sx={{ fontSize: 20 }} />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsTokenOpen(true)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition cursor-pointer"
            >
              Add GitHub Token
            </button>
          </div>
        )}

        {/* Repo List */}
        {activeTab === "explore" ? (
          isFetching && repos.length === 0 ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : repos.length > 0 ? (
            <InfiniteScroll
              hasMore={hasMore}
              next={() => setPage((p) => p + 1)}
              dataLength={repos.length}
              loader={<Loader label="Loading more trending repositories..." />}
              className="space-y-4 !overflow-visible"
            >
              {repos.map((repo, index) => (
                <RepoCard
                  key={repo.id}
                  repo={repo}
                  rank={index + 1}
                  isExpanded={expandedId === repo.id}
                  onToggleExpand={handleToggleExpand}
                  isBookmarked={savedIds.has(repo.id)}
                  onToggleBookmark={handleToggleBookmark}
                  isCompared={compareIds.has(repo.id)}
                  onToggleCompare={handleToggleCompare}
                  isDark={isDark}
                />
              ))}
            </InfiniteScroll>
          ) : (
            !isFetching &&
            !isError && (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 py-16 text-center space-y-3">
                <SearchOffIcon
                  sx={{ fontSize: 40 }}
                  className="text-slate-400 mx-auto"
                />
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                  No repositories matched your filters
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Try expanding the timeframe, lowering the minimum star count,
                  or clearing your search query.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            )
          )
        ) : savedRepos.length > 0 ? (
          <div className="space-y-4">
            {savedRepos.map((repo, index) => (
              <RepoCard
                key={repo.id}
                repo={repo}
                rank={index + 1}
                isExpanded={expandedId === repo.id}
                onToggleExpand={handleToggleExpand}
                isBookmarked={true}
                onToggleBookmark={handleToggleBookmark}
                isCompared={compareIds.has(repo.id)}
                onToggleCompare={handleToggleCompare}
                isDark={isDark}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 py-16 text-center space-y-3">
            <BookmarkBorderIcon
              sx={{ fontSize: 40 }}
              className="text-slate-400 mx-auto"
            />
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
              No saved repositories yet
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Bookmark any trending repository while exploring to keep track of
              it here.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab("explore")}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition cursor-pointer"
            >
              Explore Trending Repos
            </button>
          </div>
        )}
      </main>

      {isCompareOpen && (
        <CompareModal
          repos={compareRepos}
          onRemove={(id) =>
            setCompareRepos((prev) => prev.filter((r) => r.id !== id))
          }
          onClear={() => {
            setCompareRepos([]);
            setIsCompareOpen(false);
          }}
          onClose={() => setIsCompareOpen(false)}
        />
      )}

      {isTokenOpen && (
        <TokenModal
          currentToken={tokenState}
          onSave={handleSaveToken}
          onClose={() => setIsTokenOpen(false)}
        />
      )}
    </div>
  );
}

export default HomePage;
