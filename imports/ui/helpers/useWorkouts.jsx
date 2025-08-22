import { Meteor } from "meteor/meteor";
import { useState } from "react";

const useWorkouts = (date) => {
  const [loading, setLoading] = useState();

  const getWorkouts = async (date, shouldFetch = true) => {
    setLoading(true);
    try {
      const result = await Meteor.callAsync("workouts.get", date, shouldFetch);
      return result;
    } catch (error) {
      throw new Error("Failed to fetch workouts");
    } finally {
      setLoading(false);
    }
  };

  const evaluateWorkout = async (workout, rating) => {
    setLoading(true);
    try {
      const result = await Meteor.callAsync(
        "workouts.evaluate",
        workout,
        rating,
      );
      return result;
    } catch (error) {
      throw new Error("Failed to evaluate workout");
    } finally {
      setLoading(false);
    }
  };

  const getWorkoutReports = async (from, to) => {
    setLoading(true);
    try {
      const result = await Meteor.callAsync("workouts.reports", from, to);
      return result;
    } catch (error) {
      throw new Error("Failed to fetch workout reports");
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    getWorkouts,
    evaluateWorkout,
    getWorkoutReports,
  };
};

export default useWorkouts;
