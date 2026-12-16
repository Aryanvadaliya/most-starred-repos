import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import KeyIcon from "@mui/icons-material/Key";

function TokenModal({ currentToken, onSave, onClose }) {
  const [token, setToken] = useState(currentToken || "");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(token.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500">
              <KeyIcon sx={{ fontSize: 18 }} />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              GitHub API Token
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
          Unauthenticated GitHub API requests are limited to 60/hour (10
          searches/min). Adding a Personal Access Token increases this to
          5,000/hour. Stored locally in your browser only.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
            className="w-full px-3 py-2 rounded-xl text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
          <div className="flex items-center justify-end gap-2">
            {currentToken && (
              <button
                type="button"
                onClick={() => {
                  onSave("");
                  onClose();
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-medium text-rose-500 hover:bg-rose-500/10 cursor-pointer"
              >
                Remove Token
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm cursor-pointer"
            >
              Save Token
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TokenModal;
