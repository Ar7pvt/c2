const router = require('express').Router();
const multer = require('multer');
const { auth, allowRoles } = require('../middleware/auth');
const { createProject, listProjects, getProject, updateProject, reviewProject, deleteProject } = require('../controllers/projectController');

const upload = multer({ storage: multer.memoryStorage() });

router.get('/', listProjects);
router.get('/:projectId', getProject);
router.post('/', auth, allowRoles('company', 'project-owner', 'admin'), upload.array('verificationDocs', 5), createProject);
router.patch('/:projectId', auth, upload.array('verificationDocs', 5), updateProject);
router.patch('/:projectId/review', auth, allowRoles('admin'), reviewProject);
router.delete('/:projectId', auth, deleteProject);

module.exports = router;
