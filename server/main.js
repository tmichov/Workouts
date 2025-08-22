import { Meteor } from "meteor/meteor";
import { Accounts } from "meteor/accounts-base";

import "../imports/api/invitations";
import "../imports/api/sleep";
import "../imports/api/measurements";
import "../imports/api/workouts";
import "../imports/api/profile";
import { InvitationsCollection } from "../imports/api/invitations";

Meteor.startup(async () => {
  ServiceConfiguration.configurations.upsertAsync(
    { service: "google" },
    {
      $set: {
        clientId: Meteor.settings.google.clientId,
        secret: Meteor.settings.google.secret,
      },
    },
  );

  Accounts.onCreateUser(async (options, user) => {
    let email = user.services?.google?.email || user.emails?.[0]?.address;

    const invitation = await InvitationsCollection.findOneAsync({
      email,
    });

    if (!invitation) {
      throw new Meteor.Error(
        "invitation-not-found",
        "No invitation found for this email address.",
      );
    }

    user.invitationCode = invitation.code;

    user.profile = user.profile || {};
    user.profile.name = options.name;
    user.profile.token = invitation.api_token;
    user.profile.clientId = invitation.client_id;
    user.profile.companyId = invitation.company_id;

    await InvitationsCollection.removeAsync({ _id: invitation._id });

    return user;
  });
});
