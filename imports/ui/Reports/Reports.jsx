import React from "react";
import { useTracker } from "meteor/react-meteor-data";
import { Measurements } from "../../api/measurements";
import { UserProfiles, WorkoutHistory } from "../../api/workouts";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Dumbbell, User, Activity, TrendingUp } from "lucide-react";

export default function ReportPage() {
  const { profile, measurements, history } = useTracker(() => {
    Meteor.subscribe("measurements");
    Meteor.subscribe("workoutHistory");
    Meteor.subscribe("userProfile");

    return {
      profile: UserProfiles.findOne({ userId: Meteor.userId() }),
      measurements: Measurements.find({}, { sort: { date: 1 } }).fetch(),
      history: WorkoutHistory.find({}, { sort: { date: 1 } }).fetch(),
    };
  }, []);

  // Age calculation
  const age = profile?.birthday
    ? Math.floor(
        (Date.now() - new Date(profile.birthday)) / (365 * 24 * 60 * 60 * 1000),
      )
    : null;

  // Transform measurements for chart
  const weightData = measurements.map((m) => ({
    date: new Date(m.date).toLocaleDateString(),
    weight: m.weight,
  }));

  // Workout consistency (last 30 days)
  const last30days = history.filter(
    (h) => new Date(h.date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  );
  const workoutsCompleted = last30days.filter(
    (h) => h.type === "workoutComplete",
  ).length;

  return (
    <div className="p-4 space-y-4 bg-blue-50 min-h-screen">
      {/* Profile Summary */}
      <div className="bg-white shadow-md rounded-2xl">
        <div className="p-4 flex items-center space-x-4">
          <User className="text-blue-500" size={32} />
          <div>
            <p className="text-lg font-semibold">
              {profile?.name || "Anonymous"}
            </p>
            <p className="text-sm text-gray-600">
              {profile?.gender} {age ? `· ${age} yrs` : null}
            </p>
          </div>
        </div>
      </div>

      {/* Measurements Chart */}
      <div className="bg-white shadow-md rounded-2xl">
        <div className="p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Activity className="text-blue-500" size={20} />
            <h2 className="text-md font-semibold">Weight Trend</h2>
          </div>
          {weightData.length > 0 ? (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightData}>
                  <XAxis dataKey="date" hide={true} />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="#3b82f6"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No measurements yet</p>
          )}
        </div>
      </div>

      {/* Workout Consistency */}
      <div className="bg-white shadow-md rounded-2xl">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Dumbbell className="text-blue-500" size={20} />
            <h2 className="text-md font-semibold">Last 30 Days</h2>
          </div>
          <p className="text-lg font-bold text-blue-600">
            {workoutsCompleted} workouts
          </p>
        </div>
      </div>

      {/* Best Lift (example: Bench Press) */}
      <div className="bg-white shadow-md rounded-2xl">
        <div className="p-4">
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="text-blue-500" size={20} />
            <h2 className="text-md font-semibold">Best Lifts</h2>
          </div>
          {/* For simplicity, show max weight per exercise */}
          {Object.entries(
            history.reduce((acc, h) => {
              if (h.weight) {
                acc[h.exerciseName] = Math.max(
                  acc[h.exerciseName] || 0,
                  h.weight,
                );
              }
              return acc;
            }, {}),
          ).map(([exercise, max]) => (
            <p key={exercise} className="text-sm text-gray-700">
              {exercise}: <span className="font-semibold">{max} kg</span>
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
