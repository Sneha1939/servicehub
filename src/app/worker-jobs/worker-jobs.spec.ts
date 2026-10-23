import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkerJobs } from './worker-jobs';

describe('WorkerJobs', () => {
  let component: WorkerJobs;
  let fixture: ComponentFixture<WorkerJobs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkerJobs],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkerJobs);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
