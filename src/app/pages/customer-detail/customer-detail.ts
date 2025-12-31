import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { CustomerService } from '../../core/services/customer.service';
import { PointsService } from '../../core/services/points.service';
import { Customer } from '../../core/models/customer.model';
import { PointsTransaction } from '../../core/models/points-transaction.model';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-detail.html'
})
export class CustomerDetailComponent implements OnInit {
  id = '';
  customer?: Customer;
  history: PointsTransaction[] = [];
  error = '';

  newTier = '';

  tx: PointsTransaction = {
    transactionId: '',
    points: 0,
    type: 'EARN',
    description: ''
  };

  constructor(
    private route: ActivatedRoute,
    private customers: CustomerService,
    private points: PointsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id') || '';
    this.loadAll();
  }

  loadAll() {
    this.error = '';

    this.customers.getById(this.id).subscribe({
      next: (c) => {
        this.customer = c;
        this.newTier = c.tier ?? '';
        this.cdr.detectChanges();
      },
      error: (err) => (this.error = `LOAD CUSTOMER FAILED (${err.status})`)
    });

    this.points.getHistory(this.id).subscribe({
      next: (h) => {
        this.history = h;
        this.cdr.detectChanges();
      },
      error: (err) => (this.error = `LOAD HISTORY FAILED (${err.status})`)
    });
  }

  updateTier() {
    this.error = '';
    this.customers.updateTier(this.id, this.newTier).subscribe({
      next: () => this.loadAll(),
      error: (err) => (this.error = `UPDATE TIER FAILED (${err.status})`)
    });
  }

  awardPoints() {
    this.error = '';

    if (!this.tx.transactionId) {
      this.error = 'transactionId required';
      return;
    }

    const payload: PointsTransaction = {
      ...this.tx,
      points: Number(this.tx.points)
    };

    this.points.award(this.id, payload).subscribe({
      next: () => {
        this.tx = { transactionId: '', points: 0, type: 'EARN', description: '' };
        this.loadAll();
      },
      error: (err) => (this.error = `AWARD FAILED (${err.status})`)
    });
  }
}

