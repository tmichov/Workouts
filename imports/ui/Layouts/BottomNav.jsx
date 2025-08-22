import React from "react";
import { BarChart3, Dumbbell, User } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

function FloatingBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    {
      id: "reports",
      icon: BarChart3,
      path: "/reports",
      label: "Reports",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      id: "workouts",
      icon: Dumbbell,
      path: "/",
      label: "Workouts",
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      id: "profile",
      icon: User,
      path: "/profile",
      label: "Profile",
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-49">
      <div className="bg-transparent backdrop-blur-xs rounded-full shadow-2xl border border-gray-200 px-3 py-3">
        <div className="flex items-center space-x-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path)}
                className={`
                  flex items-center justify-center rounded-full transition-all duration-300 transform
                  ${
                    isActive
                      ? `${item.bgColor} ${item.color} px-4 py-3 shadow-lg scale-105`
                      : "text-gray-400 hover:text-gray-600 hover:bg-gray-50 p-3"
                  }
                `}
              >
                <Icon className="h-5 w-5" />
                {isActive && (
                  <span className="ml-2 text-sm font-medium whitespace-nowrap">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default FloatingBottomNav;
