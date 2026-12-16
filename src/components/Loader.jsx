import { CircularProgress } from "@mui/material";

function Loader({ label = "Loading..." }) {
  return (
    <div className="flex flex-col justify-center items-center py-12 gap-3">
      <CircularProgress size={30} sx={{ color: "#6366f1" }} />
      {label && (
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>
      )}
    </div>
  );
}

export default Loader;
