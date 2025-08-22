import { Meteor } from "meteor/meteor";
import { Mongo } from "meteor/mongo";
import { check } from "meteor/check";
import { endOfDay, format } from "date-fns";

export const WorkoutsCollection = new Mongo.Collection("workouts");

if (Meteor.isServer) {
  Meteor.methods({
    async "workouts.get"(date, shouldFetch = true) {
      if (!this.userId) {
        throw new Meteor.Error(
          "not-authorized",
          "You must be logged in to access workouts.",
        );
      }

      check(date, String);
      const user = await Meteor.userAsync();

      try {
        if (shouldFetch) {
          const res = await fetch(
            Meteor.settings.internal.terminUrl +
              "/api/fitness/workouts?date=" +
              date,
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${user.profile.token}`,
              },
            },
          );

          if (!res.ok) {
            throw new Meteor.Error(
              "fetch-error",
              `Failed to fetch workouts: ${res.statusText}`,
            );
          }

          const data = await res.json();

          const workouts = [];

          data.events.forEach((event) => {
            const timestamp = new Date(event.start).getTime();
            const workout = {
              _id: `${timestamp}-${event.ID}-${event.type}-${user.profile.clientId}`,
              userId: this.userId,
              title: event.title || "Workout",
              time: new Date(event.start),
              duration: event.duration / 1000 / 60,
              description: event.description || "",
              date: format(new Date(event.start), "yyyy-MM-dd"),
              type: event.type,
            };

            workouts.push(workout);
          });

          for (const workout of workouts) {
            await WorkoutsCollection.upsertAsync(
              {
                _id: workout._id,
                userId: this.userId,
              },
              {
                $set: {
                  time: workout.time,
                  duration: workout.duration,
                  title: workout.title,
                  date: workout.date,
                  type: workout.type,
                  description: workout.description,
                },
              },
            );
          }
        }

        const workouts = await WorkoutsCollection.find({
          userId: this.userId,
          date: date,
        }).fetchAsync();

        return workouts;
      } catch (error) {
        console.log(error);
        throw new Meteor.Error(
          "fetch-error",
          `Failed to fetch workouts: ${error.message}`,
        );
      }
    },

    async "workouts.evaluate"(workoutId, rating) {
      if (!this.userId) {
        throw new Meteor.Error(
          "not-authorized",
          "You must be logged in to evaluate workouts.",
        );
      }

      check(workoutId, String);
      check(rating, Number);

      const updatedWorkout = await WorkoutsCollection.updateAsync(
        { _id: workoutId, userId: this.userId },
        {
          $set: {
            evaluated: true,
            difficultyRating: rating,
          },
        },
      );

      return updatedWorkout;
    },

    async "workouts.reports"(from, to) {
      if (!this.userId) {
        throw new Meteor.Error(
          "not-authorized",
          "You must be logged in to access workout reports.",
        );
      }

      check(from, String);
      check(to, String);
      const fromDate = new Date(from);
      const toDate = endOfDay(new Date(to));

      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        throw new Meteor.Error("invalid-date", "Invalid date range provided.");
      }

      const workouts = await WorkoutsCollection.find({
        userId: this.userId,
        time: {
          $gte: fromDate,
          $lte: toDate,
        },
      }).fetchAsync();

      if (!workouts || workouts.length === 0) {
        throw new Meteor.Error(
          "no-workouts",
          "No workouts found in this range.",
        );
      }

      return workouts;
    },
  });
}
