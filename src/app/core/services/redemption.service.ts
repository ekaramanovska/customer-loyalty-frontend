import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Redemption } from '../models/redemption.model';

@Injectable({ providedIn: 'root' })
export class RedemptionService {
  private base = `${environment.apiBaseUrl}/redemptions`;

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<Redemption[]>(this.base);
  }

  create(payload: { redemptionId: string; customerId: string; rewardId: string }) {
    return this.http.post<Redemption>(this.base, payload);
  }

  delete(id: string) {
    return this.http.delete(`${this.base}/${id}`, { responseType: 'text' });
  }
}
