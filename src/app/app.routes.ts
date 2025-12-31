import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { CustomersComponent } from './pages/customers/customers';
import { CustomerDetailComponent } from './pages/customer-detail/customer-detail';
import { RewardsComponent } from './pages/rewards/rewards';
import { RedemptionsComponent } from './pages/redemptions/redemptions';
import { DashboardComponent } from './pages/dashboard/dashboard';

export const routes: Routes = [
  { path: '', component: HomeComponent }, // 👈 welcome page

  { path: 'dashboard', component: DashboardComponent },
  { path: 'customers', component: CustomersComponent },
  { path: 'customers/:id', component: CustomerDetailComponent },
  { path: 'rewards', component: RewardsComponent },
  { path: 'redemptions', component: RedemptionsComponent },

  { path: '**', redirectTo: '' } // 👈 fallback
];
