import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const searchApi = createApi({
  reducerPath: "searchApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://api.github.com",
    prepareHeaders: (headers) => {
      headers.set(
        "Authorization",
        import.meta.env.VITE_GITHUB_PAT_TOKEN
      );
      return headers;
    },
  }),
  endpoints: (builder) => ({
    search: builder.query({
      query: ({date, page}) =>
        `/search/repositories?q=created:>${date}&sort=stars&order=desc&per_page=10&page=${page}`,
    }),
    getCodeFrequency: builder.query({
      query: ({ owner, repo }) =>
        `/repos/${owner}/${repo}/stats/code_frequency`,
      transformResponse: (response, meta) => {
        return {
          data: response,
          status: meta?.response?.status,
        };
      },
    }),
    getCommitActivity: builder.query({
      query: ({ owner, repo }) =>
        `/repos/${owner}/${repo}/stats/commit_activity`,
      transformResponse: (response, meta) => {
        return {
          data: response,
          status: meta?.response?.status,
        };
      },
    }),
    getContributors: builder.query({
      query: ({ owner, repo }) =>
        `/repos/${owner}/${repo}/stats/contributors`,
      transformResponse: (response, meta) => {
        return {
          data: response,
          status: meta?.response?.status,
        };
      },
    }),
  }),
});

export const {
  useSearchQuery,
  useLazySearchQuery,
  useGetCodeFrequencyQuery,
  useGetCommitActivityQuery,
  useGetContributorsQuery,
} = searchApi;
