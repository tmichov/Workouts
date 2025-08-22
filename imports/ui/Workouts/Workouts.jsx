import React, { useState } from "react";
import { useTracker } from "meteor/react-meteor-data";
import {
  Plus,
  Play,
  SkipForward,
  Check,
  Trash2,
  ChevronRight,
  Dumbbell,
  Calendar,
  TrendingUp,
  X,
} from "lucide-react";
import { UserProfiles, WorkoutHistory, Workouts } from "../../api/workouts";

// Home View Component
const HomeView = ({
  workouts,
  currentWorkoutIndex,
  onBeginWorkout,
  onSkipWorkout,
  onCreateWorkout,
  onDeleteWorkout,
  loading,
}) => {
  const getNextWorkout = () => {
    if (workouts.length === 0) return null;
    return workouts[currentWorkoutIndex % workouts.length];
  };

  const nextWorkout = getNextWorkout();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="text-center">
          <Dumbbell className="w-12 h-12 text-green-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading your workouts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Today's Workout
            </h1>
            <Calendar className="w-6 h-6 text-green-600" />
          </div>
          <p className="text-gray-600">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Next Workout */}
        {nextWorkout ? (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex items-center mb-4">
              <Dumbbell className="w-6 h-6 text-green-600 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">
                Next Workout
              </h2>
            </div>
            <div className="bg-green-50 rounded-lg p-4 mb-4">
              <h3 className="text-xl font-bold text-green-800 mb-2">
                {nextWorkout.name}
              </h3>
              <p className="text-green-700 mb-3">
                {nextWorkout.exercises.length} exercises
              </p>
              <div className="space-y-1">
                {nextWorkout.exercises.map((exercise, idx) => (
                  <div key={idx} className="text-sm text-green-600">
                    • {exercise.name} - {exercise.sets} sets
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={onBeginWorkout}
                className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg font-semibold flex items-center justify-center hover:bg-green-700 transition-colors"
              >
                <Play className="w-5 h-5 mr-2" />
                Begin
              </button>
              <button
                onClick={onSkipWorkout}
                className="flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-semibold flex items-center justify-center hover:bg-gray-300 transition-colors"
              >
                <SkipForward className="w-5 h-5 mr-2" />
                Skip
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6 text-center">
            <Dumbbell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              No Workouts Defined
            </h2>
            <p className="text-gray-600 mb-4">
              Create your first workout to get started!
            </p>
          </div>
        )}

        {/* Create Workout Button */}
        <button
          onClick={onCreateWorkout}
          className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-semibold flex items-center justify-center hover:bg-green-700 transition-colors mb-6"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create New Workout
        </button>

        {/* Workout List */}
        {workouts.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm">
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Your Workouts</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {workouts.map((workout, idx) => (
                <div
                  key={workout._id || idx}
                  className="p-4 flex items-center justify-between"
                >
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">
                      {workout.name}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {workout.exercises.length} exercises
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onDeleteWorkout(workout._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Create Workout View Component
const CreateWorkoutView = ({ onBack, onSave, saving }) => {
  const [newWorkout, setNewWorkout] = useState({ name: "", exercises: [] });
  const [exerciseName, setExerciseName] = useState("");
  const [exerciseSets, setExerciseSets] = useState("3");

  const addExercise = () => {
    if (!exerciseName.trim()) return;

    setNewWorkout((prev) => ({
      ...prev,
      exercises: [
        ...prev.exercises,
        { name: exerciseName.trim(), sets: parseInt(exerciseSets) || 3 },
      ],
    }));
    setExerciseName("");
    setExerciseSets("3");
  };

  const removeExercise = (index) => {
    setNewWorkout((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    if (!newWorkout.name.trim() || newWorkout.exercises.length === 0) return;
    await onSave(newWorkout);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      addExercise();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl font-bold text-gray-900">Create Workout</h1>
            <button
              onClick={onBack}
              disabled={saving}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Workout Name
              </label>
              <input
                type="text"
                value={newWorkout.name}
                onChange={(e) =>
                  setNewWorkout((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g., Push Day"
                disabled={saving}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Add Exercise
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={exerciseName}
                  onChange={(e) => setExerciseName(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Exercise name"
                  disabled={saving}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100"
                />
                <input
                  type="number"
                  value={exerciseSets}
                  onChange={(e) => setExerciseSets(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Sets"
                  disabled={saving}
                  className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent disabled:bg-gray-100"
                />
                <button
                  onClick={addExercise}
                  disabled={saving}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {newWorkout.exercises.length > 0 && (
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Exercises</h3>
                <div className="space-y-2">
                  {newWorkout.exercises.map((exercise, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
                    >
                      <span className="text-gray-900">{exercise.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">
                          {exercise.sets} sets
                        </span>
                        <button
                          onClick={() => removeExercise(idx)}
                          disabled={saving}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={handleSave}
              disabled={
                !newWorkout.name.trim() ||
                newWorkout.exercises.length === 0 ||
                saving
              }
              className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {saving ? "Saving..." : "Save Workout"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Workout Session View Component
const WorkoutSessionView = ({
  workout,
  currentExerciseIndex,
  currentSet,
  previousWorkouts,
  onCompleteSet,
  onFinishWorkout,
  onCancel,
  saving,
}) => {
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");

  const exercise = workout?.exercises[currentExerciseIndex];
  const isLastExercise = currentExerciseIndex === workout?.exercises.length - 1;
  const isLastSet = currentSet === exercise?.sets;
  console.log(previousWorkouts);
  const previousData = previousWorkouts?.[workout?.name]?.[exercise?.name];

  const handleCompleteSet = async () => {
    if (!weight || !reps) return;
    await onCompleteSet(parseFloat(weight), parseInt(reps));
    setWeight("");
    setReps("");
  };

  const handleFinishWorkout = async () => {
    if (!weight || !reps) return;
    await onFinishWorkout(parseFloat(weight), parseInt(reps));
  };

  if (!workout || !exercise) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-6">
          {/* Progress Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-lg font-bold text-gray-900">
                {workout.name}
              </h1>
              <span className="text-sm text-gray-600">
                {currentExerciseIndex + 1} / {workout.exercises.length}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${((currentExerciseIndex + currentSet / exercise.sets) / workout.exercises.length) * 100}%`,
                }}
              ></div>
            </div>
          </div>

          {/* Current Exercise */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {exercise.name}
            </h2>
            <div className="bg-green-100 rounded-lg p-4 mb-4">
              <p className="text-green-800 font-semibold text-lg">
                Set {currentSet} of {exercise.sets}
              </p>
            </div>
          </div>

          {/* Previous Performance */}
          {previousData && (
            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <div className="flex items-center mb-2">
                <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                <h3 className="font-semibold text-blue-800">Last Time</h3>
              </div>
              <div className="flex justify-between text-blue-700">
                <span>
                  {previousData.weight > 0
                    ? `${previousData.weight} kg`
                    : "Bodyweight"}
                </span>
                <span>{previousData.reps} reps</span>
                <span className="text-sm">
                  {new Date(previousData.date).toLocaleDateString()}
                </span>
              </div>
            </div>
          )}

          {/* Input Form */}
          <div className="space-y-4 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="0"
                  disabled={saving}
                  className="w-full px-3 py-3 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-center disabled:bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reps
                </label>
                <input
                  type="number"
                  value={reps}
                  onChange={(e) => setReps(e.target.value)}
                  placeholder="0"
                  disabled={saving}
                  className="w-full px-3 py-3 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-center disabled:bg-gray-100"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            {!isLastSet || !isLastExercise ? (
              <button
                onClick={handleCompleteSet}
                disabled={!weight || !reps || saving}
                className="w-full bg-green-600 text-white py-4 px-4 rounded-lg font-semibold text-lg flex items-center justify-center hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <Check className="w-5 h-5 mr-2" />
                {saving ? "Saving..." : "Complete Set"}
              </button>
            ) : (
              <button
                onClick={handleFinishWorkout}
                disabled={!weight || !reps || saving}
                className="w-full bg-green-600 text-white py-4 px-4 rounded-lg font-semibold text-lg flex items-center justify-center hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <Check className="w-5 h-5 mr-2" />
                {saving ? "Finishing..." : "Finish Workout"}
              </button>
            )}

            <button
              onClick={onCancel}
              disabled={saving}
              className="w-full bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors disabled:opacity-50"
            >
              Cancel Workout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App Component
const WorkoutApp = () => {
  // App state
  const [currentView, setCurrentView] = useState("home");
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [sessionData, setSessionData] = useState({});
  const [saving, setSaving] = useState(false);

  // Reactive data from Meteor
  const { workouts, userProfile, previousWorkouts, loading } =
    useTracker(() => {
      // Subscribe to user's workouts and profile
      const workoutsHandle = Meteor.subscribe("userWorkouts");
      const profileHandle = Meteor.subscribe("userProfile");
      const historyHandle = Meteor.subscribe("workoutHistory");

      const loading =
        !workoutsHandle.ready() ||
        !profileHandle.ready() ||
        !historyHandle.ready();

      const rawHistory = WorkoutHistory.find(
        { userId: Meteor.userId() },
        { sort: { date: -1 }, limit: 50 },
      ).fetch();

      // Map into lookup object
      const previousWorkouts = rawHistory.reduce((acc, entry) => {
        if (!acc[entry.workoutName]) acc[entry.workoutName] = {};
        if (!acc[entry.workoutName][entry.exerciseName]) {
          // Only store the latest one
          acc[entry.workoutName][entry.exerciseName] = {
            weight: entry.weight,
            reps: entry.reps,
            date: entry.timestamp || entry.date,
          };
        }
        return acc;
      }, {});

      return {
        workouts: Workouts.find({}, { sort: { createdAt: 1 } }).fetch(),
        userProfile: UserProfiles.findOne({ userId: Meteor.userId() }),
        previousWorkouts,
        loading,
      };
    }, []);

  // Get current workout index from user profile or default to 0
  const currentWorkoutIndex = userProfile?.currentWorkoutIndex || 0;

  // Handlers
  const handleBeginWorkout = () => {
    setCurrentExerciseIndex(0);
    setCurrentSet(1);
    setSessionData({});
    setCurrentView("workout-session");
  };

  const handleSkipWorkout = async () => {
    try {
      await Meteor.callAsync("workouts.skipWorkout");
    } catch (error) {
      console.error("Error skipping workout:", error);
      alert("Failed to skip workout. Please try again.");
    }
  };

  const handleCreateWorkout = () => {
    setCurrentView("create-workout");
  };

  const handleDeleteWorkout = async (workoutId) => {
    if (!confirm("Are you sure you want to delete this workout?")) return;

    try {
      await Meteor.callAsync("workouts.delete", workoutId);
    } catch (error) {
      console.error("Error deleting workout:", error);
      alert("Failed to delete workout. Please try again.");
    }
  };

  const handleSaveWorkout = async (newWorkout) => {
    setSaving(true);
    try {
      await Meteor.callAsync("workouts.create", newWorkout);
      setCurrentView("home");
    } catch (error) {
      console.error("Error creating workout:", error);
      alert("Failed to create workout. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCompleteSet = async (weight, reps) => {
    setSaving(true);
    try {
      const workout = workouts[currentWorkoutIndex % workouts.length];
      const exercise = workout.exercises[currentExerciseIndex];
      const setData = {
        workoutName: workout.name,
        exerciseName: exercise.name,
        setNumber: currentSet,
        weight,
        reps,
        timestamp: new Date(),
      };

      await Meteor.callAsync("workouts.recordSet", setData);

      setSessionData((prev) => ({
        ...prev,
        [`${workout.name}-${exercise.name}-${currentSet}`]: { weight, reps },
      }));

      if (currentSet < exercise.sets) {
        setCurrentSet((prev) => prev + 1);
      } else {
        // Move to next exercise
        if (currentExerciseIndex < workout.exercises.length - 1) {
          setCurrentExerciseIndex((prev) => prev + 1);
          setCurrentSet(1);
        }
      }
    } catch (error) {
      alert("Failed to record set. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleFinishWorkout = async (weight, reps) => {
    setSaving(true);
    try {
      const workout = workouts[currentWorkoutIndex % workouts.length];
      const exercise = workout.exercises[currentExerciseIndex];

      // Record final set
      const setData = {
        workoutName: workout.name,
        exerciseName: exercise.name,
        setNumber: currentSet,
        weight,
        reps,
        timestamp: new Date(),
      };

      await Meteor.callAsync("workouts.recordSet", setData);

      // Complete the workout
      await Meteor.callAsync("workouts.complete", {
        workoutId: workout._id,
        completedAt: new Date(),
        sessionData: {
          ...sessionData,
          [`${workout.name}-${exercise.name}-${currentSet}`]: { weight, reps },
        },
      });

      setCurrentView("home");
    } catch (error) {
      console.error("Error completing workout:", error);
      alert("Failed to complete workout. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelWorkout = () => {
    if (Object.keys(sessionData).length > 0) {
      if (
        !confirm("Are you sure you want to cancel? Your progress will be lost.")
      ) {
        return;
      }
    }
    setCurrentView("home");
  };

  const handleBackToHome = () => {
    setCurrentView("home");
  };

  // Render based on current view
  if (currentView === "create-workout") {
    return (
      <CreateWorkoutView
        onBack={handleBackToHome}
        onSave={handleSaveWorkout}
        saving={saving}
      />
    );
  }

  if (currentView === "workout-session") {
    return (
      <WorkoutSessionView
        workout={workouts[currentWorkoutIndex % workouts.length]}
        currentExerciseIndex={currentExerciseIndex}
        currentSet={currentSet}
        previousWorkouts={previousWorkouts}
        onCompleteSet={handleCompleteSet}
        onFinishWorkout={handleFinishWorkout}
        onCancel={handleCancelWorkout}
        saving={saving}
      />
    );
  }

  return (
    <HomeView
      workouts={workouts}
      currentWorkoutIndex={currentWorkoutIndex}
      onBeginWorkout={handleBeginWorkout}
      onSkipWorkout={handleSkipWorkout}
      onCreateWorkout={handleCreateWorkout}
      onDeleteWorkout={handleDeleteWorkout}
      loading={loading}
    />
  );
};

export default WorkoutApp;
