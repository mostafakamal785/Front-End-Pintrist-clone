import { Component, OnInit } from '@angular/core';
import { Navigation } from '../navigation/navigation';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  imports: [
    CommonModule,
    Navigation,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatChipsModule
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  currentUser: any = null;
  userStats = {
    pins: 0,
    boards: 0,
    followers: 0,
    following: 0,
    totalViews: 0
  };

  userPins: any[] = [];
  userBoards: any[] = [];
  likedPins: any[] = [];
  followingUsers: any[] = [];

  isLoading = false;
  activeTab = 0;

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadUserData();
  }

  loadUserData() {
    this.isLoading = true;

    // Load user profile data with populated likedPins and following
    this.apiService.getProfile().subscribe({
      next: (response) => {
        if (response.success) {
          const userData = response.data;
          this.currentUser = userData.user;

          // Set user stats from real data
          this.userStats = {
            pins: this.calculateUserPins(userData.user.likedPins || []),
            boards: userData.user.boardsCount || 0,
            followers: userData.stats?.followersCount || userData.followers?.length || 0,
            following: userData.stats?.followingCount || userData.following?.length || 0,
            totalViews: userData.user.totalViews || 0
          };

          // Set following users from real data
          this.followingUsers = userData.following || [];

          // Set liked pins from real data
          this.likedPins = userData.user.likedPins || [];
        }
      },
      error: (error) => {
        console.error('Failed to load profile:', error);
        // Fallback to mock data
        this.loadMockData();
      }
    });

    // Load user pins using the specific user endpoint
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && currentUser._id) {
      this.apiService.getUserPins(currentUser._id).subscribe({
        next: (response) => {
          if (response.success) {
            this.userPins = response.data || [];
          }
        },
        error: (error) => {
          console.error('Failed to load user pins:', error);
        }
      });
    }

    // Load user boards
    this.apiService.getBoards().subscribe({
      next: (response) => {
        if (response.success) {
          this.userBoards = response.data || [];
          // Update boards count in stats
          this.userStats.boards = this.userBoards.length;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load user boards:', error);
        this.isLoading = false;
        // Fallback to mock data
        this.loadMockData();
      }
    });
  }

  private calculateUserPins(likedPins: any[]): number {
    // This is a simplified calculation - in a real app you'd track user's own pins separately
    // For now, we'll use the liked pins count as an approximation
    return likedPins.length;
  }

  private loadMockData() {
    this.userStats = {
      pins: 127,
      boards: 12,
      followers: 2450,
      following: 189,
      totalViews: 45600
    };

    this.userPins = this.generateMockPins(24);
    this.userBoards = this.generateMockBoards(8);
    this.likedPins = this.generateMockPins(16);
    this.followingUsers = this.generateMockUsers(12);
  }

  onTabChange(index: number) {
    this.activeTab = index;
  }

  editProfile() {
    // Navigate to edit profile page
    console.log('Edit profile clicked');
  }

  followUser() {
    // Follow/unfollow user logic
    console.log('Follow user clicked');
  }

  createBoard() {
    this.router.navigate(['/create-board']);
  }

  createPin() {
    this.router.navigate(['/create-pin']);
  }

  onPinClick(pin: any) {
    this.router.navigate(['/pin', pin.id]);
  }

  onBoardClick(board: any) {
    // Navigate to board detail
    console.log('Board clicked:', board);
  }

  private generateMockPins(count: number) {
    const pins = [];
    for (let i = 1; i <= count; i++) {
      pins.push({
        id: i.toString(),
        title: `My Creative Work ${i}`,
        image: `https://picsum.photos/300/400?random=${i + 200}`,
        views: Math.floor(Math.random() * 1000) + 100,
        saves: Math.floor(Math.random() * 500) + 50,
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
      });
    }
    return pins;
  }

  private generateMockBoards(count: number) {
    const boards = [];
    for (let i = 1; i <= count; i++) {
      boards.push({
        id: i.toString(),
        name: `Board ${i}`,
        description: `A collection of ${Math.floor(Math.random() * 50) + 10} amazing pins`,
        coverImage: `https://picsum.photos/300/200?random=${i + 300}`,
        pinsCount: Math.floor(Math.random() * 50) + 10,
        isPrivate: Math.random() > 0.7
      });
    }
    return boards;
  }

  private generateMockUsers(count: number) {
    const users = [];
    for (let i = 1; i <= count; i++) {
      users.push({
        id: i.toString(),
        name: `User ${i}`,
        username: `user${i}`,
        avatar: `https://picsum.photos/60/60?random=${i + 400}`,
        followers: Math.floor(Math.random() * 1000) + 50,
        isFollowing: Math.random() > 0.5
      });
    }
    return users;
  }
}
