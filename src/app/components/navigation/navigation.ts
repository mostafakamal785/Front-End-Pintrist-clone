import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-navigation',
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './navigation.html',
  styleUrl: './navigation.css',
})
export class Navigation implements OnInit {
  isLoggedIn = false;
  currentUser: any = null;

  constructor(
    private authService: AuthService,
    public router: Router
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isLoggedIn = !!user;
    });
  }

  navigateToHome() {
    this.router.navigate(['/home']);
  }

  navigateToExplore() {
    this.router.navigate(['/explore']);
  }

  navigateToCreatePin() {
    this.router.navigate(['/create-pin']);
  }

  navigateToCreateBoard() {
    this.router.navigate(['/create-board']);
  }

  navigateToProfile() {
    this.router.navigate(['/profile']);
  }

  navigateToPins() {
    this.router.navigate(['/pins']);
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.authService.clearCurrentUser();
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Logout error:', error);
        // Clear user data anyway
        this.authService.clearCurrentUser();
        this.router.navigate(['/login']);
      }
    });
  }
}
