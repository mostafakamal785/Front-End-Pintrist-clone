import { Component, OnInit } from '@angular/core';
import { Navigation } from '../navigation/navigation';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [
    CommonModule,
    Navigation,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  pins: any[] = [];
  isLoading = false;
  trendingTopics: any[] = [];

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    public router: Router
  ) {}

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadFeed();
  }

  loadFeed() {
    this.isLoading = true;
    this.apiService.getFeed().subscribe({
      next: (response: any) => {
        if (response.success) {
          this.pins = response.data || [];
        }
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading feed:', error);
        this.isLoading = false;
      }
    });
  }

  loadMorePins() {
    // Load more pins logic
    console.log('Loading more pins...');
  }

  onPinClick(pin: any) {
    // Navigate to pin detail page
    const pinId = pin._id || pin.id;
    this.router.navigate(['/pin', pinId]);
  }

  onSavePin(pin: any) {
    // Save pin to user's board
    const pinId = pin._id || pin.id;
    this.apiService.likePin(pinId).subscribe({
      next: (response) => {
        if (response.success) {
          // Update pin stats if available
          pin.likes = (pin.likes || 0) + 1;
        }
      },
      error: (error) => {
        console.error('Error saving pin:', error);
      }
    });
  }

  trackByPinId(index: number, pin: any): string {
    return pin._id || pin.id;
  }
}
