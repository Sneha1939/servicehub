const express = require('express');

const AssignmentController =
  require('../controllers/assignmentController');

const router = express.Router();


router.post(
  '/',
  AssignmentController.assignWorker
);
router.put(
  '/:id/status',
  AssignmentController.updateJobStatus
);
router.get(
  '/worker/:workerId',
  AssignmentController.getWorkerJobs
);

module.exports = router;