import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
  standalone: false
})
export class AdminDashboardComponent implements OnInit {
  user: any;
  router: Router;
  isOnDashboard: boolean = true;

  constructor(private authService: AuthService, router: Router) {
    this.router = router;
  }

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    
    // Initialize based on current URL
    this.isOnDashboard = this.router.url === '/admin';
    
    // Track route changes
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.isOnDashboard = event.url === '/admin';
      });
  }

  openAddLessonForm(): void {
    this.router.navigate(['/admin/add-lesson']);
  }

  openLessonsList(): void {
    this.router.navigate(['/admin/lessons']);
  }

  goToDashboard(): void {
    this.router.navigate(['/admin']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
