import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Reward } from '../models/reward.model';

@Injectable({ providedIn: 'root' })
export class RewardService {
  private base = `${environment.apiBaseUrl}/rewards`;

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<Reward[]>(this.base);
  }

  create(reward: Reward) {
    return this.http.post<Reward>(this.base, reward);
  }

  delete(id: string) {
    return this.http.delete(`${this.base}/${id}`, { responseType: 'text' });
  }
}
