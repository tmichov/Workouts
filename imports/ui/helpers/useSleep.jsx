import { Meteor } from "meteor/meteor";
import { useState } from "react";

const useSleep = () => {
  const [loading, setLoading] = useState(true);

  const getSleepData = async (date) => {
    setLoading(true);
    try {
      const result = await Meteor.callAsync("sleep.get", date);
      return result;
    } catch (error) {
      throw new Error("Failed to fetch sleep data");
    } finally {
      setLoading(false);
    }
  };

  const getSleepReport = async (from, to) => {
    setLoading(true);
    try {
      const result = await Meteor.callAsync("sleep.report", from, to);
      return result;
    } catch (error) {
      throw new Error("Failed to fetch sleep report");
    } finally {
      setLoading(false);
    }
  };

  const insertSleepData = async (sleepData) => {
    setLoading(true);
    try {
      const data = await Meteor.callAsync("sleep.insert", sleepData);

      return data;
    } catch (error) {
      throw new Error("Failed to insert sleep data");
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    getSleepReport,
    getSleepData,
    insertSleepData,
  };
};

export default useSleep;
