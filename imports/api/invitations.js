import { Meteor } from "meteor/meteor";
import { Mongo } from "meteor/mongo";

export const InvitationsCollection = new Mongo.Collection("invitations");

if (Meteor.isServer) {
  Meteor.methods({
    async "invitations.get"(token) {
      if (!token) {
        throw new Meteor.Error("invalid-token", "Token is required.");
      }

      const invitation = await InvitationsCollection.findOneAsync({ token });

      if (!invitation) {
        throw new Meteor.Error("invitation-not-found", "Invitation not found.");
      }

      return invitation;
    },
  });
}
