import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Users, FileText, Calendar, TrendingUp } from "lucide-react";
import api from "../services/api";
import type { DashboardStats } from "../types";
import { AdminLayout } from "../components/layout/AdminLayout";

export const Dashboard = () => {
  const navigate = useNavigate();

  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const response = await api.get<{
        success: boolean;
        data: DashboardStats;
      }>("/api/admin/stats");
      return response.data.data;
    },
  });

  const statCards = [
    {
      name: "Total Users",
      value: stats?.totalUsers || 0,
      icon: Users,
      color: "bg-blue-500",
      change: "+12%",
    },
    {
      name: "Templates",
      value: stats?.totalTemplates || 0,
      icon: FileText,
      color: "bg-green-500",
      change: "+8%",
    },
    {
      name: "Events",
      value: stats?.totalEvents || 0,
      icon: Calendar,
      color: "bg-purple-500",
      change: "+23%",
    },
    {
      name: "Premium Users",
      value: stats?.premiumUsers || 0,
      icon: TrendingUp,
      color: "bg-brand-orange",
      change: "+5%",
    },
  ];

  return (
    <AdminLayout title="Dashboard" subtitle="Welcome to your admin dashboard">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.name}
              className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-medium text-green-600">
                  {stat.change}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p
                  className="text-3xl font-bold mt-2"
                  style={{ color: "#16232A" }}
                >
                  {isLoading ? (
                    <span className="text-gray-300">--</span>
                  ) : (
                    stat.value.toLocaleString()
                  )}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold mb-4" style={{ color: "#16232A" }}>
            Quick Actions
          </h2>
          <div className="space-y-3">
            <button
              onClick={() => navigate("/templates/create")}
              className="w-full text-left px-4 py-3 text-white rounded-lg transition-all hover:opacity-90"
              style={{ backgroundColor: "#FF5B04" }}
            >
              + Create New Template
            </button>
            <button
              onClick={() => navigate("/categories")}
              className="w-full text-left px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
            >
              + Add New Category
            </button>
            <button
              onClick={() => navigate("/analytics")}
              className="w-full text-left px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all"
            >
              📊 View Analytics
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold mb-4" style={{ color: "#16232A" }}>
            Recent Activity
          </h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  New user registered
                </p>
                <p className="text-xs text-gray-500">2 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Template created
                </p>
                <p className="text-xs text-gray-500">15 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Event published
                </p>
                <p className="text-xs text-gray-500">1 hour ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold mb-4" style={{ color: "#16232A" }}>
          System Status
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <div>
              <p className="text-sm font-medium text-gray-900">Backend API</p>
              <p className="text-xs text-gray-500">Operational</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <div>
              <p className="text-sm font-medium text-gray-900">Database</p>
              <p className="text-xs text-gray-500">Connected</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <div>
              <p className="text-sm font-medium text-gray-900">Storage</p>
              <p className="text-xs text-gray-500">Available</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
