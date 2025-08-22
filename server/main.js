import { Meteor } from "meteor/meteor";
import "../imports/api/workouts";
import "../imports/api/measurements";
import "../imports/api/profile";

Meteor.startup(async () => {
  Accounts.onCreateUser(async (options, user) => {
    user.profile = user.profile || {};
    user.profile.name = options.name;
    return user;
  });
});
