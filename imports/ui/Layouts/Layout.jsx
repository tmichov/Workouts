import React from "react";
import { Outlet } from "react-router-dom";
import { ToastContainer } from "react-toastify";

const Layout = () => {
  return (
    <>
      <div className="flex flex-col min-h-screen bg-white text-gray-800">
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
        <main className="flex-1 overflow-auto bg-gray-100 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
          <Outlet />
        </main>
        <footer className="h-12 text-center text-sm text-gray-500 p-4">
          © {new Date().getFullYear()} Dalgora Fitness. All rights reserved.
        </footer>
      </div>
    </>
  );
};

export default Layout;
