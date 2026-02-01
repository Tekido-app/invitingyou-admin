import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "../components/layout/AdminLayout";
import { DataTable } from "../components/common/DataTable";
import {
  Search,
  Plus,
  Eye,
  Trash2,
  Edit,
  CheckCircle,
  XCircle,
  X,
} from "lucide-react";
import api from "../services/api";
import type { Template } from "../types";

export const Templates = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const queryClient = useQueryClient();

  // Fetch templates
  const { data: templates, isLoading } = useQuery({
    queryKey: ["admin-templates"],
    queryFn: async () => {
      const response = await api.get<{ success: boolean; data: Template[] }>(
        "/api/admin/templates"
      );
      return response.data.data;
    },
  });

  // Delete template mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/admin/templates/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-templates"] });
    },
  });

  // Toggle publish mutation
  const togglePublishMutation = useMutation({
    mutationFn: async ({
      id,
      isPublished,
    }: {
      id: string;
      isPublished: boolean;
    }) => {
      await api.patch(`/api/admin/templates/${id}/publish`, { isPublished });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-templates"] });
    },
  });

  // Filter templates
  const filteredTemplates = templates?.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      filterCategory === "all" || template.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Get unique categories
  const categories = Array.from(
    new Set(templates?.map((t) => t.category) || [])
  );

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  const handleTogglePublish = (id: string, currentStatus: boolean) => {
    togglePublishMutation.mutate({ id, isPublished: !currentStatus });
  };

  const columns = [
    {
      key: "thumbnail",
      header: "Preview",
      render: (template: Template) => (
        <img
          src={template.thumbnail}
          alt={template.name}
          className="w-16 h-16 object-cover rounded"
        />
      ),
    },
    {
      key: "name",
      header: "Name",
      render: (template: Template) => (
        <div>
          <p className="font-medium">{template.name}</p>
          <p className="text-xs text-gray-500">{template.category}</p>
        </div>
      ),
    },
    {
      key: "subcategory",
      header: "Subcategory",
    },
    {
      key: "style",
      header: "Style",
    },
    {
      key: "isPremium",
      header: "Type",
      render: (template: Template) => (
        <span
          className={`px-2 py-1 text-xs font-medium rounded ${
            template.isPremium
              ? "bg-yellow-100 text-yellow-800"
              : "bg-green-100 text-green-800"
          }`}
        >
          {template.isPremium ? "Premium" : "Free"}
        </span>
      ),
    },
    {
      key: "isPublished",
      header: "Status",
      render: (template: Template) => (
        <button
          onClick={() =>
            handleTogglePublish(template._id, template.isPublished || false)
          }
          className="flex items-center gap-1"
        >
          {template.isPublished ? (
            <CheckCircle className="w-4 h-4 text-green-600" />
          ) : (
            <XCircle className="w-4 h-4 text-gray-400" />
          )}
          <span
            className={`text-xs ${
              template.isPublished ? "text-green-600" : "text-gray-500"
            }`}
          >
            {template.isPublished ? "Published" : "Draft"}
          </span>
        </button>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (template: Template) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPreviewTemplate(template)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="View Template"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              navigate(`/templates/edit/${template._id}`);
            }}
            className="p-1 text-gray-600 hover:bg-gray-50 rounded"
            title="Edit Template"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(template._id, template.name)}
            className="p-1 text-red-600 hover:bg-red-50 rounded"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Templates"
      subtitle={`Manage your ${templates?.length || 0} invitation templates`}
    >
      {/* Toolbar */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Filter & Actions */}
        <div className="flex gap-3">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <button
            onClick={() => navigate("/templates/create")}
            className="flex items-center gap-2 px-4 py-2 text-white rounded-lg transition-all"
            style={{ backgroundColor: "#FF5B04" }}
          >
            <Plus className="w-4 h-4" />
            Create Template
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-gray-100">
          <p className="text-sm text-gray-600">Total Templates</p>
          <p className="text-2xl font-bold" style={{ color: "#16232A" }}>
            {templates?.length || 0}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-100">
          <p className="text-sm text-gray-600">Published</p>
          <p className="text-2xl font-bold text-green-600">
            {templates?.filter((t) => t.isPublished).length || 0}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-100">
          <p className="text-sm text-gray-600">Premium</p>
          <p className="text-2xl font-bold text-yellow-600">
            {templates?.filter((t) => t.isPremium).length || 0}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-100">
          <p className="text-sm text-gray-600">Categories</p>
          <p className="text-2xl font-bold text-blue-600">
            {categories.length}
          </p>
        </div>
      </div>

      {/* Table */}
      <DataTable
        data={filteredTemplates || []}
        columns={columns}
        isLoading={isLoading}
        emptyMessage="No templates found. Create your first template to get started!"
      />

      {/* Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {previewTemplate.name}
                </h3>
                <p className="text-sm text-gray-500 capitalize">
                  {previewTemplate.category}
                  {previewTemplate.subcategory &&
                    ` • ${previewTemplate.subcategory}`}
                  {previewTemplate.style && ` • ${previewTemplate.style}`}
                </p>
              </div>
              <button
                onClick={() => setPreviewTemplate(null)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <img
                src={previewTemplate.thumbnail}
                alt={previewTemplate.name}
                className="w-full rounded-lg shadow-lg"
              />
              <div className="mt-4 flex items-center gap-2">
                <span
                  className={`px-3 py-1 text-sm font-medium rounded ${
                    previewTemplate.isPremium
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-green-100 text-green-800"
                  }`}
                >
                  {previewTemplate.isPremium ? "Premium" : "Free"}
                </span>
                <span
                  className={`px-3 py-1 text-sm font-medium rounded ${
                    previewTemplate.isPublished
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {previewTemplate.isPublished ? "Published" : "Draft"}
                </span>
              </div>
              {previewTemplate.features &&
                previewTemplate.features.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-semibold text-gray-900 mb-2">
                      Features:
                    </h4>
                    <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                      {previewTemplate.features.map((feature, index) => (
                        <li key={index}>{feature}</li>
                      ))}
                    </ul>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
