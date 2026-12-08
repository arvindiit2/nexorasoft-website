import React, { useState, useEffect } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';
import {
  getProjects as fetchProjectsApi,
  createProject,
  updateProject,
  deleteProject,
} from '../../api/api';

const EMPTY_FORM = {
  title: '',
  description: '',
  image: '',
  link: '',
  technologies: '',
  featured: false,
  status: 'published',
};

const AdminProjects = () => {
  const [projects, setProjects] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [togglingId, setTogglingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const getProjects = async () => {
    try {
      const response = await fetchProjectsApi({ includeDrafts: true });
      setProjects(response.data || []);
    } catch (error) {
      toast.error('Failed to fetch projects');
    }
  };

  useEffect(() => {
    getProjects();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      technologies: formData.technologies.split(',').map(tech => tech.trim()).filter(Boolean)
    };

    try {
      if (editingId) {
        await updateProject(editingId, payload);
        toast.success('Project updated successfully');
      } else {
        await createProject(payload);
        toast.success('Project created successfully');
      }
      setFormData(EMPTY_FORM);
      setEditingId(null);
      getProjects();
    } catch (error) {
      toast.error(editingId ? 'Failed to update project' : 'Failed to create project');
    }
  };

  const handleEdit = (project) => {
    setEditingId(project._id);
    setFormData({
      title: project.title,
      description: project.description,
      image: project.image || '',
      link: project.link || '',
      technologies: (project.technologies || []).join(', '),
      featured: project.featured || false,
      status: project.status || 'published',
    });
  };

  const handleToggleStatus = async (project) => {
    const currentStatus = project.status || 'published';
    const nextStatus = currentStatus === 'draft' ? 'published' : 'draft';
    setTogglingId(project._id);
    try {
      await updateProject(project._id, { status: nextStatus });
      toast.success(`Project marked as ${nextStatus}`);
      getProjects();
    } catch (error) {
      toast.error('Failed to update project status');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await deleteProject(id);
        toast.success('Project deleted successfully');
        getProjects();
      } catch (error) {
        toast.error('Failed to delete project');
      }
    }
  };

  const publishedCount = projects.filter(p => (p.status || 'published') === 'published').length;
  const draftCount = projects.filter(p => p.status === 'draft').length;
  const filteredProjects = projects.filter(p => {
    const status = p.status || 'published';
    return statusFilter === 'all' || status === statusFilter;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h1 className="text-3xl font-bold text-[#1a2d6b]">Manage Projects</h1>
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: `All (${projects.length})` },
            { key: 'published', label: `Published (${publishedCount})` },
            { key: 'draft', label: `Draft (${draftCount})` },
          ].map(tab => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                statusFilter === tab.key
                  ? 'bg-[#1a2d6b] text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-xl font-semibold mb-4 text-[#1a2d6b]">
              {editingId ? 'Edit Project' : 'Add New Project'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#f56a00] focus:ring-[#f56a00] p-2 border"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows="3"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#f56a00] focus:ring-[#f56a00] p-2 border"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project Image (Upload File or Enter URL)</label>
                <div className="flex items-center gap-4 mb-2">
                  {formData.image && (
                    <img
                      src={formData.image}
                      alt="Preview"
                      onError={(e) => { e.target.onerror = null; e.target.src = '/placeholder.svg'; }}
                      className="w-16 h-16 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        if (file.size > 5 * 1024 * 1024) return toast.error('Image too large (Max 5MB)');
                        const reader = new FileReader();
                        reader.onloadend = () => setFormData({ ...formData, image: reader.result });
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                  />
                </div>
                <input
                  type="text"
                  name="image"
                  placeholder="Or paste image URL (/projects/..., https://...)"
                  value={formData.image}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#f56a00] focus:ring-[#f56a00] p-2 border text-xs"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Project Link</label>
                <input
                  type="text"
                  name="link"
                  value={formData.link}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#f56a00] focus:ring-[#f56a00] p-2 border"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Technologies (comma separated)</label>
                <input
                  type="text"
                  name="technologies"
                  value={formData.technologies}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#f56a00] focus:ring-[#f56a00] p-2 border"
                  placeholder="React, Node, MongoDB"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Visibility Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#f56a00] focus:ring-[#f56a00] p-2 border bg-white"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="featured"
                  checked={formData.featured}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-[#f56a00] focus:ring-[#f56a00] border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-900">Featured Project</label>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="w-full bg-[#1a2d6b] text-white py-2 px-4 rounded-md hover:bg-[#12204c] transition duration-200"
                >
                  {editingId ? 'Update' : 'Add'} Project
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setFormData(EMPTY_FORM);
                    }}
                    className="w-full bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600 transition duration-200"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Technologies</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Featured</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProjects.map((project) => {
                  const isDraft = project.status === 'draft';
                  return (
                    <tr key={project._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0">
                            {project.image ? (
                              <img className="h-10 w-10 rounded-full object-cover" src={project.image} alt="" onError={(e) => { e.target.onerror = null; e.target.src = '/placeholder.svg'; }} />
                            ) : (
                              <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                                No Img
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{project.title}</div>
                            <div className="text-sm text-gray-500 truncate max-w-[200px]">{project.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-wrap gap-1">
                          {project.technologies?.slice(0, 3).map((tech, i) => (
                            <span key={i} className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                              {tech}
                            </span>
                          ))}
                          {project.technologies?.length > 3 && (
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                              +{project.technologies.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            isDraft
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {isDraft ? 'Draft' : 'Published'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {project.featured ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Yes</span>
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">No</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          type="button"
                          disabled={togglingId === project._id}
                          onClick={() => handleToggleStatus(project)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold mr-3 transition-colors disabled:opacity-50 ${
                            isDraft
                              ? 'bg-green-50 text-green-700 hover:bg-green-100'
                              : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          }`}
                          title={isDraft ? 'Publish project' : 'Move project to draft'}
                        >
                          {isDraft ? <FiEye /> : <FiEyeOff />}
                          {togglingId === project._id ? 'Updating...' : isDraft ? 'Publish' : 'Set Draft'}
                        </button>
                        <button
                          onClick={() => handleEdit(project)}
                          className="text-indigo-600 hover:text-indigo-900 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(project._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredProjects.length === 0 && (
              <div className="p-6 text-center text-gray-500">
                No projects found. Add one to get started.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProjects;
