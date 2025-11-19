import { Component, OnInit } from '@angular/core';
import { Navigation } from '../navigation/navigation';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-pins',
  imports: [
    CommonModule,
    Navigation,
    MatCardModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './pins.html',
  styleUrl: './pins.css',
})
export class Pins implements OnInit {
  pins: any[] = [];
  isLoading = false;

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

    this.loadPins();
  }

  loadPins() {
    this.isLoading = true;
    this.apiService.getPins().subscribe({
      next: (response) => {
        if (response.success) {
          this.pins = response.data?.pins || [];
        } else {
          this.pins = [];
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load pins:', error);
        this.pins = [];
        this.isLoading = false;
      }
    });
  }

  onPinClick(pin: any) {
    const pinId = pin._id || pin.id;
    this.router.navigate(['/pin', pinId]);
  }

  onSavePin(pin: any) {
    const pinId = pin._id || pin.id;
    this.apiService.likePin(pinId).subscribe({
      next: (response) => {
        if (response.success) {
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
