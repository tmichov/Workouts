import { Meteor } from "meteor/meteor";
import { Mongo } from "meteor/mongo";
import { check } from "meteor/check";
import { endOfDay } from "date-fns";

const SleepCollection = new Mongo.Collection("sleep");
if (Meteor.isServer) {
  Meteor.methods({
    async "sleep.report"(from, to) {
      if (!this.userId) {
        throw new Meteor.Error(
          "not-authorized",
          "You must be logged in to access sleep data.",
        );
      }

      check(from, String);
      check(to, String);

      const fromDate = new Date(from);
      const toDate = endOfDay(new Date(to));

      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        throw new Meteor.Error("invalid-date", "Invalid date range provided.");
      }

      const sleepData = await SleepCollection.find({
        userId: this.userId,
        date: {
          $gte: fromDate,
          $lte: toDate,
        },
      }).fetchAsync();

      return sleepData;
    },
    async "sleep.get"(date) {
      if (!this.userId) {
        throw new Meteor.Error(
          "not-authorized",
          "You must be logged in to access sleep data.",
        );
      }

      if (!date) {
        throw new Meteor.Error("invalid-date", "Date is required.");
      }
      let param = "date";

      if (!(date instanceof Date)) {
        param = "day";
      }

      const sleepData = await SleepCollection.findOneAsync({
        userId: this.userId,
        [param]: date,
      });
      return sleepData || null;
    },

    async "sleep.insert"(data) {
      if (!this.userId) {
        throw new Meteor.Error(
          "not-authorized",
          "You must be logged in to insert sleep data.",
        );
      }
      check(data, {
        day: String,
        duration: Number,
        score: Number,
      });

      const existingSleep = await SleepCollection.findOneAsync({
        userId: this.userId,
        day: data.day,
      });

      if (existingSleep) {
        existingSleep.duration = data.duration;
        existingSleep.score = data.score || 0;
        existingSleep.date = new Date(data.day);
        existingSleep.day = data.day;
        await SleepCollection.updateAsync(existingSleep._id, {
          $set: existingSleep,
        });

        return existingSleep;
      }

      const newSleep = {
        userId: this.userId,
        date: new Date(data.day),
        day: data.day,
        duration: data.duration,
        score: data.score || 0,
      };

      const id = await SleepCollection.insertAsync(newSleep);

      return {
        _id: id,
        ...newSleep,
      };
    },
  });
}
