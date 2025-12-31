import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Customer } from '../models/customer.model';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private base = `${environment.apiBaseUrl}/customers`;

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<Customer[]>(this.base);
  }

  create(c: Customer) {
    return this.http.post(this.base, c, { responseType: 'text' });
  }

  delete(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }

getById(id: string) {
    return this.http.get<Customer>(`${this.base}/${id}`);
  }
  
  updateTier(id: string, tier: string) {
    return this.http.patch(
      `${this.base}/${id}/tier`,
      tier,
      { responseType: 'text' }
    );
  }
}

