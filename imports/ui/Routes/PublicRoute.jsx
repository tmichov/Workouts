import React from "react";

import { useTracker } from "meteor/react-meteor-data";
import { Meteor } from "meteor/meteor";

import { Navigate, Outlet, useSearchParams } from "react-router-dom";

const PublicRoute = () => {
  const { user, isLoading } = useTracker(() => {
    return {
      user: Meteor.user(),
      isLoading: Meteor.loggingIn(),
    };
  });

  const searchParams = useSearchParams();
  const redirectUrl = searchParams[0].get("target_url") || "/";

  let navigateTo = "/" + redirectUrl;
  navigateTo = navigateTo.replace("//", "/");

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return user ? <Navigate to={navigateTo} /> : <Outlet />;
};

export default PublicRoute;
