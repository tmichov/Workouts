import React, { useState } from "react";
import { Clock, Dumbbell, Check, Pencil, Hourglass, X } from "lucide-react";
import { format } from "date-fns";

const WorkoutCard = ({ workout, onEvaluate, onMarkMissed }) => {
  const [isEvaluated, setIsEvaluated] = useState(workout?.evaluated || false);
  const [isMissed, setIsMissed] = useState(workout.missed || false);
  const [currentRating, setCurrentRating] = useState(
    workout.difficultyRating || 0,
  );

  const handleRatingSubmit = () => {
    if (currentRating > 0) {
      onEvaluate(workout._id, currentRating);
      setIsEvaluated(true);
    }
  };

  const handleMarkMissed = () => {
    onMarkMissed?.(workout.id);
    setIsMissed(true);
  };

  const handleUnmarkMissed = () => {
    setIsMissed(false);
  };

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border p-6 mb-4 transition-all hover:shadow-md ${
        isMissed
          ? "border-red-100 hover:border-red-200 opacity-75"
          : "border-green-100 hover:border-green-200"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div
            className={`p-2 rounded-lg ${
              isMissed
                ? "bg-red-500"
                : isEvaluated
                  ? "bg-green-600"
                  : "bg-green-100"
            }`}
          >
            {isMissed ? (
              <X className="w-6 h-6 text-white" />
            ) : isEvaluated ? (
              <Check className="w-6 h-6 text-white" />
            ) : (
              <Dumbbell className="w-6 h-6 text-green-600" />
            )}
          </div>
          <div>
            <h3
              className={`text-lg font-semibold ${
                isMissed ? "text-gray-500 line-through" : "text-gray-800"
              }`}
            >
              {workout.title}
            </h3>
            <p
              className={`text-sm ${
                isMissed ? "text-gray-400" : "text-gray-500"
              }`}
            >
              {workout.type}
            </p>
          </div>
        </div>
        {isEvaluated && !isMissed && (
          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
            Completed
          </span>
        )}
        {isMissed && (
          <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">
            Missed
          </span>
        )}
      </div>

      {/* Time + Duration */}
      <div className="flex items-center space-x-6 mb-4 text-sm text-gray-600">
        {workout.time && (
          <div className="flex items-center space-x-1">
            <Clock className="w-4 h-4" />
            <span>{format(workout.time, "HH:mm")}</span>
          </div>
        )}
        {workout.duration && (
          <div className="flex items-center space-x-1">
            <Hourglass className="w-4 h-4" />
            <span>{workout.duration}</span>
          </div>
        )}
      </div>

      {/* Description (if exists) */}
      {workout.description && (
        <div className="mb-4">
          <p
            className={`text-sm ${
              isMissed ? "text-gray-400" : "text-gray-600"
            }`}
          >
            {workout.description}
          </p>
        </div>
      )}

      {/* Rating Section or Missed Section */}
      {isMissed ? (
        <div className="border-t border-gray-100 pt-4 text-center">
          <div className="flex items-center justify-center space-x-2 text-red-600 mb-2">
            <X className="w-5 h-5" />
            <button
              className="font-medium cursor-pointer hover:text-red-700"
              onClick={handleUnmarkMissed}
            >
              Workout missed <Pencil className="w-4 h-4 inline" />
            </button>
          </div>
          <p className="text-xs text-gray-500">Click to unmark as missed</p>
        </div>
      ) : !isEvaluated ? (
        <div className="border-t border-gray-100 pt-4">
          <p className="text-sm font-medium text-gray-700 mb-3">
            Rate workout difficulty (1-10):
          </p>
          <div className="flex items-center space-x-1 mb-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
              <button
                key={rating}
                onClick={() => setCurrentRating(rating)}
                className={`w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                  rating <= currentRating
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {rating}
              </button>
            ))}
          </div>
          <div className="flex space-x-3">
            <button
              onClick={handleMarkMissed}
              className="bg-red-500 hover:bg-red-600 text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors"
            >
              <X className="w-5 h-5" />
              <span>Missed</span>
            </button>
            <button
              onClick={handleRatingSubmit}
              disabled={currentRating === 0}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors"
            >
              <Check className="w-5 h-5" />
              <span>Submit</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="border-t border-gray-100 pt-4 text-center">
          <div className="flex items-center justify-center space-x-2 text-green-600 mb-2">
            <Check className="w-5 h-5" />
            <button
              className="font-medium cursor-pointer"
              onClick={() => setIsEvaluated(false)}
            >
              Workout evaluated: {currentRating}/10{" "}
              <Pencil className="w-4 h-4 inline" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkoutCard;
