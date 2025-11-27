import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { AdminDashboardComponent } from './components/admin/admin-dashboard';
import { AddLessonComponent } from './components/lesson/add-lesson';
import { LessonsListComponent } from './components/lesson/lessons-list';
import { LessonDetailsComponent } from './components/lesson/lesson-details';
import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';
import { NoAuthGuard } from './guards/no-auth.guard';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent, canActivate: [NoAuthGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [NoAuthGuard] },
  {
    path: 'admin',
    component: AdminDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['admin'] },
    children: [
      { path: '', redirectTo: '', pathMatch: 'full' },
      { path: 'add-lesson', component: AddLessonComponent, canActivate: [RoleGuard], data: { roles: ['admin'] } },
      { path: 'lessons', component: LessonsListComponent, canActivate: [RoleGuard], data: { roles: ['admin'] } },
      { path: 'lessons/:id', component: LessonDetailsComponent, canActivate: [RoleGuard], data: { roles: ['admin'] } },
    ]
  },
  { path: '**', redirectTo: '/admin' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
