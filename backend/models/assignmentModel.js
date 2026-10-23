const db = require('../db');

const AssignmentModel = {

  assignWorker: (serviceRequestId, workerId, callback) => {

    db.beginTransaction((err) => {

      if (err) {
        return callback(err);
      }

      const requestSql = `
        SELECT id, status, service_category_id
        FROM service_requests
        WHERE id = ?
        FOR UPDATE
      `;

      db.query(
        requestSql,
        [serviceRequestId],
        (err, requestResults) => {

          if (err) {
            return rollback(err);
          }

          if (requestResults.length === 0) {
            return rollback(
              new Error('SERVICE_REQUEST_NOT_FOUND')
            );
          }

          if (requestResults[0].status !== 'OPEN') {
            return rollback(
              new Error('SERVICE_REQUEST_NOT_OPEN')
            );
          }

          const serviceCategoryId =
            requestResults[0].service_category_id;


          const workerSql = `
            SELECT w.id
            FROM workers w

            JOIN worker_services ws
              ON w.id = ws.worker_id

            WHERE w.id = ?
              AND ws.service_category_id = ?
              AND w.verification_status = 'Verified'
              AND w.availability_status = 'AVAILABLE'

            FOR UPDATE
          `;

          db.query(
            workerSql,
            [workerId, serviceCategoryId],
            (err, workerResults) => {

              if (err) {
                return rollback(err);
              }

              if (workerResults.length === 0) {
                return rollback(
                  new Error('WORKER_NOT_ELIGIBLE')
                );
              }


              const assignmentSql = `
                INSERT INTO job_assignments
                (
                  service_request_id,
                  worker_id,
                  assignment_status
                )
                VALUES (?, ?, 'ASSIGNED')
              `;

              db.query(
                assignmentSql,
                [serviceRequestId, workerId],
                (err, assignmentResult) => {

                  if (err) {
                    return rollback(err);
                  }


                  const updateRequestSql = `
                    UPDATE service_requests
                    SET status = 'ASSIGNED'
                    WHERE id = ?
                  `;

                  db.query(
                    updateRequestSql,
                    [serviceRequestId],
                    (err) => {

                      if (err) {
                        return rollback(err);
                      }


                      const updateWorkerSql = `
                        UPDATE workers
                        SET availability_status = 'BUSY'
                        WHERE id = ?
                      `;

                      db.query(
                        updateWorkerSql,
                        [workerId],
                        (err) => {

                          if (err) {
                            return rollback(err);
                          }


                          db.commit((err) => {

                            if (err) {
                              return rollback(err);
                            }

                            callback(
                              null,
                              assignmentResult
                            );
                          });

                        }
                      );

                    }
                  );

                }
              );

            }
          );

        }
      );


      function rollback(error) {

        db.rollback(() => {
          callback(error);
        });

      }

    });

  },
  updateJobStatus: (
  assignmentId,
  currentStatus,
  newStatus,
  callback
) => {

  db.beginTransaction((err) => {

    if (err) {
      return callback(err);
    }

    const assignmentSql = `
      SELECT
        id,
        service_request_id,
        worker_id,
        assignment_status
      FROM job_assignments
      WHERE id = ?
      FOR UPDATE
    `;

    db.query(
      assignmentSql,
      [assignmentId],
      (err, results) => {

        if (err) {
          return rollback(err);
        }

        if (results.length === 0) {
          return rollback(
            new Error('ASSIGNMENT_NOT_FOUND')
          );
        }

        const assignment = results[0];

        if (
          assignment.assignment_status !== currentStatus
        ) {
          return rollback(
            new Error('INVALID_STATUS_TRANSITION')
          );
        }


        let assignmentUpdateSql;

        if (newStatus === 'COMPLETED') {

          assignmentUpdateSql = `
            UPDATE job_assignments
            SET assignment_status = ?,
                completed_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `;

        } else {

          assignmentUpdateSql = `
            UPDATE job_assignments
            SET assignment_status = ?
            WHERE id = ?
          `;

        }


        db.query(
          assignmentUpdateSql,
          [newStatus, assignmentId],
          (err) => {

            if (err) {
              return rollback(err);
            }


            const requestSql = `
              UPDATE service_requests
              SET status = ?
              WHERE id = ?
            `;

            db.query(
              requestSql,
              [
                newStatus,
                assignment.service_request_id
              ],
              (err) => {

                if (err) {
                  return rollback(err);
                }


                // Worker becomes available again
                // only after completing the job.

                if (newStatus === 'COMPLETED') {

                  const workerSql = `
                    UPDATE workers
                    SET availability_status = 'AVAILABLE'
                    WHERE id = ?
                  `;

                  db.query(
                    workerSql,
                    [assignment.worker_id],
                    (err) => {

                      if (err) {
                        return rollback(err);
                      }

                      commitTransaction();
                    }
                  );

                } else {

                  commitTransaction();

                }

              }
            );

          }
        );


        function commitTransaction() {

          db.commit((err) => {

            if (err) {
              return rollback(err);
            }

            callback(null, {
              assignmentId,
              status: newStatus
            });

          });
        }

      }
    );


    function rollback(error) {

      db.rollback(() => {
        callback(error);
      });

    }

  });

},
getWorkerJobs: (workerId, callback) => {

  const sql = `
    SELECT
      ja.id AS assignment_id,
      ja.assignment_status,
      ja.assigned_at,
      ja.completed_at,

      sr.id AS service_request_id,
      sr.customer_name,
      sr.customer_phone,
      sr.description,
      sr.address,
      sr.preferred_date,
      sr.preferred_time,

      sc.id AS service_category_id,
      sc.name AS service_name,

      w.id AS worker_id,
      w.worker_name

    FROM job_assignments ja

    JOIN service_requests sr
      ON ja.service_request_id = sr.id

    JOIN service_categories sc
      ON sr.service_category_id = sc.id

    JOIN workers w
      ON ja.worker_id = w.id

    WHERE ja.worker_id = ?

    ORDER BY ja.assigned_at DESC
  `;

  db.query(
    sql,
    [workerId],
    callback
  );
}

};

module.exports = AssignmentModel;