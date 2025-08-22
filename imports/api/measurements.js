import { Meteor } from "meteor/meteor";
import { Mongo } from "meteor/mongo";
import { check } from "meteor/check";
import { endOfDay } from "date-fns";

export const MeasurementsCollection = new Mongo.Collection("measurements");

if (Meteor.isServer) {
  Meteor.publish("measurements", function () {
    if (!this.userId) {
      return this.ready();
    }

    return MeasurementsCollection.find(
      { userId: this.userId },
      {
        sort: { date: -1 },
        limit: 5,
      },
    );
  });

  Meteor.methods({
    async "measurements.report"(dateFrom, dateTo) {
      if (!this.userId) {
        throw new Meteor.Error("not-authorized");
      }

      check(dateFrom, String);
      check(dateTo, String);

      const fromDate = new Date(dateFrom);
      const toDate = endOfDay(new Date(dateTo));

      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        throw new Meteor.Error("invalid-date", "Invalid date range provided.");
      }

      const measurements = await MeasurementsCollection.find({
        userId: this.userId,
        date: {
          $gte: fromDate,
          $lte: toDate,
        },
      }).fetchAsync();

      return measurements;
    },
    async "measurements.insert"(measurement) {
      if (!this.userId) {
        throw new Meteor.Error("not-authorized");
      }

      check(measurement, {
        weight: Number,
        bodyFat: Number,
        height: Number,
        day: String,
      });

      const { weight, bodyFat, height, day } = measurement;

      const existingMeasurement = await MeasurementsCollection.findOneAsync({
        day,
        userId: this.userId,
      });
      if (existingMeasurement) {
        existingMeasurement.weight = weight;
        existingMeasurement.bodyFat = bodyFat;
        existingMeasurement.height = height;
        existingMeasurement.day = day;
        existingMeasurement.date = new Date(day);

        await MeasurementsCollection.updateAsync(
          existingMeasurement._id,
          existingMeasurement,
        );
        return existingMeasurement._id;
      }

      const newMeasurement = {
        weight,
        bodyFat,
        height,
        day,
        date: new Date(day),
        userId: this.userId,
      };

      const measurementId =
        await MeasurementsCollection.insertAsync(newMeasurement);
      return measurementId;
    },

    async "measurements.remove"(measurementId) {
      if (!this.userId) {
        throw new Meteor.Error("not-authorized");
      }

      check(measurementId, String);

      const measurement = await MeasurementsCollection.findOneAsync({
        _id: measurementId,
        userId: this.userId,
      });

      if (!measurement) {
        throw new Meteor.Error("measurement-not-found");
      }

      await MeasurementsCollection.removeAsync(measurementId);
    },
  });
}
