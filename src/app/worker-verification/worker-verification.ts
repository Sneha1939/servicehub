
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

import { Navbar } from '../layout/navbar/navbar';

import {
  WorkerVerificationService,
  Worker,
  VerificationStatus
} from '../services/worker-verification';

@Component({
  selector: 'app-worker-verification',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    Navbar
  ],
  templateUrl: './worker-verification.html',
  styleUrl: './worker-verification.css'
})
export class WorkerVerification implements OnInit {

  workers: Worker[] = [];

  searchTerm = '';
  statusFilter = 'All';

  loading = false;
  updatingId: number | null = null;

  successMessage = '';
  errorMessage = '';

  constructor(
    private workerService: WorkerVerificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadWorkers();
  }

  loadWorkers(): void {
    this.loading = true;

    this.workerService.getWorkers().subscribe({
      next: (data) => {
        this.workers = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Unable to load workers.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get totalWorkers(): number {
    return this.workers.length;
  }

  get pendingWorkers(): number {
    return this.workers.filter(
      w => w.verification_status === 'Pending'
    ).length;
  }

  get verifiedWorkers(): number {
    return this.workers.filter(
      w => w.verification_status === 'Verified'
    ).length;
  }

  get rejectedWorkers(): number {
    return this.workers.filter(
      w => w.verification_status === 'Rejected'
    ).length;
  }

  get filteredWorkers(): Worker[] {

    const search = this.searchTerm.trim().toLowerCase();

    return this.workers.filter(worker => {

      const searchableText = [
        worker.worker_name,
        worker.phone_number,
        worker.aggregator,
        worker.state,
        worker.workplace_name
      ]
        .map(value => String(value ?? ''))
        .join(' ')
        .toLowerCase();

      const matchesSearch =
        searchableText.includes(search);

      const matchesStatus =
        this.statusFilter === 'All' ||
        worker.verification_status === this.statusFilter;

      return matchesSearch && matchesStatus;
    });
  }

  updateStatus(
    worker: Worker,
    status: VerificationStatus
  ): void {

    if (this.updatingId !== null) {
      return;
    }

    const confirmed = window.confirm(
      `Change ${worker.worker_name}'s status to ${status}?`
    );

    if (!confirmed) {
      return;
    }

    this.updatingId = worker.id;
    this.successMessage = '';
    this.errorMessage = '';

    this.workerService.updateStatus(
      worker.id,
      status
    ).subscribe({

      next: () => {

        this.successMessage =
          `${worker.worker_name}'s status updated successfully.`;

        this.updatingId = null;

        this.loadWorkers();
        this.cdr.detectChanges();
      },

      error: (err) => {

        console.error(err);

        this.errorMessage =
          'Unable to update worker status. Please try again.';

        this.updatingId = null;
        this.cdr.detectChanges();
      }
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'All';
  }
}