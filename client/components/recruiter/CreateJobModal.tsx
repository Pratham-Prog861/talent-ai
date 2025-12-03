import React, { useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { Button, Input } from "../ui/Components";
import { useCreateJob } from "../../hooks/useQueries";

interface CreateJobModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Requirement {
  id: string;
  value: string;
}

export const CreateJobModal: React.FC<CreateJobModalProps> = ({
  isOpen,
  onClose,
}) => {
  const createJobMutation = useCreateJob();
  const [formData, setFormData] = useState({
    title: "",
    department: "",
    type: "Full-time" as "Full-time" | "Part-time" | "Contract" | "Remote",
    location: "",
    description: "",
    requirements: [{ id: crypto.randomUUID(), value: "" }] as Requirement[],
    salaryRange: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const filteredRequirements = formData.requirements
        .map((r) => r.value)
        .filter((r) => r.trim() !== "");
      await createJobMutation.mutateAsync({
        ...formData,
        requirements: filteredRequirements,
        status: "active" as const,
      });
      onClose();
      // Reset form
      setFormData({
        title: "",
        department: "",
        type: "Full-time",
        location: "",
        description: "",
        requirements: [{ id: crypto.randomUUID(), value: "" }],
        salaryRange: "",
      });
    } catch (error) {
      console.error("Failed to create job:", error);
    }
  };

  const addRequirement = () => {
    setFormData({
      ...formData,
      requirements: [
        ...formData.requirements,
        { id: crypto.randomUUID(), value: "" },
      ],
    });
  };

  const updateRequirement = (id: string, value: string) => {
    const newReqs = formData.requirements.map((req) =>
      req.id === id ? { ...req, value } : req
    );
    setFormData({ ...formData, requirements: newReqs });
  };

  const removeRequirement = (id: string) => {
    const newReqs = formData.requirements.filter((req) => req.id !== id);
    setFormData({
      ...formData,
      requirements: newReqs.length
        ? newReqs
        : [{ id: crypto.randomUUID(), value: "" }],
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-900">Post New Job</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Job Title"
            required
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            placeholder="e.g. Senior React Developer"
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Department"
              required
              value={formData.department}
              onChange={(e) =>
                setFormData({ ...formData, department: e.target.value })
              }
              placeholder="e.g. Engineering"
            />

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Job Type
              </label>
              <select
                required
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value as any })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
          </div>

          <Input
            label="Location"
            required
            value={formData.location}
            onChange={(e) =>
              setFormData({ ...formData, location: e.target.value })
            }
            placeholder="e.g. San Francisco, CA or Remote"
          />

          <Input
            label="Salary Range"
            required
            value={formData.salaryRange}
            onChange={(e) =>
              setFormData({ ...formData, salaryRange: e.target.value })
            }
            placeholder="e.g. $100k - $150k"
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description
            </label>
            <textarea
              required
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={4}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Describe the role, responsibilities, and what you're looking for..."
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-slate-700">
                Requirements
              </label>
              <button
                type="button"
                onClick={addRequirement}
                className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
            <div className="space-y-2">
              {formData.requirements.map((req) => (
                <div key={req.id} className="flex gap-2">
                  <input
                    type="text"
                    value={req.value}
                    onChange={(e) => updateRequirement(req.id, e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g. 5+ years React experience"
                  />
                  {formData.requirements.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRequirement(req.id)}
                      className="text-rose-600 hover:text-rose-700"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" isLoading={createJobMutation.isPending}>
              Post Job
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
