import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Highcharts from "highcharts";

function useGetChartOptions({ type, isContributor = false }) {
  const [chartOptions, setChartOptions] = useState({});

  const activityData = useSelector((state) => {
    switch (type) {
      case "additions":
        return isContributor
          ? state.activity.contributorAdditionData
          : state.activity.totalAdditionData;
      case "deletions":
        return isContributor
          ? state.activity.contributorDeletionData
          : state.activity.totalDeletionData;
      case "commits":
      default:
        return isContributor
          ? state.activity.contributorCommitData
          : state.activity.totalCommitData;
    }
  });

  useEffect(() => {
    const seriesData = activityData
      ? JSON.parse(JSON.stringify(activityData))
      : [];

    setChartOptions({
      chart: {
        type: "line",
        zoomType: "x",
      },
      title: {
        text: `${isContributor ? "Contributor" : "Total"} ${type}`,
      },
      xAxis: {
        type: "datetime",
        title: { text: "Week" },
        labels: { format: "{value:%b %e, %Y}" },
      },
      yAxis: {
        title: { text: "Changes" },
      },

      tooltip: {
        formatter: function () {
          return isContributor
            ? `<p> Date: ${Highcharts.dateFormat(
                "%b %e, %Y",
                this.x
              )} <br />Changes: ${this.y} <br />  Contributor:  </p> <b>${
                this.series.name
              }</b>`
            : `<p> Date: ${Highcharts.dateFormat(
                "%b %e, %Y",
                this.x
              )} <br /> Changes: ${this.y} </p>`;
        },
      },
      series: seriesData,
    });
  }, [activityData, isContributor, type]);
  return { chartOptions };
}

export default useGetChartOptions;
