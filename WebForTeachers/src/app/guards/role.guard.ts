import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    // Check if user is authenticated
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return false;
    }

    // Get required roles from route data
    const requiredRoles = route.data['roles'] as Array<string>;

    // If no specific roles required, allow access
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Get user role from auth service
    const userRole = this.authService.getUserRole();

    // Check if user role matches required roles
    if (userRole && requiredRoles.includes(userRole)) {
      return true;
    }

    // User doesn't have required role - redirect to home or unauthorized page
    console.warn(`Access denied. User role: ${userRole}, Required roles: ${requiredRoles.join(', ')}`);
    this.router.navigate(['/']);
    return false;
  }
}
