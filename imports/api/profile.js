import { Meteor } from "meteor/meteor";

if (Meteor.isServer) {
  Meteor.methods({
    async "profile.update"(field, value) {
      if (!this.userId) {
        throw new Meteor.Error(
          "not-authorized",
          "You must be logged in to update your profile.",
        );
      }

      if (!field) {
        throw new Meteor.Error("invalid-arguments", "Field must be provided.");
      }

      const update = {};

      update[`profile.${field}`] = value;

      const result = await Meteor.users.updateAsync(
        { _id: this.userId },
        { $set: update },
      );

      return result;
    },
  });
}
