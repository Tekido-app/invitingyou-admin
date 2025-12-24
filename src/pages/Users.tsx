import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "../components/layout/AdminLayout";
import { DataTable } from "../components/common/DataTable";
import {
  Search,
  Shield,
  ShieldOff,
  Trash2,
  Eye,
  Calendar,
  Mail,
} from "lucide-react";
import api from "../services/api";
import type { User } from "../types";

export const Users = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState<"all" | "admin" | "user">("all");
  const queryClient = useQueryClient();

  // Fetch users
  const { data: users, isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const response = await api.get<{ success: boolean; data: User[] }>(
        "/api/admin/users"
      );
      return response.data.data;
    },
  });

  // Toggle admin role mutation
  const toggleAdminMutation = useMutation({
    mutationFn: async ({ id, isAdmin }: { id: string; isAdmin: boolean }) => {
      await api.patch(`/api/admin/users/${id}/role`, { isAdmin });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/admin/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  // Filter users
  const filteredUsers = users?.filter((user) => {
    const matchesSearch =
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole =
      filterRole === "all" ||
      (filterRole === "admin" && user.isAdmin) ||
      (filterRole === "user" && !user.isAdmin);
    return matchesSearch && matchesRole;
  });

  const handleToggleAdmin = (
    id: string,
    currentStatus: boolean,
    name: string
  ) => {
    const action = currentStatus
      ? "remove admin access from"
      : "grant admin access to";
    if (window.confirm(`Are you sure you want to ${action} "${name}"?`)) {
      toggleAdminMutation.mutate({ id, isAdmin: !currentStatus });
    }
  };

  const handleDeleteUser = (id: string, name: string) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${name}"? This action cannot be undone.`
      )
    ) {
      deleteUserMutation.mutate(id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const columns = [
    {
      key: "name",
      header: "User",
      render: (user: User) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-gray-900">{user.name}</p>
            <p className="text-sm text-gray-500 flex items-center gap-1">
              <Mail className="w-3 h-3" />
              {user.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (user: User) => (
        <span
          className={`px-3 py-1 text-xs font-medium rounded-full ${
            user.isAdmin
              ? "bg-purple-100 text-purple-800"
              : "bg-gray-100 text-gray-800"
          }`}
        >
          {user.isAdmin ? "Admin" : "User"}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Joined",
      render: (user: User) => (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4" />
          {formatDate(user.createdAt)}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (user: User) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleToggleAdmin(user._id, user.isAdmin, user.name)}
            className={`p-2 rounded transition-colors ${
              user.isAdmin
                ? "text-orange-600 hover:bg-orange-50"
                : "text-green-600 hover:bg-green-50"
            }`}
            title={user.isAdmin ? "Remove Admin" : "Make Admin"}
          >
            {user.isAdmin ? (
              <ShieldOff className="w-4 h-4" />
            ) : (
              <Shield className="w-4 h-4" />
            )}
          </button>
          <button
            className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteUser(user._id, user.name)}
            className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Delete User"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="User Management"
      subtitle={`Manage ${users?.length || 0} platform users`}
    >
      {/* Toolbar */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Filter */}
        <div className="flex gap-3">
          <select
            value={filterRole}
            onChange={(e) =>
              setFilterRole(e.target.value as "all" | "admin" | "user")
            }
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Users</option>
            <option value="admin">Admins Only</option>
            <option value="user">Users Only</option>
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-gray-100">
          <p className="text-sm text-gray-600">Total Users</p>
          <p className="text-2xl font-bold" style={{ color: "#16232A" }}>
            {users?.length || 0}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-100">
          <p className="text-sm text-gray-600">Administrators</p>
          <p className="text-2xl font-bold text-purple-600">
            {users?.filter((u) => u.isAdmin).length || 0}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-100">
          <p className="text-sm text-gray-600">Regular Users</p>
          <p className="text-2xl font-bold text-blue-600">
            {users?.filter((u) => !u.isAdmin).length || 0}
          </p>
        </div>
      </div>

      {/* Table */}
      <DataTable
        data={filteredUsers || []}
        columns={columns}
        isLoading={isLoading}
        emptyMessage="No users found."
      />
    </AdminLayout>
  );
};
