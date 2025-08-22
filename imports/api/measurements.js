import { Meteor } from "meteor/meteor";
import { Mongo } from "meteor/mongo";
import { check, Match } from "meteor/check";

export const Measurements = new Mongo.Collection("measurements");

if (Meteor.isServer) {
  Meteor.publish("measurements", function () {
    if (!this.userId) return this.ready();
    return Measurements.find({ userId: this.userId }, { sort: { date: -1 } });
  });

  Meteor.methods({
    async "measurements.add"(data) {
      check(data, {
        day: Match.Maybe(String),
        weight: Number,
        height: Number,
        bodyFat: Match.Maybe(Number),
      });
      if (!this.userId) throw new Meteor.Error("Not authorized");

      return Measurements.insertAsync({
        ...data,
        userId: this.userId,
        date: new Date(),
      });
    },

    async "measurements.delete"(measurementId) {
      check(measurementId, String);
      if (!this.userId) throw new Meteor.Error("Not authorized");

      const m = await Measurements.findOneAsync({
        _id: measurementId,
        userId: this.userId,
      });
      if (!m) throw new Meteor.Error("Not found");

      return Measurements.removeAsync(measurementId);
    },
  });
}
