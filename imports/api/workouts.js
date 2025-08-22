import { Meteor } from "meteor/meteor";
import { Mongo } from "meteor/mongo";
import { check } from "meteor/check";

export const Workouts = new Mongo.Collection("workouts");
export const WorkoutHistory = new Mongo.Collection("workoutHistory");
export const UserProfiles = new Mongo.Collection("userProfiles");

if (Meteor.isServer) {
  Meteor.publish("userWorkouts", function () {
    if (!this.userId) return this.ready();
    return Workouts.find({ userId: this.userId });
  });

  Meteor.publish("userProfile", function () {
    if (!this.userId) return this.ready();
    return UserProfiles.find({ userId: this.userId });
  });

  Meteor.publish("workoutHistory", function () {
    if (!this.userId) return this.ready();
    return WorkoutHistory.find(
      { userId: this.userId },
      { limit: 50, sort: { date: -1 } },
    );
  });

  Meteor.methods({
    async "workouts.create"(newWorkout) {
      check(newWorkout, {
        name: String,
        exercises: Array,
      });
      if (!this.userId) throw new Meteor.Error("Not authorized");

      return await Workouts.insertAsync({
        ...newWorkout,
        userId: this.userId,
        createdAt: new Date(),
      });
    },

    async "workouts.delete"(workoutId) {
      check(workoutId, String);
      if (!this.userId) throw new Meteor.Error("Not authorized");

      const workout = Workouts.findOne({ _id: workoutId, userId: this.userId });
      if (!workout) throw new Meteor.Error("Not found");

      return Workouts.removeAsync(workoutId);
    },

    async "workouts.skipWorkout"() {
      if (!this.userId) throw new Meteor.Error("Not authorized");

      const profile = await UserProfiles.findOneAsync({ userId: this.userId });
      const totalWorkouts = await Workouts.find({
        userId: this.userId,
      }).countAsync();

      if (!profile) {
        await UserProfiles.insertAsync({
          userId: this.userId,
          currentWorkoutIndex: totalWorkouts > 0 ? 1 : 0,
        });
      } else {
        await UserProfiles.updateAsync(profile._id, {
          $inc: { currentWorkoutIndex: 1 },
        });
      }
    },

    async "workouts.recordSet"(setData) {
      check(setData, {
        workoutName: String,
        exerciseName: String,
        setNumber: Number,
        weight: Number,
        reps: Number,
        timestamp: Date,
      });
      if (!this.userId) throw new Meteor.Error("Not authorized");

      await WorkoutHistory.insertAsync({
        userId: this.userId,
        ...setData,
        date: new Date(),
      });
    },

    async "workouts.complete"({ workoutId, completedAt, sessionData }) {
      check(workoutId, String);
      check(completedAt, Date);
      check(sessionData, Object);
      if (!this.userId) throw new Meteor.Error("Not authorized");

      await WorkoutHistory.insertAsync({
        userId: this.userId,
        workoutId,
        completedAt,
        sessionData,
        type: "workoutComplete",
      });

      // Advance to next workout
      const profile = await UserProfiles.findOneAsync({ userId: this.userId });
      if (!profile) {
        await UserProfiles.insertAsync({
          userId: this.userId,
          currentWorkoutIndex: 1,
        });
      } else {
        await UserProfiles.updateAsync(profile._id, {
          $inc: { currentWorkoutIndex: 1 },
        });
      }
    },
  });
}
