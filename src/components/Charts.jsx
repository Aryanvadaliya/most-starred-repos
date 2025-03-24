import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { MenuItem, Select } from "@mui/material";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

import {
  useGetCodeFrequencyQuery,
  useGetCommitActivityQuery,
  useGetContributorsQuery,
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

function Charts({ owner, repo }) {
  const [type, setType] = useState("commits");
  const [isCodeFrequencySkip, setIsCodeFrequencySkip] = useState(false);
  const [isCommitActivitySkip, setIsCommitActivitySkip] = useState(false);
  const [isContributorsSkip, setIsContributorsSkip] = useState(false);
  const [isContributorDataLoading, setIsContributorDataLoading] =
    useState(true);
  const [isCommitActivityDataLoading, setIsCommitActivityDataLoading] =
    useState(true);

  const dispatch = useDispatch();

  const { data: codeFrequencyData } = useGetCodeFrequencyQuery(
    { owner, repo },
    { pollingInterval: 3000, skip: isCodeFrequencySkip }
  );

  const { data: commitActivityData } = useGetCommitActivityQuery(
    { owner, repo },
    { pollingInterval: 3000, skip: isCommitActivitySkip }
  );

  const { data: contributorsData } = useGetContributorsQuery(
    { owner, repo },
    { pollingInterval: 3000, skip: isContributorsSkip }
  );

  const { chartOptions } = useGetChartOptions({ type });
  const { chartOptions: contributorChartOptions } = useGetChartOptions({
    type,
    isContributor: true,
  });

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
        const login = contributor.author?.login;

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
  }, [contributorsData]);

  useEffect(() => {
    if (!commitActivityData) return;
    if (commitActivityData?.status !== 202) {
      setIsCommitActivityDataLoading(false);
      setIsCommitActivitySkip(true);
      const series = [
        {
          name: "Changes",
          data: commitActivityData?.data?.map((object) => [
            object.week * 1000,
            object.total,
          ]),
        },
      ];
      dispatch(setCommitData(series));
    }
  }, [commitActivityData]);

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
            object[2],
          ]),
        },
      ];
      dispatch(setAdditionData(additionSeries));
      dispatch(setDeletionData(deletionSeries));
    }
  }, [codeFrequencyData]);

  const handleTypeChange = (e) => {
    setType(e.target.value);
  };

  return (
    <>
      <div className="flex justify-end">
        <Select
          id="select"
          value={type}
          displayEmpty
          onChange={handleTypeChange}
        >
          <MenuItem value="commits">Commits</MenuItem>
          <MenuItem value="additions">Additions</MenuItem>
          <MenuItem value="deletions">Deletions</MenuItem>
        </Select>
      </div>
      {(isCommitActivityDataLoading || isContributorDataLoading) && <Loader />}
      {!isCommitActivityDataLoading && (
        <HighchartsReact highcharts={Highcharts} options={chartOptions} />
      )}
      {!isContributorDataLoading && (
        <HighchartsReact
          highcharts={Highcharts}
          options={contributorChartOptions}
        />
      )}
    </>
  );
}

export default Charts;
