import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AssignmentService }
  from '../services/assignment';

import { HttpClient }
  from '@angular/common/http';

@Component({
  selector: 'app-worker-jobs',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './worker-jobs.html',
  styleUrl: './worker-jobs.css'
})
export class WorkerJobs implements OnInit {

  workers: any[] = [];
  jobs: any[] = [];

  selectedWorkerId: number | null = null;

  loading = false;

  successMessage = '';
  errorMessage = '';

  constructor(
    private assignmentService: AssignmentService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {
    this.loadWorkers();
  }


  loadWorkers(): void {

    this.http
      .get<any[]>('http://localhost:3000/workers')
      .subscribe({

        next: (data) => {

          // Only verified workers should use
          // the worker job screen.
          this.workers = data.filter(
            worker =>
              worker.verification_status === 'Verified'
          );

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Error loading workers:',
            error
          );

          this.errorMessage =
            'Unable to load workers';

          this.cdr.detectChanges();
        }

      });
  }


  onWorkerChange(): void {

    this.jobs = [];
    this.successMessage = '';
    this.errorMessage = '';

    if (!this.selectedWorkerId) {
      return;
    }

    this.loadJobs();
  }


  loadJobs(): void {

    if (!this.selectedWorkerId) {
      return;
    }

    this.loading = true;


    this.assignmentService
      .getWorkerJobs(this.selectedWorkerId)
      .subscribe({

        next: (data) => {

          this.jobs = data;

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Error loading worker jobs:',
            error
          );

          this.errorMessage =
            'Unable to load worker jobs';

          this.loading = false;

          this.cdr.detectChanges();
        }

      });
  }


  updateStatus(
    job: any,
    newStatus: string
  ): void {

    this.successMessage = '';
    this.errorMessage = '';


    this.assignmentService
      .updateJobStatus(
        job.assignment_id,
        newStatus
      )
      .subscribe({

        next: () => {

          this.successMessage =
            `Job updated to ${newStatus}`;

          this.loadJobs();

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Error updating job:',
            error
          );

          this.errorMessage =
            error.error?.message ||
            'Unable to update job';

          this.cdr.detectChanges();
        }

      });
  }


  getActionLabel(status: string): string {

    switch (status) {

      case 'ASSIGNED':
        return 'Accept Job';

      case 'ACCEPTED':
        return 'Start Service';

      case 'IN_PROGRESS':
        return 'Complete Service';

      default:
        return '';
    }
  }


  getNextStatus(status: string): string {

    switch (status) {

      case 'ASSIGNED':
        return 'ACCEPTED';

      case 'ACCEPTED':
        return 'IN_PROGRESS';

      case 'IN_PROGRESS':
        return 'COMPLETED';

      default:
        return '';
    }
  }

}