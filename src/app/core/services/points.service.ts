import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { PointsTransaction } from '../models/points-transaction.model';

@Injectable({ providedIn: 'root' })
export class PointsService {
  constructor(private http: HttpClient) {}

  getHistory(custId: string) {
    return this.http.get<PointsTransaction[]>(
      `${environment.apiBaseUrl}/customers/${custId}/points`
    );
  }

  award(custId: string, tx: PointsTransaction) {
    return this.http.post<PointsTransaction>(
      `${environment.apiBaseUrl}/customers/${custId}/points`,
      tx
    );
  }
}
