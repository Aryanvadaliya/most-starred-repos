import { CircularProgress } from "@mui/material";
function Loader() {
  return (
    <div className="flex justify-center h-[300px] items-center">
      <CircularProgress />
    </div>
  );
}

export default Loader;
