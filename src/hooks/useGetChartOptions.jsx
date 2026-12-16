import { useMemo } from "react";
import { useSelector } from "react-redux";
import Highcharts from "highcharts";

const SERIES_COLORS = {
  commits: "#6366f1", // indigo
  additions: "#10b981", // emerald
  deletions: "#f43f5e", // rose
};

const CONTRIBUTOR_PALETTE = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#06b6d4",
  "#8b5cf6",
  "#f97316",
  "#14b8a6",
];

function useGetChartOptions({ type, isContributor = false, isDark = true }) {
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

  const chartOptions = useMemo(() => {
    const rawSeries = activityData
      ? JSON.parse(JSON.stringify(activityData))
      : [];

    // Limit contributor series to top 8 by total value for readability
    const seriesData = isContributor
      ? [...rawSeries]
          .sort((a, b) => {
            const sumA = (a.data || []).reduce((acc, pt) => acc + Math.abs(pt[1] || 0), 0);
            const sumB = (b.data || []).reduce((acc, pt) => acc + Math.abs(pt[1] || 0), 0);
            return sumB - sumA;
          })
          .slice(0, 8)
      : rawSeries;

    const accent = SERIES_COLORS[type] || SERIES_COLORS.commits;
    const textColor = isDark ? "#94a3b8" : "#475569";
    const titleColor = isDark ? "#f1f5f9" : "#0f172a";
    const gridColor = isDark ? "rgba(148, 163, 184, 0.1)" : "rgba(15, 23, 42, 0.08)";
    const tooltipBg = isDark ? "rgba(15, 23, 42, 0.95)" : "rgba(255, 255, 255, 0.96)";
    const tooltipBorder = isDark ? "#334155" : "#cbd5e1";

    const capitalizedType = type.charAt(0).toUpperCase() + type.slice(1);

    return {
      chart: {
        type: isContributor ? "spline" : "areaspline",
        zoomType: "x",
        backgroundColor: "transparent",
        height: 290,
        style: {
          fontFamily: "Inter, sans-serif",
        },
      },
      credits: { enabled: false },
      colors: isContributor ? CONTRIBUTOR_PALETTE : [accent],
      title: {
        text: isContributor
          ? `Top Contributors — ${capitalizedType}`
          : `Weekly ${capitalizedType}`,
        align: "left",
        style: {
          color: titleColor,
          fontSize: "14px",
          fontWeight: "600",
        },
      },
      subtitle: {
        text: "Drag to zoom · Click legend to toggle",
        align: "left",
        style: {
          color: textColor,
          fontSize: "11px",
        },
      },
      xAxis: {
        type: "datetime",
        lineColor: gridColor,
        tickColor: gridColor,
        labels: {
          format: "{value:%b %e}",
          style: { color: textColor, fontSize: "11px" },
        },
      },
      yAxis: {
        title: { text: null },
        gridLineColor: gridColor,
        labels: {
          style: { color: textColor, fontSize: "11px" },
        },
      },
      legend: {
        enabled: isContributor,
        itemStyle: { color: textColor, fontSize: "11px", fontWeight: "500" },
        itemHoverStyle: { color: titleColor },
      },
      plotOptions: {
        areaspline: {
          fillColor: {
            linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
            stops: [
              [0, Highcharts.color(accent).setOpacity(0.32).get("rgba")],
              [1, Highcharts.color(accent).setOpacity(0.0).get("rgba")],
            ],
          },
          lineWidth: 2,
          marker: { enabled: false, states: { hover: { enabled: true, radius: 4 } } },
        },
        spline: {
          lineWidth: 2,
          marker: { enabled: false, states: { hover: { enabled: true, radius: 4 } } },
        },
      },
      tooltip: {
        backgroundColor: tooltipBg,
        borderColor: tooltipBorder,
        borderRadius: 10,
        shadow: true,
        style: { color: titleColor, fontSize: "12px" },
        useHTML: true,
        formatter: function () {
          const dateStr = Highcharts.dateFormat("%b %e, %Y", this.x);
          const valStr = Highcharts.numberFormat(this.y, 0);
          return isContributor
            ? `<div style="padding:2px 4px">
                <div style="color:${textColor};font-size:11px;margin-bottom:2px">${dateStr}</div>
                <div><span style="color:${this.color}">●</span> <b>${this.series.name}</b>: ${valStr}</div>
               </div>`
            : `<div style="padding:2px 4px">
                <div style="color:${textColor};font-size:11px;margin-bottom:2px">${dateStr}</div>
                <div><b>${capitalizedType}:</b> ${valStr}</div>
               </div>`;
        },
      },
      series: seriesData,
    };
  }, [activityData, isContributor, type, isDark]);

  return { chartOptions };
}

export default useGetChartOptions;
