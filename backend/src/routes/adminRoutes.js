const router = require('express').Router();
const { auth, allowRoles } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

router.use(auth, allowRoles('admin'));

router.get('/stats', adminController.getStats);
router.get('/users', adminController.listUsers);
router.patch('/users/:userId', adminController.patchUser);
router.get('/projects', adminController.listProjects);
router.get('/transactions', adminController.listTransactions);
router.get('/fraud', adminController.getFraudReport);
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.putSettings);
router.post('/announcements', adminController.postAnnouncement);
router.get('/announcements', adminController.listAnnouncements);

module.exports = router;
