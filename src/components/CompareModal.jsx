import CloseIcon from "@mui/icons-material/Close";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import moment from "moment";
import {
  formatCompactNumber,
  formatRepoSize,
  getLanguageColor,
  getStarVelocity,
} from "../utils/repoHelpers";

function CompareModal({ repos, onRemove, onClear, onClose }) {
  if (!repos || repos.length === 0) return null;

  const rows = [
    {
      label: "Stars",
      render: (r) => (
        <span className="font-bold text-amber-500">
          ★ {formatCompactNumber(r.stargazers_count)}
        </span>
      ),
    },
    {
      label: "Star Velocity",
      render: (r) => (
        <span className="font-semibold text-emerald-500">
          {getStarVelocity(r.stargazers_count, r.created_at)} ★/day
        </span>
      ),
    },
    {
      label: "Forks",
      render: (r) => formatCompactNumber(r.forks_count),
    },
    {
      label: "Open Issues",
      render: (r) => formatCompactNumber(r.open_issues_count),
    },
    {
      label: "Language",
      render: (r) =>
        r.language ? (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: getLanguageColor(r.language) }}
            />
            {r.language}
          </span>
        ) : (
          "—"
        ),
    },
    {
      label: "License",
      render: (r) => r.license?.spdx_id || "—",
    },
    {
      label: "Repo Size",
      render: (r) => formatRepoSize(r.size),
    },
    {
      label: "Created",
      render: (r) => moment(r.created_at).format("MMM D, YYYY"),
    },
    {
      label: "Last Push",
      render: (r) => moment(r.pushed_at || r.updated_at).fromNow(),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
      <div className="w-full max-w-4xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Compare Repositories ({repos.length}/3)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Side-by-side metrics and growth velocity
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClear}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
            >
              Clear All
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <CloseIcon sx={{ fontSize: 20 }} />
            </button>
          </div>
        </div>

        <div className="overflow-auto p-5">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="py-3 pr-4 text-xs font-semibold uppercase tracking-wider text-slate-400 w-36">
                  Metric
                </th>
                {repos.map((r) => (
                  <th key={r.id} className="py-3 px-4 min-w-[180px]">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={r.owner.avatar_url}
                          alt={r.owner.login}
                          className="w-7 h-7 rounded-lg shrink-0"
                        />
                        <a
                          href={r.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-500 truncate inline-flex items-center gap-1"
                        >
                          {r.name}
                          <OpenInNewIcon sx={{ fontSize: 12 }} />
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(r.id)}
                        title="Remove"
                        className="text-slate-400 hover:text-rose-500 cursor-pointer"
                      >
                        <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {rows.map((row) => (
                <tr key={row.label}>
                  <td className="py-3 pr-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {row.label}
                  </td>
                  {repos.map((r) => (
                    <td
                      key={r.id}
                      className="py-3 px-4 text-slate-800 dark:text-slate-200"
                    >
                      {row.render(r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default CompareModal;
