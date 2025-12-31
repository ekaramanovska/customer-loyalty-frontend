import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { RedemptionService } from '../../core/services/redemption.service';
import { Redemption } from '../../core/models/redemption.model';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './redemptions.html'
})
export class RedemptionsComponent implements OnInit {
  redemptions: Redemption[] = [];
  error = '';
  loading = false;

  form = {
    redemptionId: '',
    customerId: '',
    rewardId: ''
  };

  constructor(
    private service: RedemptionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.load();
  }

  refresh() {
    this.load();
  }

  load() {
    this.error = '';
    this.loading = true;

    this.service.getAll().subscribe({
      next: (res) => {
        this.redemptions = Array.isArray(res) ? [...res] : [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loading = false;
        this.error = this.formatHttpError('LOAD FAILED', err);
        this.cdr.detectChanges();
      }
    });
  }

  create() {
    this.error = '';

    const redemptionId = (this.form.redemptionId || '').trim();
    const customerId = (this.form.customerId || '').trim();
    const rewardId = (this.form.rewardId || '').trim();

    if (!redemptionId || !customerId || !rewardId) {
      this.error = 'Please fill: redemptionId, customerId, rewardId';
      return;
    }

    const payload = { redemptionId, customerId, rewardId };

    this.service.create(payload).subscribe({
      next: (created) => {
        // ✅ Patch created object so UI shows IDs even if backend returns blanks
        const anyC: any = created ?? {};
        if (!anyC.customerId && !anyC.customer) anyC.customerId = customerId;
        if (!anyC.rewardId && !anyC.reward) anyC.rewardId = rewardId;
        if (!anyC.redemptionId) anyC.redemptionId = redemptionId;

        this.redemptions = [anyC as Redemption, ...this.redemptions];

        this.form = { redemptionId: '', customerId: '', rewardId: '' };
        this.cdr.detectChanges();

        // reload to sync with backend
        this.load();
      },
      error: (err) => {
        const backendMsg =
          typeof err?.error === 'string'
            ? err.error
            : err?.error?.message
            ? String(err.error.message)
            : '';

        const base = this.formatHttpError('CREATE FAILED', err);
        this.error = backendMsg ? `${base} — ${backendMsg}` : base;
        this.cdr.detectChanges();
      }
    });
  }

  remove(id: string) {
    this.error = '';
    const rid = (id || '').trim();
    if (!rid) return;

    this.service.delete(rid).subscribe({
      next: () => {
        this.redemptions = this.redemptions.filter(r => (r as any).redemptionId !== rid);
        this.cdr.detectChanges();
        this.load();
      },
      error: (err) => {
        this.error = this.formatHttpError('DELETE FAILED', err);
        this.cdr.detectChanges();
      }
    });
  }

  // -----------------------------
  // ✅ Template-safe helpers
  // -----------------------------

  getCustomerValue(r: Redemption): string {
    const anyR: any = r;

    // common flat fields
    if (anyR.customerId) return String(anyR.customerId);
    if (anyR.customer_id) return String(anyR.customer_id);
    if (anyR.customerID) return String(anyR.customerID);

    // sometimes it's just "customer" string/number
    if (typeof anyR.customer === 'string' || typeof anyR.customer === 'number') {
      return String(anyR.customer);
    }

    // nested customer object
    const c = anyR.customer;
    if (c && typeof c === 'object') {
      return String(
        c.customerId ??
        c.customer_id ??
        c.customerID ??
        c.id ??
        c._id ??
        c.name ??
        '-'
      );
    }

    return '-';
  }

  getRewardValue(r: Redemption): string {
    const anyR: any = r;

    if (anyR.rewardId) return String(anyR.rewardId);
    if (anyR.reward_id) return String(anyR.reward_id);
    if (anyR.rewardID) return String(anyR.rewardID);

    if (typeof anyR.reward === 'string' || typeof anyR.reward === 'number') {
      return String(anyR.reward);
    }

    const rw = anyR.reward;
    if (rw && typeof rw === 'object') {
      return String(
        rw.rewardId ??
        rw.reward_id ??
        rw.rewardID ??
        rw.id ??
        rw._id ??
        rw.name ??
        '-'
      );
    }

    return '-';
  }

  getStatusValue(r: Redemption): string {
    const anyR: any = r;
    const s = anyR.status ?? anyR.state ?? 'completed';
    return String(s);
  }

  getStatusTier(r: Redemption): string {
    return this.getStatusValue(r).toUpperCase();
  }

  private formatHttpError(prefix: string, err: any): string {
    const status = err?.status !== undefined ? String(err.status) : '?';
    return `${prefix} (${status})`;
  }
}
