import React from "react";
import { createRoot } from "react-dom/client";
import { Meteor } from "meteor/meteor";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import routes from "/imports/ui/Routes/AppRoutes";

const router = createBrowserRouter(routes);

Meteor.startup(async () => {
  try {
    // await navigator.serviceWorker.register("/sw.js");
  } catch (error) {
    console.error("Service Worker registration failed:", error);
  }
});

Meteor.startup(() => {
  const container = document.getElementById("react-target");
  const root = createRoot(container);
  root.render(<RouterProvider router={router} />);
});
