import React, { useEffect, useState } from "react";
import {
  Calendar,
  Home,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
} from "lucide-react";
import WorkoutCard from "./WorkoutCard";
import SleepModal from "./SleepModal";
import { format } from "date-fns";
import useWorkouts from "../helpers/useWorkouts";

const FitnessWorkoutList = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [workouts, setWorkouts] = useState([]);
  const { loading, getWorkouts, evaluateWorkout } = useWorkouts(
    format(selectedDate, "yyyy-MM-dd"),
  );

  const fetchWorkouts = async (date, shouldFetch = true) => {
    const w = await getWorkouts(date, shouldFetch);
    setWorkouts(w || []);
  };

  useEffect(() => {
    setWorkouts([]);
    fetchWorkouts(format(selectedDate, "yyyy-MM-dd"), true);
  }, [selectedDate]);

  const handleWorkoutEvaluate = async (workoutId, rating) => {
    await evaluateWorkout(workoutId, rating);
    await getWorkouts(format(selectedDate, "yyyy-MM-dd"), false);
  };

  const navigateDate = (direction) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + direction);
    setSelectedDate(newDate);
  };

  const goToToday = () => setSelectedDate(new Date());

  const isToday = () =>
    selectedDate.toDateString() === new Date().toDateString();

  const formatSelectedDate = () =>
    selectedDate.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const completedWorkouts = workouts.filter((w) => w.evaluated).length;

  return (
    <div className="min-h-screen bg-green-50">
      {/* Header */}
      <div className="bg-green-100 px-4 py-6">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigateDate(-1)}
              className="p-2 rounded-lg bg-white hover:bg-green-50 text-green-600 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-green-600" />
              <span className="text-sm text-green-700 font-medium">
                {isToday() ? "Today" : formatSelectedDate().split(",")[0]}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              {!isToday() && (
                <button
                  onClick={goToToday}
                  className="p-2 rounded-lg bg-white hover:bg-green-50 text-green-600 transition-colors"
                >
                  <Home className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => navigateDate(1)}
                className="p-2 rounded-lg bg-white hover:bg-green-50 text-green-600 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-800 text-center mb-2">
            {formatSelectedDate()}
          </h1>

          {/* Stats */}
          <div className="flex items-center justify-between text-sm">
            <div className="text-green-700">
              {completedWorkouts} of {workouts.length} workout
              {workouts.length !== 1 ? "s" : ""} evaluated
            </div>

            <SleepModal date={format(selectedDate, "yyyy-MM-dd")} />
          </div>
        </div>
      </div>

      {/* Workouts */}
      <div className="px-4 py-6">
        <div className="max-w-md mx-auto">
          {workouts.length > 0 ? (
            <>
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Your Workouts
              </h2>
              {workouts.map((workout) => (
                <WorkoutCard
                  key={workout.id}
                  workout={workout}
                  onEvaluate={handleWorkoutEvaluate}
                />
              ))}
            </>
          ) : (
            <div className="text-center py-12">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Dumbbell className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">
                No workouts scheduled for this day
              </h3>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FitnessWorkoutList;
