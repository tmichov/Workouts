import React, { useState } from "react";
import {
  User,
  Mail,
  Calendar,
  Hash,
  Scale,
  Edit3,
  LogOut,
  Trash2,
  Camera,
  Users,
} from "lucide-react";
import AddMeasurementModal from "./AddMeasurementModal";
import { useTracker } from "meteor/react-meteor-data";
import { Meteor } from "meteor/meteor";
import { differenceInYears, format } from "date-fns";
import DatePicker from "react-datepicker";

import "react-datepicker/dist/react-datepicker.css";
import { Measurements } from "../../api/measurements";

const ProfilePage = () => {
  const { user, measurements } = useTracker(() => {
    Meteor.subscribe("measurements");

    return {
      user: Meteor.user(),
      measurements: Measurements.find({}, { sort: { date: -1 } }).fetch(),
    };
  }, []);

  const [editingField, setEditingField] = useState(null);
  const [showMeasurementModal, setShowMeasurementModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSaveField = (field, value) => {
    Meteor.call("profile.update", field, value, (error) => {
      if (error) {
        console.error("Error updating profile:", error);
      }
    });
    setEditingField(null);
  };

  const addMeasurement = (data) => {
    Meteor.call("measurements.add", data, (err) => {
      if (err) console.error("Error adding measurement", err);
    });
  };

  const handleDeleteMeasurement = (id) => {
    Meteor.call("measurements.delete", id, (err) => {
      if (err) console.error("Error deleting measurement", err);
    });
  };

  const latestMeasurement = measurements[0] || null;

  return (
    <div className="min-h-screen bg-purple-50">
      {/* Header - following exact same structure as workouts */}
      <div className="bg-purple-100 px-4 py-6">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="relative">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-purple-600" />
              </div>
              <button className="absolute -bottom-1 -right-1 bg-purple-600 text-white rounded-full p-1 shadow-sm">
                <Camera className="w-3 h-3" />
              </button>
            </div>
            <div className="flex items-center space-x-2">
              <User className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-purple-700 font-medium">
                Profile
              </span>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-800 text-center mb-2">
            {user?.profile?.name}
          </h1>

          {/* Stats - following same pattern */}
          <div className="flex items-center justify-between text-sm">
            <div className="text-purple-700">
              {measurements.length} measurement
              {measurements.length !== 1 ? "s" : ""} recorded
            </div>
            {latestMeasurement && (
              <div className="flex items-center space-x-1">
                <Scale className="w-4 h-4 text-blue-600" />
                <span className="text-blue-700 font-medium">
                  Latest: {latestMeasurement.weight}kg
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content - following same structure */}
      <div className="px-4 py-6">
        <div className="max-w-md mx-auto">
          {/* Personal Information Section */}
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Personal Information
          </h2>

          <div className="bg-white rounded-xl shadow-sm border border-purple-100 p-6 mb-4 transition-all hover:shadow-md hover:border-purple-200">
            <div className="space-y-4">
              {/* Name */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1">
                  <div className="p-2 rounded-lg bg-purple-100">
                    <User className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <label className="text-sm text-gray-500">Full Name</label>
                    {editingField === "name" ? (
                      <input
                        type="text"
                        defaultValue={user.profile.name}
                        onBlur={(e) => handleSaveField("name", e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter")
                            handleSaveField("name", e.target.value);
                          if (e.key === "Escape") setEditingField(null);
                        }}
                        autoFocus
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    ) : (
                      <p className="text-gray-800 font-medium">
                        {user.profile.name}
                      </p>
                    )}
                  </div>
                </div>
                {editingField !== "name" && (
                  <button
                    onClick={() =>
                      setEditingField(editingField === "name" ? null : "name")
                    }
                    className="text-purple-600 bg-purple-100 hover:bg-purple-200 p-2 rounded-lg transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Email */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1">
                  <div className="p-2 rounded-lg bg-purple-100">
                    <Mail className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <label className="text-sm text-gray-500">Email</label>
                    <p className="text-gray-800 font-medium">
                      {user.services?.google?.email ||
                        user.emails?.[0]?.address}
                    </p>
                  </div>
                </div>
              </div>

              {/* Birthday */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1">
                  <div className="p-2 rounded-lg bg-purple-100">
                    <Calendar className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <label className="text-sm text-gray-500">Birthday</label>
                    {editingField === "birthday" ? (
                      <>
                        <DatePicker
                          selected={
                            user.profile.birthday
                              ? new Date(user.profile.birthday)
                              : null
                          }
                          onChange={(date) =>
                            handleSaveField(
                              "birthday",
                              date ? date.toISOString().split("T")[0] : null,
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Escape") setEditingField(null);
                          }}
                          showYearDropdown
                          showMonthDropdown
                          onBlur={() => setEditingField(null)}
                          dateFormat="dd-MM-yyyy"
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          autoFocus
                          placeholderText="Select a date"
                        />
                      </>
                    ) : (
                      <p className="text-gray-800 font-medium">
                        {user.profile.birthday
                          ? format(user.profile.birthday, "dd-MM-yyyy")
                          : "Not set"}
                      </p>
                    )}
                  </div>
                </div>
                {editingField !== "birthday" && (
                  <button
                    onClick={() =>
                      setEditingField(
                        editingField === "birthday" ? null : "birthday",
                      )
                    }
                    className="text-purple-600 bg-purple-100 hover:bg-purple-200 p-2 rounded-lg transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Gender */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1">
                  <div className="p-2 rounded-lg bg-purple-100">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                  <div className="flex-1">
                    <label className="text-sm text-gray-500">Gender</label>
                    {editingField === "gender" ? (
                      <select
                        defaultValue={user.profile.gender}
                        onBlur={(e) =>
                          handleSaveField("gender", e.target.value)
                        }
                        onChange={(e) =>
                          handleSaveField("gender", e.target.value)
                        }
                        autoFocus
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="">Prefer not to say</option>
                      </select>
                    ) : (
                      <p className="text-gray-800 font-medium">
                        {user.profile.gender || "Not specified"}
                      </p>
                    )}
                  </div>
                </div>
                {editingField !== "gender" && (
                  <button
                    onClick={() =>
                      setEditingField(
                        editingField === "gender" ? null : "gender",
                      )
                    }
                    className="text-purple-600 bg-purple-100 hover:bg-purple-200 p-2 rounded-lg transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Age */}
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-purple-100">
                  <Hash className="w-6 h-6 text-purple-600" />
                </div>
                <div className="flex-1">
                  <label className="text-sm text-gray-500">Age</label>
                  <p className="text-gray-800 font-medium">
                    {user.profile.birthday
                      ? Math.abs(
                          differenceInYears(user.profile.birthday, new Date()),
                        )
                      : "Unknown"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Measurements Section */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Measurements
            </h2>
            <button
              onClick={() => setShowMeasurementModal(true)}
              className="text-sm text-purple-600 bg-purple-100 hover:bg-purple-200 px-3 py-1 rounded-lg font-medium transition-colors"
            >
              Add New
            </button>
          </div>

          {measurements.length > 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-purple-100 mb-4 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-purple-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-purple-700 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-purple-700 uppercase tracking-wider">
                        Weight
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-purple-700 uppercase tracking-wider">
                        Height
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-purple-700 uppercase tracking-wider">
                        Body Fat
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-purple-700 uppercase tracking-wider"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {measurements.map((measurement, index) => (
                      <tr
                        key={measurement._id}
                        className={
                          index === 0 ? "bg-purple-25" : "hover:bg-gray-50"
                        }
                      >
                        <td className="px-4 py-3 text-sm text-gray-800 font-medium">
                          {new Date(measurement.date).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric" },
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {measurement.weight} kg
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {measurement.height} cm
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {measurement.bodyFat
                            ? `${measurement.bodyFat}%`
                            : "-"}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <button
                            onClick={() =>
                              handleDeleteMeasurement(measurement._id)
                            }
                            className="text-red-600 hover:text-red-800 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Scale className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">
                No measurements recorded yet
              </h3>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-8 space-y-3 mb-8">
            <button
              onClick={() => Meteor.logout()}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Add Measurement Modal */}
      <AddMeasurementModal
        isOpen={showMeasurementModal}
        onClose={() => setShowMeasurementModal(false)}
        addMeasurement={addMeasurement}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-auto">
            <div className="text-center">
              <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-700 mb-2">
                Delete Account
              </h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete your account? This action cannot
                be undone.
              </p>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-lg font-medium transition-colors">
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
