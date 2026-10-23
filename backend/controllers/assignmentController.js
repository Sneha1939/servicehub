const AssignmentModel =
  require('../models/assignmentModel');

const AssignmentController = {

  assignWorker: (req, res) => {

    const {
      service_request_id,
      worker_id
    } = req.body;


    if (!service_request_id || !worker_id) {

      return res.status(400).json({
        message:
          'Service request ID and worker ID are required'
      });

    }


    AssignmentModel.assignWorker(
      service_request_id,
      worker_id,
      (err, result) => {

        if (err) {

          console.log(err.message);


          if (
            err.message ===
            'SERVICE_REQUEST_NOT_FOUND'
          ) {

            return res.status(404).json({
              message: 'Service request not found'
            });

          }


          if (
            err.message ===
            'SERVICE_REQUEST_NOT_OPEN'
          ) {

            return res.status(409).json({
              message:
                'Service request is no longer open'
            });

          }


          if (
            err.message ===
            'WORKER_NOT_ELIGIBLE'
          ) {

            return res.status(409).json({
              message:
                'Worker is not eligible or available for this service'
            });

          }


          return res.status(500).json({
            message: 'Error assigning worker'
          });

        }


        res.status(201).json({

          message:
            'Worker assigned successfully',

          assignment_id:
            result.insertId

        });

      }
    );

  },
  updateJobStatus: (req, res) => {

  const assignmentId = req.params.id;

  const { status } = req.body;


  const transitions = {

    ASSIGNED: 'ACCEPTED',

    ACCEPTED: 'IN_PROGRESS',

    IN_PROGRESS: 'COMPLETED'

  };


  const validStatuses = [
    'ACCEPTED',
    'IN_PROGRESS',
    'COMPLETED'
  ];


  if (!validStatuses.includes(status)) {

    return res.status(400).json({
      message: 'Invalid job status'
    });

  }


  const currentStatus = Object.keys(
    transitions
  ).find(
    key => transitions[key] === status
  );


  AssignmentModel.updateJobStatus(
    assignmentId,
    currentStatus,
    status,
    (err, result) => {

      if (err) {

        console.log(err.message);


        if (
          err.message === 'ASSIGNMENT_NOT_FOUND'
        ) {

          return res.status(404).json({
            message: 'Assignment not found'
          });

        }


        if (
          err.message ===
          'INVALID_STATUS_TRANSITION'
        ) {

          return res.status(409).json({
            message:
              'Invalid job status transition'
          });

        }


        return res.status(500).json({
          message: 'Error updating job status'
        });

      }


      res.json({

        message:
          `Job status updated to ${status}`,

        assignment_id:
          result.assignmentId,

        status:
          result.status

      });

    }
  );

},
getWorkerJobs: (req, res) => {

  const workerId = req.params.workerId;

  AssignmentModel.getWorkerJobs(
    workerId,
    (err, results) => {

      if (err) {

        console.log(err);

        return res.status(500).json({
          message: 'Error fetching worker jobs'
        });

      }

      res.json(results);
    }
  );

}

};

module.exports = AssignmentController;