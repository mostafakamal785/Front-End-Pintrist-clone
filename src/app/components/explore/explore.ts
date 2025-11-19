import { Component, OnInit } from '@angular/core';
import { Navigation } from '../navigation/navigation';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-explore',
  imports: [
    CommonModule,
    FormsModule,
    Navigation,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatMenuModule
  ],
  templateUrl: './explore.html',
  styleUrl: './explore.css',
})
export class Explore implements OnInit {
  pins: any[] = [];
  isLoading = false;
  isLoadingMore = false;
  searchQuery = '';
  selectedCategory = 'all';
  currentPage = 1;
  hasMorePages = true;
  categories: any[] = [];
  trendingCreators: any[] = [];

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // Explore page should work for both logged in and anonymous users
    this.loadExploreContent();
  }

  loadExploreContent(reset: boolean = true) {
    if (reset) {
      this.currentPage = 1;
      this.hasMorePages = true;
      this.pins = [];
    }

    this.isLoading = reset;
    this.isLoadingMore = !reset;

    const params: any = {
      page: this.currentPage,
      limit: 24 // Show more items per page
    };

    if (this.selectedCategory && this.selectedCategory !== 'all') {
      params.category = this.selectedCategory;
    }

    if (this.searchQuery.trim()) {
      params.search = this.searchQuery.trim();
    }

    console.log('Loading explore content with params:', params);
    this.apiService.getPins(params).subscribe({
      next: (response) => {
        console.log('Explore API response:', response);
        if (response.success && response.data) {
          const newPins = response.data.pins || [];
          if (reset) {
            this.pins = newPins;
          } else {
            this.pins = [...this.pins, ...newPins];
          }

          // Check if there are more pages
          const pagination = response.data.pagination;
          this.hasMorePages = pagination && pagination.current < pagination.pages;

          console.log('Loaded pins:', this.pins.length, 'Has more:', this.hasMorePages);
        } else {
          if (reset) {
            this.pins = [];
          }
          this.hasMorePages = false;
          console.log('No pins in response');
        }
        this.isLoading = false;
        this.isLoadingMore = false;
      },
      error: (error) => {
        console.error('Failed to load explore content:', error);
        if (reset) {
          this.pins = [];
        }
        this.hasMorePages = false;
        this.isLoading = false;
        this.isLoadingMore = false;
      }
    });
  }

  loadMorePins() {
    if (this.hasMorePages && !this.isLoadingMore) {
      this.currentPage++;
      this.loadExploreContent(false);
    }
  }

  onSearch() {
    // Trigger search when user presses enter or clicks search
    this.loadExploreContent();
  }

  selectCategory(categoryId: string) {
    this.selectedCategory = categoryId;
    // Clear search when changing category
    this.searchQuery = '';
    // Filter pins by category
    this.loadExploreContent();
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
