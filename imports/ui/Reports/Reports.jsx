import React, { useEffect, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  Moon,
  Scale,
  Dumbbell,
  Target,
  Award,
  Activity,
  Clock,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import useSleep from "../helpers/useSleep";
import { addDays, eachDayOfInterval, format } from "date-fns";
import useMeasurements from "../helpers/useMeasurements";
import useWorkouts from "../helpers/useWorkouts";

const getPeriodDates = (period) => {
  const today = new Date();
  let fromDate, toDate;
  switch (period) {
    case "7d":
      fromDate = addDays(today, -7);
      toDate = today;
      break;
    case "30d":
      fromDate = addDays(today, -30);
      toDate = today;
      break;
    case "90d":
      fromDate = addDays(today, -90);
      toDate = today;
      break;
    default:
      fromDate = addDays(today, -7);
      toDate = today;
  }

  return {
    fromDate: format(fromDate, "yyyy-MM-dd"),
    toDate: format(toDate, "yyyy-MM-dd"),
  };
};

const StatisticsPage = () => {
  const { loading: loadingSleep, getSleepReport } = useSleep();
  const { loadingReports: loadingMeasurement, getMeasurementsReport } =
    useMeasurements();
  const { loading: loadingWorkouts, getWorkoutReports } = useWorkouts();
  const [sleepData, setSleepData] = useState([]);
  const [measurementData, setMeasurementData] = useState([]);
  const [workoutData, setWorkoutData] = useState([]);
  const [hardestWorkout, setHardestWorkout] = useState({});
  const [bestSleep, setBestSleep] = useState(null);

  const [selectedPeriod, setSelectedPeriod] = useState("7d");

  const fetchSleepData = async () => {
    const { fromDate, toDate } = getPeriodDates(selectedPeriod);
    try {
      const report = await getSleepReport(fromDate, toDate);
      if (report.length > 0) {
        const best = report.reduce((best, current) =>
          current.score > best.score ? current : best,
        );

        setBestSleep(best);
      } else {
        setBestSleep(null);
      }

      setSleepData(report);
    } catch (error) {
      console.error("Error fetching sleep report:", error);
    }
  };

  const fetchMeasurementData = async () => {
    const { fromDate, toDate } = getPeriodDates(selectedPeriod);
    try {
      const measurements = await getMeasurementsReport(fromDate, toDate);
      if (measurements.length > 0) {
        setMeasurementData(measurements);
      } else {
        setMeasurementData([]);
      }
    } catch (error) {
      console.error("Error fetching measurements report:", error);
    }
  };

  const fetchWorkoutData = async () => {
    const { fromDate, toDate } = getPeriodDates(selectedPeriod);
    try {
      const workouts = await getWorkoutReports(fromDate, toDate);
      if (workouts.length > 0) {
        setWorkoutData(workouts);

        const hardest = workouts.reduce((hardest, current) =>
          current.difficultyRating > hardest.difficultyRating
            ? current
            : hardest,
        );
        setHardestWorkout(hardest);
      } else {
        setWorkoutData([]);
      }
    } catch (error) {
      console.error("Error fetching workout reports:", error);
    }
  };

  useEffect(() => {
    fetchSleepData();
    fetchMeasurementData();
    fetchWorkoutData();
  }, [selectedPeriod]);

  const buildChartData = () => {
    const { fromDate, toDate } = getPeriodDates(selectedPeriod);

    // all days in range
    const allDays = eachDayOfInterval({ start: fromDate, end: toDate });

    return allDays.map((day) => {
      const dayStr = format(day, "yyyy-MM-dd");

      const sleep = sleepData.find((s) => s.day === dayStr);
      const workout = workoutData.find((w) => w.date === dayStr);

      return {
        date: format(day, "MMM d"), // label for charts
        sleepScore: sleep?.score || 0,
        sleepDuration: sleep?.duration || 0,
        workoutDifficulty: workout?.difficultyRating || 0,
      };
    });
  };
  const chartData = buildChartData();

  // Calculate averages
  const avgSleepScore =
    Math.round(
      (sleepData.reduce((sum, d) => sum + d.score, 0) / sleepData.length) * 10,
    ) / 10;
  const avgSleepDuration =
    Math.round(
      (sleepData.reduce((sum, d) => sum + d.duration, 0) /
        sleepData.length /
        60) *
        10,
    ) / 10;

  const avgWorkoutDifficulty =
    workoutData
      .filter((w) => w.evaluated)
      .reduce((sum, w) => sum + w.difficultyRating || 0, 0) /
      workoutData.filter((w) => w.evaluated).length || 0;

  // Weight progress data
  const weightData = measurementData.map((m) => ({
    date: new Date(m.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    weight: m.weight,
    bodyFat: m.bodyFat,
  }));

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="bg-blue-100 px-4 py-6">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-4">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="p-2 rounded-lg bg-white hover:bg-blue-50 text-blue-600 border border-blue-200 transition-colors text-sm"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 3 months</option>
            </select>

            <div className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-blue-700 font-medium">
                Statistics
              </span>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-800 text-center mb-2">
            Your Progress
          </h1>

          {/* Stats - following same pattern */}
          <div className="flex items-center justify-between text-sm">
            <div className="text-blue-700">
              {workoutData.filter((w) => w.evaluated && !w.missed).length}{" "}
              workouts completed
            </div>
            <div className="flex items-center space-x-1">
              <Moon className="w-4 h-4 text-purple-600" />
              {loadingSleep ? (
                <div className="w-20 h-4 animate-pulse bg-gray-200 rounded-lg" />
              ) : (
                <span className="text-purple-700 font-medium">
                  Avg sleep: {avgSleepScore}/10
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content - following same structure */}
      <div className="px-4 py-6">
        <div className="max-w-md mx-auto">
          {/* Overview Cards */}
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Overview</h2>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-4 transition-all hover:shadow-md hover:border-blue-200">
              <div className="flex items-center space-x-2 mb-2">
                <div className="p-1.5 rounded-lg bg-blue-100">
                  <Moon className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm text-gray-600">Sleep Quality</span>
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {loadingSleep ? (
                  <span className="w-20 h-4 bg-gray-200 rounded animate-pulse block" />
                ) : (
                  <>{avgSleepScore} / 10</>
                )}
              </p>
              {loadingSleep ? (
                <div className="w-20 h-4 bg-gray-200 rounded animate-pulse" />
              ) : (
                <p className="text-xs text-gray-500">{avgSleepDuration}h avg</p>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-4 transition-all hover:shadow-md hover:border-blue-200">
              <div className="flex items-center space-x-2 mb-2">
                <div className="p-1.5 rounded-lg bg-blue-100">
                  <Dumbbell className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm text-gray-600">Workout Intensity</span>
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {avgWorkoutDifficulty}/10
              </p>
              <p className="text-xs text-gray-500">
                {workoutData.filter((w) => w.evaluated && !w.missed).length}{" "}
                completed
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-4 transition-all hover:shadow-md hover:border-blue-200">
              <div className="flex items-center space-x-2 mb-2">
                <div className="p-1.5 rounded-lg bg-blue-100">
                  <Scale className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm text-gray-600">Weight Change</span>
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {loadingMeasurement ? (
                  <span className="w-20 h-4 bg-gray-200 rounded animate-pulse block" />
                ) : (
                  <>
                    {measurementData.length > 1
                      ? `${measurementData[0].weight - measurementData[measurementData.length - 1].weight > 0 ? "+" : ""}${(measurementData[0].weight - measurementData[measurementData.length - 1].weight).toFixed(1)}`
                      : "0"}{" "}
                    kg
                  </>
                )}
              </p>
              <p className="text-xs text-gray-500">Last 30 days</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-4 transition-all hover:shadow-md hover:border-blue-200">
              <div className="flex items-center space-x-2 mb-2">
                <div className="p-1.5 rounded-lg bg-blue-100">
                  <Target className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm text-gray-600">Body Fat</span>
              </div>
              <p className="text-2xl font-bold text-gray-800">
                {measurementData[0]?.bodyFat || 0}%
              </p>
              <p className="text-xs text-gray-500">
                {measurementData.length > 1
                  ? `${measurementData[0].bodyFat - measurementData[measurementData.length - 1].bodyFat > 0 ? "+" : ""}${(measurementData[0].bodyFat - measurementData[measurementData.length - 1].bodyFat).toFixed(1)}% change`
                  : "Latest"}
              </p>
            </div>
          </div>

          {/* Sleep & Workout Trends */}
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Daily Trends
          </h2>

          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6 mb-4 transition-all hover:shadow-md hover:border-blue-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 rounded-lg bg-blue-100">
                <Activity className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Sleep & Workout Score
                </h3>
                <p className="text-sm text-gray-500">7-day comparison</p>
              </div>
            </div>

            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    stroke="#6b7280"
                  />
                  <YAxis
                    domain={[0, 10]}
                    tick={{ fontSize: 12 }}
                    stroke="#6b7280"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #dbeafe",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sleepScore"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={{ fill: "#2563eb", strokeWidth: 2, r: 4 }}
                    name="Sleep Score"
                  />
                  <Line
                    type="monotone"
                    dataKey="workoutDifficulty"
                    stroke="#60a5fa"
                    strokeWidth={2}
                    dot={{ fill: "#60a5fa", strokeWidth: 2, r: 4 }}
                    name="Workout Difficulty"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-center space-x-6 mt-2 text-sm">
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                <span className="text-gray-600">Sleep Score</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                <span className="text-gray-600">Workout Difficulty</span>
              </div>
            </div>
          </div>

          {/* Sleep Duration */}
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6 mb-4 transition-all hover:shadow-md hover:border-blue-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 rounded-lg bg-blue-100">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Sleep Duration
                </h3>
                <p className="text-sm text-gray-500">Hours per night</p>
              </div>
            </div>

            <div className="h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    stroke="#6b7280"
                  />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    stroke="#6b7280"
                    domain={[0, "dataMax + 60"]}
                    tickFormatter={(value) => `${Math.floor(value / 60)}h`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #dbeafe",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(value) => [
                      `${Math.floor(value / 60)}h ${value % 60}m`,
                      ,
                      "Sleep Duration",
                    ]}
                  />
                  <Bar
                    dataKey="sleepDuration"
                    fill="#2563eb"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Weight Progress */}
          {weightData.length > 1 && (
            <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6 mb-4 transition-all hover:shadow-md hover:border-blue-200">
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 rounded-lg bg-blue-100">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Body Composition
                  </h3>
                  <p className="text-sm text-gray-500">
                    Weight & body fat trends
                  </p>
                </div>
              </div>

              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12 }}
                      stroke="#6b7280"
                    />
                    <YAxis
                      yAxisId="weight"
                      orientation="left"
                      tick={{ fontSize: 12 }}
                      stroke="#6b7280"
                    />
                    <YAxis
                      yAxisId="bodyFat"
                      orientation="right"
                      tick={{ fontSize: 12 }}
                      stroke="#6b7280"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "white",
                        border: "1px solid #dbeafe",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Line
                      yAxisId="weight"
                      type="monotone"
                      dataKey="weight"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={{ fill: "#2563eb", strokeWidth: 2, r: 4 }}
                      name="Weight (kg)"
                    />
                    <Line
                      yAxisId="bodyFat"
                      type="monotone"
                      dataKey="bodyFat"
                      stroke="#60a5fa"
                      strokeWidth={2}
                      dot={{ fill: "#60a5fa", strokeWidth: 2, r: 4 }}
                      name="Body Fat (%)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="flex items-center justify-center space-x-6 mt-2 text-sm">
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                  <span className="text-gray-600">Weight (kg)</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                  <span className="text-gray-600">Body Fat (%)</span>
                </div>
              </div>
            </div>
          )}

          {/* Weekly Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6 mb-4 transition-all hover:shadow-md hover:border-blue-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 rounded-lg bg-blue-100">
                <Award className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Week Summary
                </h3>
                <p className="text-sm text-gray-500">Key insights</p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
                <span className="text-gray-600">Best sleep night</span>
                <span className="font-medium text-blue-700">
                  {bestSleep
                    ? format(bestSleep.date, "MMM d") +
                      ` (Score: ${bestSleep.score})`
                    : "No data available"}
                </span>
              </div>

              {hardestWorkout?.time && (
                <div className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
                  <span className="text-gray-600">Hardest workout</span>
                  <span className="font-medium text-blue-700">
                    {format(hardestWorkout.time, "MMM d")} - (Difficulty:{" "}
                    {hardestWorkout.difficultyRating})
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatisticsPage;
