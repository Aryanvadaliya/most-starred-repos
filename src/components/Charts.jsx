import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import moment from "moment";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CallSplitIcon from "@mui/icons-material/CallSplit";
import StorageIcon from "@mui/icons-material/Storage";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";

import {
  useGetCodeFrequencyQuery,
  useGetCommitActivityQuery,
  useGetContributorsQuery,
  useGetRepoLanguagesQuery,
  useGetRepoReleasesQuery,
} from "../store/services/searchService";
import {
  setAdditionData,
  setCommitData,
  setContributorAdditionData,
  setContributorCommitsData,
  setContributorDeletionData,
  setDeletionData,
} from "../store/slices/activitySlice";
import useGetChartOptions from "../hooks/useGetChartOptions";
import Loader from "./Loader";
import {
  formatCompactNumber,
  formatRepoSize,
  getLanguageColor,
} from "../utils/repoHelpers";

function Charts({ repoData, isDark }) {
  const owner = repoData.owner.login;
  const repo = repoData.name;

  const [type, setType] = useState("commits");
  const [copiedClone, setCopiedClone] = useState(false);
  const [isCodeFrequencySkip, setIsCodeFrequencySkip] = useState(false);
  const [isCommitActivitySkip, setIsCommitActivitySkip] = useState(false);
  const [isContributorsSkip, setIsContributorsSkip] = useState(false);
  const [isContributorDataLoading, setIsContributorDataLoading] = useState(true);
  const [isCommitActivityDataLoading, setIsCommitActivityDataLoading] =
    useState(true);

  const dispatch = useDispatch();

  const { data: languagesData } = useGetRepoLanguagesQuery({ owner, repo });
  const { data: releasesData } = useGetRepoReleasesQuery({ owner, repo });

  const {
    data: codeFrequencyData,
    isError: isCodeFreqError,
  } = useGetCodeFrequencyQuery(
    { owner, repo },
    { pollingInterval: 3000, skip: isCodeFrequencySkip }
  );

  const {
    data: commitActivityData,
    isError: isCommitError,
  } = useGetCommitActivityQuery(
    { owner, repo },
    { pollingInterval: 3000, skip: isCommitActivitySkip }
  );

  const {
    data: contributorsData,
    isError: isContribError,
  } = useGetContributorsQuery(
    { owner, repo },
    { pollingInterval: 3000, skip: isContributorsSkip }
  );

  const { chartOptions } = useGetChartOptions({ type, isDark });
  const { chartOptions: contributorChartOptions } = useGetChartOptions({
    type,
    isContributor: true,
    isDark,
  });

  useEffect(() => {
    if (isContribError) {
      setIsContributorDataLoading(false);
      setIsContributorsSkip(true);
    }
  }, [isContribError]);

  useEffect(() => {
    if (isCommitError) {
      setIsCommitActivityDataLoading(false);
      setIsCommitActivitySkip(true);
    }
  }, [isCommitError]);

  useEffect(() => {
    if (isCodeFreqError) {
      setIsCodeFrequencySkip(true);
    }
  }, [isCodeFreqError]);

  useEffect(() => {
    if (!contributorsData) return;
    if (contributorsData?.status !== 202) {
      setIsContributorDataLoading(false);
      setIsContributorsSkip(true);
      const contributorAdditionSeries = [];
      const contributorDeletionSeries = [];
      const contributorCommitSeries = [];

      contributorsData?.data?.forEach((contributor) => {
        const weeks = contributor.weeks.slice(
          contributor.weeks.length > 52
            ? Math.abs(52 - contributor.weeks.length)
            : 0
        );
        const login = contributor.author?.login || "unknown";

        contributorAdditionSeries.push({
          name: login,
          data: weeks.map((week) => [week.w * 1000, week.a]),
        });
        contributorDeletionSeries.push({
          name: login,
          data: weeks.map((week) => [week.w * 1000, week.d]),
        });
        contributorCommitSeries.push({
          name: login,
          data: weeks.map((week) => [week.w * 1000, week.c]),
        });
      });
      dispatch(setContributorAdditionData(contributorAdditionSeries));
      dispatch(setContributorDeletionData(contributorDeletionSeries));
      dispatch(setContributorCommitsData(contributorCommitSeries));
    }
  }, [contributorsData, dispatch]);

  useEffect(() => {
    if (!commitActivityData) return;
    if (commitActivityData?.status !== 202) {
      setIsCommitActivityDataLoading(false);
      setIsCommitActivitySkip(true);
      const series = [
        {
          name: "Commits",
          data: commitActivityData?.data?.map((object) => [
            object.week * 1000,
            object.total,
          ]),
        },
      ];
      dispatch(setCommitData(series));
    }
  }, [commitActivityData, dispatch]);

  useEffect(() => {
    if (!codeFrequencyData) return;
    if (codeFrequencyData?.status !== 202) {
      setIsCodeFrequencySkip(true);
      const additionSeries = [
        {
          name: "Additions",
          data: codeFrequencyData?.data?.map((object) => [
            object[0] * 1000,
            object[1],
          ]),
        },
      ];
      const deletionSeries = [
        {
          name: "Deletions",
          data: codeFrequencyData?.data?.map((object) => [
            object[0] * 1000,
            Math.abs(object[2]),
          ]),
        },
      ];
      dispatch(setAdditionData(additionSeries));
      dispatch(setDeletionData(deletionSeries));
    }
  }, [codeFrequencyData, dispatch]);

  // Compute language breakdown percentages
  const languageEntries = (() => {
    if (!languagesData || typeof languagesData !== "object") return [];
    const total = Object.values(languagesData).reduce((a, b) => a + b, 0);
    if (total === 0) return [];
    return Object.entries(languagesData)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([lang, bytes]) => ({
        lang,
        pct: ((bytes / total) * 100).toFixed(1),
        color: getLanguageColor(lang),
      }));
  })();

  const latestRelease = Array.isArray(releasesData) ? releasesData[0] : null;
  const cloneCmd = `git clone ${repoData.clone_url}`;

  const handleCopyClone = () => {
    navigator.clipboard.writeText(cloneCmd);
    setCopiedClone(true);
    setTimeout(() => setCopiedClone(false), 2000);
  };

  return (
    <div className="space-y-5 pt-2">
      {/* Quick Repo Metadata & Clone Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 p-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <VisibilityIcon sx={{ fontSize: 14 }} />
              <span>Watchers</span>
            </div>
            <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
              {formatCompactNumber(repoData.subscribers_count ?? repoData.watchers_count)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 p-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <CallSplitIcon sx={{ fontSize: 14 }} />
              <span>Forks</span>
            </div>
            <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
              {formatCompactNumber(repoData.forks_count)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 p-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <StorageIcon sx={{ fontSize: 14 }} />
              <span>Repo Size</span>
            </div>
            <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
              {formatRepoSize(repoData.size)}
            </p>
          </div>
          <div className="rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 p-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <CalendarTodayIcon sx={{ fontSize: 14 }} />
              <span>Created</span>
            </div>
            <p className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
              {moment(repoData.created_at).format("MMM D, YYYY")}
            </p>
          </div>
        </div>

        {/* Clone Command + Release / Homepage */}
        <div className="rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 p-3 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Quick Clone
            </span>
            <div className="flex items-center gap-2">
              {latestRelease && (
                <a
                  href={latestRelease.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/25 transition"
                >
                  <LocalOfferIcon sx={{ fontSize: 11 }} />
                  {latestRelease.tag_name}
                </a>
              )}
              {repoData.homepage && (
                <a
                  href={repoData.homepage.startsWith("http") ? repoData.homepage : `https://${repoData.homepage}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Website <OpenInNewIcon sx={{ fontSize: 11 }} />
                </a>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5">
            <code className="text-xs text-slate-700 dark:text-slate-300 truncate flex-1 font-mono">
              {cloneCmd}
            </code>
            <button
              type="button"
              onClick={handleCopyClone}
              title="Copy clone command"
              className="p-1 rounded-md text-slate-500 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {copiedClone ? (
                <CheckIcon sx={{ fontSize: 15 }} className="text-emerald-500" />
              ) : (
                <ContentCopyIcon sx={{ fontSize: 15 }} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Language Breakdown Bar */}
      {languageEntries.length > 0 && (
        <div className="rounded-xl bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Language Breakdown
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-slate-200 dark:bg-slate-700">
            {languageEntries.map((item) => (
              <div
                key={item.lang}
                style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                title={`${item.lang}: ${item.pct}%`}
                className="h-full transition-all duration-300"
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2.5">
            {languageEntries.map((item) => (
              <div key={item.lang} className="flex items-center gap-1.5 text-xs">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {item.lang}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {item.pct}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Activity Charts Header & Metric Switcher */}
      <div className="rounded-xl bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Repository Activity Analytics
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Weekly commit velocity and top contributor trends
            </p>
          </div>
          <div className="inline-flex rounded-lg p-1 bg-slate-200/80 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-700/70">
            {["commits", "additions", "deletions"].map((metric) => (
              <button
                key={metric}
                type="button"
                onClick={() => setType(metric)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition cursor-pointer ${
                  type === metric
                    ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                {metric}
              </button>
            ))}
          </div>
        </div>

        {(isCommitActivityDataLoading || isContributorDataLoading) && (
          <Loader label="Crunching GitHub repository stats..." />
        )}

        {isCommitError && isContribError && (
          <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Activity stats are currently unavailable for this repository (GitHub API rate limit or computing stats).
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {!isCommitActivityDataLoading && !isCommitError && (
            <div className="rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-3">
              <HighchartsReact highcharts={Highcharts} options={chartOptions} />
            </div>
          )}
          {!isContributorDataLoading && !isContribError && (
            <div className="rounded-lg bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-3">
              <HighchartsReact
                highcharts={Highcharts}
                options={contributorChartOptions}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Charts;
