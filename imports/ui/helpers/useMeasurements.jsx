import { useState } from "react";
import { Meteor } from "meteor/meteor";
import { MeasurementsCollection } from "../../api/measurements";
import { useTracker, useSubscribe } from "meteor/react-meteor-data";

const useMeasurements = (ref) => {
  const isLoading = useSubscribe("measurements");
  const [loadingInsert, setLoadingInsert] = useState(false);
  const [loadingReports, setLoadingReports] = useState(false);

  const { measurements } = useTracker(() => {
    const measurements = MeasurementsCollection.find(
      { userId: Meteor.userId() },
      { sort: { date: -1 } },
    ).fetch();

    return {
      measurements,
    };
  }, [ref]);

  const addMeasurement = async (measurement) => {
    setLoadingInsert(true);
    try {
      const res = Meteor.callAsync("measurements.insert", measurement);
      return res;
    } catch (error) {
      throw new Error("Failed to add measurement: " + error.message);
    } finally {
      setLoadingInsert(false);
    }
  };

  const getMeasurementsReport = async (dateFrom, dateTo) => {
    setLoadingReports(true);
    try {
      const res = Meteor.callAsync("measurements.report", dateFrom, dateTo);
      return res;
    } catch (error) {
      throw new Error("Failed to fetch measurements report: " + error.message);
    } finally {
      setLoadingReports(false);
    }
  };

  return {
    loading: isLoading(),
    loadingReports,
    loadingInsert,
    getMeasurementsReport,
    measurements,
    addMeasurement,
  };
};

export default useMeasurements;
