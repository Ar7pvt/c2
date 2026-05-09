const Project = require('../models/Project');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

async function uploadToCloudinary(file) {
  const base64 = file.buffer.toString('base64');
  const dataUri = `data:${file.mimetype};base64,${base64}`;
  const uploaded = await cloudinary.uploader.upload(dataUri, {
    folder: 'carbonx/project-docs',
    resource_type: 'auto'
  });

  return {
    url: uploaded.secure_url,
    publicId: uploaded.public_id,
    originalName: file.originalname
  };
}

async function createProject(req, res) {
  try {
    let verificationDocs = [];
    if (req.files?.length) {
      if (isCloudinaryConfigured()) {
        verificationDocs = await Promise.all(req.files.map(uploadToCloudinary));
      } else {
        console.warn('Cloudinary not configured: skipping verification document upload');
      }
    }

    const project = await Project.create({ ...req.body, owner: req.user.id, verificationDocs });
    return res.status(201).json(project);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create project', error: error.message });
  }
}

async function getProject(req, res) {
  const project = await Project.findById(req.params.projectId).populate('owner', 'name companyName');
  if (!project) return res.status(404).json({ message: 'Project not found' });
  return res.json(project);
}

async function listProjects(req, res) {
  const filters = {};
  if (req.query.category) filters.category = req.query.category;
  if (req.query.status) filters.status = req.query.status;
  const projects = await Project.find(filters).populate('owner', 'name companyName');
  res.json(projects);
}

async function updateProject(req, res) {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const updates = {};
    const allowed = ['name', 'category', 'description', 'location', 'pricePerCredit', 'creditsAvailable'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (req.user.role === 'admin' && req.body.status !== undefined) {
      updates.status = req.body.status;
    }

    if (req.files?.length && isCloudinaryConfigured()) {
      const uploadedDocs = await Promise.all(req.files.map(uploadToCloudinary));
      updates.verificationDocs = [...(project.verificationDocs || []), ...uploadedDocs];
    }

    const updatedProject = await Project.findByIdAndUpdate(req.params.projectId, updates, { new: true });
    return res.json(updatedProject);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update project', error: error.message });
  }
}

async function reviewProject(req, res) {
  const project = await Project.findByIdAndUpdate(req.params.projectId, { status: req.body.status }, { new: true });
  if (!project) return res.status(404).json({ message: 'Project not found' });
  return res.json(project);
}

async function deleteProject(req, res) {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await Project.findByIdAndDelete(req.params.projectId);
    return res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete project', error: error.message });
  }
}

module.exports = { createProject, listProjects, getProject, updateProject, reviewProject, deleteProject };
