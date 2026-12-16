
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export type VerificationStatus =
  'Pending' | 'Verified' | 'Rejected';

export interface Worker {
  id: number;
  worker_name: string;
  phone_number: string;
  aggregator: string;
  state: string;
  workplace_name: string;
  verification_status: VerificationStatus;
  availability_status: string;
}

@Injectable({
  providedIn: 'root'
})
export class WorkerVerificationService {

  private apiUrl = 'http://localhost:3000/workers';

  constructor(private http: HttpClient) {}

  getWorkers() {
    return this.http.get<Worker[]>(this.apiUrl);
  }

  updateStatus(id: number, status: VerificationStatus) {
    return this.http.put<{ message: string }>(
      `${this.apiUrl}/${id}/status`,
      { status }
    );
  }
}