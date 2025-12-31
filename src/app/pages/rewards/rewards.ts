import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { RewardService } from '../../core/services/reward.service';
import { Reward } from '../../core/models/reward.model';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rewards.html'
})
export class RewardsComponent implements OnInit {
  rewards: Reward[] = [];
  error = '';

  newReward: Reward = {
    rewardId: '',
    name: '',
    description: '',
    pointsRequired: 0
  };

  constructor(
    private service: RewardService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.error = '';
    this.service.getAll().subscribe({
      next: (res) => {
        this.rewards = [...res];
        this.cdr.detectChanges();
      },
      error: (err) => (this.error = `LOAD FAILED (${err.status})`)
    });
  }

  create() {
    this.error = '';

    if (!this.newReward.rewardId || !this.newReward.name) {
      this.error = 'Fill: rewardId, name';
      return;
    }

    const payload: Reward = {
      ...this.newReward,
      pointsRequired: Number(this.newReward.pointsRequired)
    };

    this.service.create(payload).subscribe({
      next: () => {
        this.rewards = [payload, ...this.rewards];
        this.cdr.detectChanges();
        this.load();

        this.newReward = {
          rewardId: '',
          name: '',
          description: '',
          pointsRequired: 0
        };
      },
      error: (err) => (this.error = `CREATE FAILED (${err.status})`)
    });
  }

  remove(id: string) {
    this.error = '';
    this.service.delete(id).subscribe({
      next: () => {
        this.rewards = this.rewards.filter(r => r.rewardId !== id);
        this.cdr.detectChanges();
        this.load();
      },
      error: (err) => (this.error = `DELETE FAILED (${err.status})`)
    });
  }
}

