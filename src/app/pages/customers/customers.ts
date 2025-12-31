import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { CustomerService } from '../../core/services/customer.service';
import { Customer } from '../../core/models/customer.model';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './customers.html'
})
export class CustomersComponent implements OnInit {
  customers: Customer[] = [];
  filtered: Customer[] = [];
  error = '';

  // filters
  q = '';
  tier = 'ALL';
  minPoints: number | null = null;
  sort = 'POINTS_DESC'; // POINTS_DESC | POINTS_ASC | NAME_ASC

  newCustomer: Customer = {
    customerId: '',
    name: '',
    email: '',
    tier: 'BRONZE',
    pointsBalance: 0
  };

  constructor(
    private service: CustomerService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.error = '';
    this.service.getAll().subscribe({
      next: (res) => {
        this.customers = [...res];
        this.applyFilters();
        this.cdr.detectChanges();
      },
      error: (err) => (this.error = `LOAD FAILED (${err.status})`)
    });
  }

  applyFilters() {
    const query = (this.q || '').trim().toLowerCase();
    const tier = (this.tier || 'ALL').toUpperCase();
    const min = this.minPoints;

    let list = [...this.customers];

    // search (id/name/email)
    if (query) {
      list = list.filter(c =>
        (c.customerId || '').toLowerCase().includes(query) ||
        (c.name || '').toLowerCase().includes(query) ||
        (c.email || '').toLowerCase().includes(query)
      );
    }

    // tier filter
    if (tier !== 'ALL') {
      list = list.filter(c => (c.tier || '').toUpperCase() === tier);
    }

    // min points
    if (min !== null && !Number.isNaN(min)) {
      list = list.filter(c => (c.pointsBalance ?? 0) >= Number(min));
    }

    // sorting
    if (this.sort === 'POINTS_DESC') {
      list.sort((a, b) => (b.pointsBalance ?? 0) - (a.pointsBalance ?? 0));
    } else if (this.sort === 'POINTS_ASC') {
      list.sort((a, b) => (a.pointsBalance ?? 0) - (b.pointsBalance ?? 0));
    } else if (this.sort === 'NAME_ASC') {
      list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }

    this.filtered = list;
    this.cdr.detectChanges();
  }

  clearFilters() {
    this.q = '';
    this.tier = 'ALL';
    this.minPoints = null;
    this.sort = 'POINTS_DESC';
    this.applyFilters();
  }

  create() {
    this.error = '';

    if (!this.newCustomer.customerId || !this.newCustomer.name || !this.newCustomer.email) {
      this.error = 'Fill: customerId, name, email';
      return;
    }

    const payload: Customer = { ...this.newCustomer };

    this.service.create(payload).subscribe({
      next: () => {
        this.customers = [payload, ...this.customers];
        this.applyFilters();

        this.load();

        this.newCustomer = {
          customerId: '',
          name: '',
          email: '',
          tier: 'BRONZE',
          pointsBalance: 0
        };
      },
      error: (err) => (this.error = `CREATE FAILED (${err.status})`)
    });
  }

  remove(id: string) {
    this.error = '';

    this.service.delete(id).subscribe({
      next: () => {
        this.customers = this.customers.filter((c) => c.customerId !== id);
        this.applyFilters();
        this.load();
      },
      error: (err) => (this.error = `DELETE FAILED (${err.status})`)
    });
  }
}


