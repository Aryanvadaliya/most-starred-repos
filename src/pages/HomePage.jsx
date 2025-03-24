import React, { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { useDispatch } from "react-redux";
import moment from "moment";
import StarIcon from "@mui/icons-material/Star";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  CircularProgress,
  MenuItem,
  Select,
} from "@mui/material";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";

import Charts from "../components/Charts";
import { useLazySearchQuery } from "../store/services/searchService";
import { reset } from "../store/slices/activitySlice";
import Loader from "../components/Loader";

function HomePage() {
  const [expandedId, setExpandedId] = useState(null);
  const [timeframe, setTimeframe] = useState(7);
  const [repos, setRepos] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const date = moment().subtract(timeframe, "days").format("YYYY-MM-DD");

  const dispatch = useDispatch();

  const [fetchRepos, { data: reposData }] = useLazySearchQuery();

  useEffect(() => {
    fetchRepos({ date, page });
  }, [page, date]);

  useEffect(() => {
    if (!reposData) return;
    setRepos((prevRepos) => [...prevRepos, ...(reposData.items ?? [])]);
    setHasMore(reposData.total_count > repos.length);
  }, [reposData]);

  const handleTimeframe = (e) => {
    setTimeframe(e.target.value);
    setRepos([]);
    setPage(1);
  };

  const handleNextPage = () => {
    setPage((prevPage) => prevPage + 1);
  };

  return (
    <>
      <div className=" flex flex-wrap text-5xl justify-center text-center font-semibold sm:justify-between mx-18 my-12">
        <p> Most Starred Repos</p>
        <Select
          id="timeframe"
          value={timeframe}
          displayEmpty
          onChange={handleTimeframe}
          className="mt-4 "
        >
          <MenuItem value={7}>Last Week</MenuItem>
          <MenuItem value={14}>Last 2 Week</MenuItem>
          <MenuItem value={30}>Last Month</MenuItem>
        </Select>
      </div>

      <div className="lg:mx-36 md:mx-16 mx-4">
        {repos?.length > 0 && (
          <InfiniteScroll
            hasMore={hasMore}
            next={handleNextPage}
            dataLength={repos.length}
            loader={<Loader />}
          >
            {repos?.map((repo) => {
              return (
                <div key={repo.id}>
                  <Accordion
                    className="border border-gray-300 my-4"
                    onChange={() => {
                      setExpandedId((prevId) =>
                        prevId === repo.id ? null : repo.id
                      );
                      dispatch(reset());
                    }}
                    expanded={expandedId === repo.id}
                  >
                    <AccordionSummary
                      expandIcon={
                        <ArrowDropDownIcon sx={{ fontSize: "42px" }} />
                      }
                      className="w-full"
                    >
                      <div
                        className="flex flex-col md:flex-row justify-center  flex-wrap md:justify-between items-start mx-4 my-2 w-full"
                        key={repo.id}
                      >
                        <div className="w-full md:w-1/4 flex justify-center">
                          <img
                            src={repo.owner.avatar_url}
                            alt="Can't Load image"
                            className="w-[70%] md:w-full"
                          />
                        </div>
                        <div className="w-full md:w-3/4 ps-8 md:m-0 mt-4 md:ps-10">
                          <p className="text-3xl font-semibold">{repo.name}</p>
                          <p className="text-xl">{repo.description}</p>
                          <div className="flex flex-wrap gap-4  my-12 ">
                            <div className="flex py-2 px-4 border border-slate-300 md:me-12">
                              <StarIcon />
                              <p>{repo.stargazers_count}</p>
                            </div>
                            <p className="border border-slate-300 px-4 py-2">
                              Open Issues: {repo.open_issues_count}
                            </p>
                            <p>
                              Last Pushed {moment(repo.updated_at).fromNow()} by{" "}
                              {repo.owner.login}
                            </p>
                          </div>
                        </div>
                      </div>
                    </AccordionSummary>
                    <AccordionDetails className="w-full">
                      {expandedId === repo.id && (
                        <Charts owner={repo.owner.login} repo={repo.name} />
                      )}
                    </AccordionDetails>
                  </Accordion>
                </div>
              );
            })}
          </InfiniteScroll>
        )}
      </div>
    </>
  );
}

export default HomePage;
