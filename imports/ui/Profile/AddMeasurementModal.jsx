import React, { useState } from "react";
import { Scale } from "lucide-react";
import { format } from "date-fns";

const AddMeasurementModal = ({ isOpen, onClose, addMeasurement }) => {
  const [newMeasurement, setNewMeasurement] = useState({
    weight: "",
    height: "",
    bodyFat: "",
  });

  const handleAddMeasurement = async () => {
    try {
      await addMeasurement({
        weight: parseFloat(newMeasurement.weight),
        height: parseFloat(newMeasurement.height),
        bodyFat: parseFloat(newMeasurement.bodyFat),
        day: format(new Date(), "yyyy-MM-dd"),
      });

      onClose();
    } catch (error) {
      console.error("Error adding measurement:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-auto">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-purple-100 p-2 rounded-lg">
            <Scale className="w-6 h-6 text-purple-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-800">
            Add Measurement
          </h2>
        </div>

        <div className="space-y-4 mb-6">
          <div>
            <p className="text-gray-600 mb-3">
              Record your current measurements:
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={newMeasurement.weight}
                  onChange={(e) =>
                    setNewMeasurement({
                      ...newMeasurement,
                      weight: e.target.value,
                    })
                  }
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                  placeholder="75.5"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  value={newMeasurement.height}
                  onChange={(e) =>
                    setNewMeasurement({
                      ...newMeasurement,
                      height: e.target.value,
                    })
                  }
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                  placeholder="175"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Body Fat (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={newMeasurement.bodyFat}
                  onChange={(e) =>
                    setNewMeasurement({
                      ...newMeasurement,
                      bodyFat: e.target.value,
                    })
                  }
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                  placeholder="12.5"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium transition-colors"
          >
            Skip
          </button>
          <button
            onClick={handleAddMeasurement}
            disabled={
              !newMeasurement.weight ||
              !newMeasurement.height ||
              !newMeasurement.bodyFat
            }
            className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-3 px-4 rounded-lg font-medium transition-colors"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddMeasurementModal;
