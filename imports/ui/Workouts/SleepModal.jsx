import React, { useState, useEffect } from "react";
import { Moon, Clock, Pencil } from "lucide-react";
import sleepMethods from "../helpers/useSleep";
import { isAfter, isToday } from "date-fns";

const SleepModal = ({ date }) => {
  const { loading, getSleepData, insertSleepData } = sleepMethods();
  const [showSleepModal, setShowSleepModal] = useState(false);
  const [sleepRating, setSleepRating] = useState(0);
  const [sleepHours, setSleepHours] = useState(8);
  const [sleepMinutes, setSleepMinutes] = useState(0);

  const [currentSleepScore, setCurrentSleepScore] = useState(null);

  const resetSleepData = () => {
    setCurrentSleepScore(null);
    setSleepRating(0);
    setSleepHours(8);
    setSleepMinutes(0);
  };

  const fetchSleepData = async () => {
    try {
      const res = await getSleepData(date);

      setCurrentSleepScore(res ? res : null);
      setSleepRating(res?.score || 0);
      setSleepHours(Math.floor(res?.duration / 60) || 8);
      setSleepMinutes(res?.duration % 60 || 0);

      if (!res && isToday(date)) {
        setShowSleepModal(true);
      }
    } catch (error) {
      resetSleepData();
    }
  };

  useEffect(() => {
    fetchSleepData();
  }, [date]);

  const getSleepDuration = () => {
    const totalMinutes = sleepHours * 60 + sleepMinutes;
    return totalMinutes > 0 ? totalMinutes : 480;
  };

  const handleSubmit = async () => {
    await insertSleepData({
      day: date,
      duration: getSleepDuration(),
      score: sleepRating,
    });
    await fetchSleepData();
    setShowSleepModal(false);
  };

  if (isAfter(date, new Date())) {
    return null;
  }

  return (
    <>
      <div
        className="flex items-center space-x-1 cursor-pointer"
        onClick={() => setShowSleepModal(true)}
      >
        <Moon className="w-4 h-4 text-blue-600" />
        {loading ? (
          <div className="w-20 h-4 bg-gray-200 rounded animate-pulse" />
        ) : (
          <span className="text-blue-700 font-medium">
            Sleep:{" "}
            {currentSleepScore ? `${currentSleepScore.score}/10` : "Not rated"}
          </span>
        )}
        {currentSleepScore && !loading && (
          <Pencil className="w-3 h-3 text-blue-600" />
        )}
      </div>

      {showSleepModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-auto">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Moon className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-800">
                Daily Check-in
              </h2>
            </div>

            {/* Sleep Duration Section */}
            <div className="mb-6">
              <div className="flex items-center space-x-2 mb-3">
                <Clock className="w-4 h-4 text-gray-600" />
                <label className="text-sm font-medium text-gray-700">
                  How long did you sleep?
                </label>
              </div>

              <div className="flex items-center space-x-3 mb-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="0"
                    max="24"
                    value={sleepHours}
                    onChange={(e) =>
                      setSleepHours(
                        Math.max(
                          0,
                          Math.min(24, parseInt(e.target.value) || 0),
                        ),
                      )
                    }
                    className="w-16 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <span className="text-sm text-gray-600">hours</span>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="0"
                    max="59"
                    step="15"
                    value={sleepMinutes}
                    onChange={(e) =>
                      setSleepMinutes(
                        Math.max(
                          0,
                          Math.min(59, parseInt(e.target.value) || 0),
                        ),
                      )
                    }
                    className="w-16 px-2 py-1 text-center border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <span className="text-sm text-gray-600">minutes</span>
                </div>
              </div>
            </div>

            {/* Sleep Quality Section */}
            <div className="mb-6">
              <p className="text-gray-600 mb-3">
                How was your sleep quality last night?
              </p>

              <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                <span>Poor</span>
                <span>Excellent</span>
              </div>
              <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setSleepRating(rating)}
                    className={`w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                      rating <= sleepRating
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {rating}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex space-x-3">
              {isToday(date) && !currentSleepScore ? null : (
                <button
                  onClick={() => setShowSleepModal(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Skip
                </button>
              )}
              <button
                onClick={handleSubmit}
                disabled={sleepRating === 0}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-2 px-4 rounded-lg font-medium transition-colors"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SleepModal;
