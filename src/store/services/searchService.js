import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const getStoredToken = () => {
  try {
    const localToken = localStorage.getItem("github_pat_token");
    if (localToken && localToken.trim()) return localToken.trim();
  } catch {
    // ignore storage errors
  }
  const envToken = import.meta.env.VITE_GITHUB_PAT_TOKEN;
  if (envToken && envToken !== "undefined" && envToken.trim()) {
    return envToken.trim();
  }
  return null;
};

export const searchApi = createApi({
  reducerPath: "searchApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://api.github.com",
    prepareHeaders: (headers) => {
      headers.set("Accept", "application/vnd.github+json");
      const token = getStoredToken();
      if (token) {
        const formatted =
          token.startsWith("Bearer ") || token.startsWith("token ")
            ? token
            : `Bearer ${token}`;
        headers.set("Authorization", formatted);
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    search: builder.query({
      query: ({
        date,
        page = 1,
        language = "All",
        query = "",
        sort = "stars",
        minStars = 0,
      }) => {
        const qualifiers = [];
        if (query && query.trim()) {
          qualifiers.push(query.trim());
        }
        if (date) {
          qualifiers.push(`created:>${date}`);
        } else if (!query?.trim() && (!minStars || minStars === 0)) {
          qualifiers.push("stars:>1000");
        }
        if (language && language !== "All") {
          qualifiers.push(`language:${encodeURIComponent(language)}`);
        }
        if (minStars && minStars > 0) {
          qualifiers.push(`stars:>=${minStars}`);
        }

        const q = qualifiers.join(" ");
        return `/search/repositories?q=${encodeURIComponent(q)}&sort=${sort}&order=desc&per_page=15&page=${page}`;
      },
    }),
    getCodeFrequency: builder.query({
      query: ({ owner, repo }) =>
        `/repos/${owner}/${repo}/stats/code_frequency`,
      transformResponse: (response, meta) => ({
        data: Array.isArray(response) ? response : [],
        status: meta?.response?.status,
      }),
    }),
    getCommitActivity: builder.query({
      query: ({ owner, repo }) =>
        `/repos/${owner}/${repo}/stats/commit_activity`,
      transformResponse: (response, meta) => ({
        data: Array.isArray(response) ? response : [],
        status: meta?.response?.status,
      }),
    }),
    getContributors: builder.query({
      query: ({ owner, repo }) =>
        `/repos/${owner}/${repo}/stats/contributors`,
      transformResponse: (response, meta) => ({
        data: Array.isArray(response) ? response : [],
        status: meta?.response?.status,
      }),
    }),
    getRepoLanguages: builder.query({
      query: ({ owner, repo }) => `/repos/${owner}/${repo}/languages`,
    }),
    getRepoReleases: builder.query({
      query: ({ owner, repo }) =>
        `/repos/${owner}/${repo}/releases?per_page=3`,
    }),
  }),
});

export const {
  useSearchQuery,
  useLazySearchQuery,
  useGetCodeFrequencyQuery,
  useGetCommitActivityQuery,
  useGetContributorsQuery,
  useGetRepoLanguagesQuery,
  useGetRepoReleasesQuery,
} = searchApi;
