import { Meteor } from "meteor/meteor";
import { check } from "meteor/check";
import { Match } from "meteor/check";

if (Meteor.isServer) {
  Meteor.methods({
    async "profile.update"(field, value) {
      check(field, String);
      check(value, Match.OneOf(String, Number, null));

      if (!this.userId) throw new Meteor.Error("Not authorized");

      const allowedFields = ["name", "birthday", "gender"];
      if (!allowedFields.includes(field)) {
        throw new Meteor.Error("Invalid field");
      }

      await Meteor.users.updateAsync(this.userId, {
        $set: {
          [`profile.${field}`]: value,
        },
      });
    },

    async "profile.deleteAccount"() {
      if (!this.userId) throw new Meteor.Error("Not authorized");
      // Clean up user data if needed
      Meteor.users.removeAsync(this.userId);
    },
  });
}
