
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../services/dashboard';
import { Navbar } from '../layout/navbar/navbar';

interface DashboardStats {
  totalWorkers?: number;
  pendingWorkers?: number;
  verifiedWorkers?: number;
  rejectedWorkers?: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    RouterLink,
    Navbar
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  stats: DashboardStats = {};
  today = new Date();

  constructor(
    private dashboardService: DashboardService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.dashboardService.getStats().subscribe({
      next: (data) => {
        console.log('Dashboard API response:', data);

        this.stats = data as DashboardStats;

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Unable to load dashboard statistics:', err);
      }
    });
  }
}