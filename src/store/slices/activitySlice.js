import { createSlice } from "@reduxjs/toolkit";

const activitySlice = createSlice({
  name: "activity",
  initialState: {
    totalAdditionData: null,
    totalDeletionData: null,
    totalCommitData: null,
    contributorAdditionData: null,
    contributorDeletionData: null,
    contributorCommitData: null,
  },
  reducers: {
    setAdditionData: (state, action) => {
      state.totalAdditionData = action.payload;
    },
    setDeletionData: (state, action) => {
      state.totalDeletionData = action.payload;
    },
    setCommitData: (state, action) => {
      state.totalCommitData = action.payload;
    },
    setContributorAdditionData: (state, action) => {
      state.contributorAdditionData = action.payload;
    },
    setContributorDeletionData: (state, action) => {
      state.contributorDeletionData = action.payload;
    },
    setContributorCommitsData: (state, action) => {
      state.contributorCommitData = action.payload;
    },
    reset: (state) => {
      state.contributorCommitData = null;
      state.contributorDeletionData = null;
      state.contributorAdditionData = null;
      state.totalCommitData = null;
      state.totalDeletionData = null;
      state.totalAdditionData = null;
    },
  },
});

export const {
  setAdditionData,
  setCommitData,
  setContributorAdditionData,
  setContributorCommitsData,
  setContributorDeletionData,
  setDeletionData,
  reset,
} = activitySlice.actions;
export default activitySlice;
