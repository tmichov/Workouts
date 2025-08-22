import React from "react";
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";
import Layout from "../Layouts/Layout";
import Login from "../Auth/Login";
import Register from "../Auth/Register";
import FitnessWorkoutList from "../Workouts/Workouts";
import FloatingBottomNav from "../Layouts/BottomNav";
import ProfilePage from "../Profile/Profile";
import StatisticsPage from "../Reports/Reports";
import PageTransition from "../Layouts/PageTransition";

export default [
  {
    element: <Layout />,
    children: [
      {
        path: "/",
        element: (
          <>
            <ProtectedRoute />
            <FloatingBottomNav />
          </>
        ),
        children: [
          {
            path: "/",
            element: (
              <PageTransition>
                <FitnessWorkoutList />
              </PageTransition>
            ),
          },
          {
            path: "/reports",
            element: (
              <PageTransition>
                <StatisticsPage />
              </PageTransition>
            ),
          },
          {
            path: "/profile",
            element: (
              <PageTransition>
                <ProfilePage />
              </PageTransition>
            ),
          },
        ],
      },
      {
        element: <PublicRoute />,
        children: [
          { path: "/login", element: <Login /> },
          { path: "/register/:uuid?", element: <Register /> },
        ],
      },
    ],
  },
];
