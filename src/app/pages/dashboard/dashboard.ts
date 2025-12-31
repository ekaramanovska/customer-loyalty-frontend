import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CustomerService } from '../../core/services/customer.service';
import { RewardService } from '../../core/services/reward.service';
import { RedemptionService } from '../../core/services/redemption.service';
import { PointsService } from '../../core/services/points.service';

import { Customer } from '../../core/models/customer.model';

import Chart from 'chart.js/auto';

@Component({
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html'
})
export class DashboardComponent implements OnInit {
  customerCount = 0;
  rewardCount = 0;
  redemptionCount = 0;

  topCustomerName = '-';
  topCustomerPoints = 0;

  totalPointsIssued = 0;

  error = '';

  private barChart?: Chart;
  private pieChart?: Chart;

  constructor(
    private customers: CustomerService,
    private rewards: RewardService,
    private redemptions: RedemptionService,
    private points: PointsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.error = '';
    this.totalPointsIssued = 0;

    this.customers.getAll().subscribe({
      next: (res: Customer[]) => {
        this.customerCount = res.length;

        // top customer
        if (res.length > 0) {
          const top = [...res].sort(
            (a, b) => (b.pointsBalance ?? 0) - (a.pointsBalance ?? 0)
          )[0];
          this.topCustomerName = top.name || top.customerId;
          this.topCustomerPoints = top.pointsBalance ?? 0;
        } else {
          this.topCustomerName = '-';
          this.topCustomerPoints = 0;
        }

        // total points issued (EARN)
        res.forEach((c) => {
          this.points.getHistory(c.customerId).subscribe({
            next: (txs) => {
              txs
                .filter((t) => (t.type || '').toUpperCase() === 'EARN')
                .forEach((t) => (this.totalPointsIssued += (t.points ?? 0)));

              this.cdr.detectChanges();
            }
          });
        });

        // charts
        this.renderPointsBarChart(res);
        this.renderTierPieChart(res);

        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = `CUSTOMERS LOAD FAILED (${err.status})`;
        this.cdr.detectChanges();
      }
    });

    this.rewards.getAll().subscribe({
      next: (res) => {
        this.rewardCount = res.length;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = `REWARDS LOAD FAILED (${err.status})`;
        this.cdr.detectChanges();
      }
    });

    this.redemptions.getAll().subscribe({
      next: (res) => {
        this.redemptionCount = res.length;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = `REDEMPTIONS LOAD FAILED (${err.status})`;
        this.cdr.detectChanges();
      }
    });
  }

  private renderPointsBarChart(customers: Customer[]) {
    const labels = customers.map(c => c.name || c.customerId);
    const data = customers.map(c => c.pointsBalance ?? 0);

    // destroy old chart (important on refresh)
    if (this.barChart) this.barChart.destroy();

    const canvas = document.getElementById('pointsBarChart') as HTMLCanvasElement | null;
    if (!canvas) return;

    this.barChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Points Balance',
            data
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: true } }
      }
    });
  }

  private renderTierPieChart(customers: Customer[]) {
    const tierCounts: Record<string, number> = {};

    customers.forEach(c => {
      const tier = (c.tier || 'UNSET').toUpperCase();
      tierCounts[tier] = (tierCounts[tier] || 0) + 1;
    });

    const labels = Object.keys(tierCounts);
    const data = Object.values(tierCounts);

    if (this.pieChart) this.pieChart.destroy();

    const canvas = document.getElementById('tierPieChart') as HTMLCanvasElement | null;
    if (!canvas) return;

    this.pieChart = new Chart(canvas, {
      type: 'pie',
      data: {
        labels,
        datasets: [
          {
            label: 'Customers',
            data
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: true } }
      }
    });
  }
}
