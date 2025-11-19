import { Component, OnInit } from '@angular/core';
import { Navigation } from '../navigation/navigation';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-pin-details',
  imports: [
    CommonModule,
    FormsModule,
    Navigation,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDialogModule
  ],
  templateUrl: './pin-details.html',
  styleUrl: './pin-details.css',
})
export class PinDetails implements OnInit {
  pin: any = null;
  relatedPins: any[] = [];
  comments: any[] = [];
  isLoading = false;
  isSaved = false;
  pinId: string = '';
  newComment = '';
  currentUser: any = null;

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.pinId = this.route.snapshot.paramMap.get('id') || '';
    if (this.pinId) {
      this.loadPinDetails();
    } else {
      this.router.navigate(['/home']);
    }
  }

  loadPinDetails() {
    this.isLoading = true;

    // Load pin details from API
    this.apiService.getPin(this.pinId).subscribe({
      next: (response) => {
        if (response.success) {
          this.pin = response.data;
          this.loadRelatedPins();
          this.loadComments();
        } else {
          // Fallback to mock data if API fails
          this.loadMockData();
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load pin details:', error);
        // Fallback to mock data
        this.loadMockData();
        this.isLoading = false;
      }
    });
  }

  private loadRelatedPins() {
    // Load related pins based on category or tags
    this.apiService.getPins().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Filter out current pin and take first 6
          this.relatedPins = response.data
            .filter((pin: any) => pin._id !== this.pinId)
            .slice(0, 6)
            .map((pin: any) => ({
              id: pin._id,
              title: pin.title,
              image: pin.image,
              author: pin.author
            }));
        }
      },
      error: (error) => {
        console.error('Failed to load related pins:', error);
      }
    });
  }

  private loadComments() {
    this.apiService.getComments(this.pinId).subscribe({
      next: (response) => {
        if (response.success) {
          this.comments = response.data || [];
        }
      },
      error: (error) => {
        console.error('Failed to load comments:', error);
      }
    });
  }

  private loadMockData() {
    this.pin = {
      id: this.pinId,
      title: 'Beautiful Landscape Photography',
      description: 'A stunning landscape captured during golden hour in the mountains. The perfect blend of nature\'s beauty and photographic artistry.',
      image: `https://picsum.photos/800/1200?random=${this.pinId}`,
      author: {
        id: '1',
        name: 'Nature Photographer',
        username: 'naturephotog',
        avatar: 'https://picsum.photos/100/100?random=100',
        isFollowing: false
      },
      stats: {
        saves: 1247,
        views: 15432,
        shares: 89,
        comments: 23
      },
      tags: ['landscape', 'photography', 'nature', 'mountains', 'golden-hour'],
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      link: 'https://example.com'
    };

    // Generate related pins
    this.relatedPins = [];
    for (let i = 1; i <= 6; i++) {
      this.relatedPins.push({
        id: (parseInt(this.pinId) + i).toString(),
        title: `Related Image ${i}`,
        image: `https://picsum.photos/300/400?random=${parseInt(this.pinId) + i + 100}`,
        author: {
          name: `Creator ${i}`,
          avatar: `https://picsum.photos/40/40?random=${i + 200}`
        }
      });
    }
  }

  toggleSave() {
    if (!this.pin) return;

    const pinId = this.pin._id || this.pin.id;
    const wasSaved = this.isSaved;

    // Optimistic update
    this.isSaved = !this.isSaved;

    const apiCall = this.isSaved ?
      this.apiService.likePin(pinId) :
      this.apiService.unlikePin(pinId);

    apiCall.subscribe({
      next: (response) => {
        if (response.success) {
          // Update stats if available
          if (this.pin.stats) {
            this.pin.stats.saves += this.isSaved ? 1 : -1;
          }
        } else {
          // Revert on failure
          this.isSaved = wasSaved;
        }
      },
      error: (error) => {
        console.error('Error toggling save:', error);
        // Revert on error
        this.isSaved = wasSaved;
        alert('Failed to update save status. Please try again.');
      }
    });
  }

  toggleFollow() {
    if (!this.pin || !this.pin.author) return;

    const userId = this.pin.author._id || this.pin.author.id;
    const wasFollowing = this.pin.author.isFollowing;

    // Optimistic update
    this.pin.author.isFollowing = !this.pin.author.isFollowing;

    const apiCall = this.pin.author.isFollowing ?
      this.apiService.followUser(userId) :
      this.apiService.unfollowUser(userId);

    apiCall.subscribe({
      next: (response) => {
        if (!response.success) {
          // Revert on failure
          this.pin.author.isFollowing = wasFollowing;
        }
      },
      error: (error) => {
        console.error('Error toggling follow:', error);
        // Revert on error
        this.pin.author.isFollowing = wasFollowing;
        alert('Failed to update follow status. Please try again.');
      }
    });
  }

  addComment() {
    if (!this.newComment.trim()) return;

    const commentData = {
      text: this.newComment.trim()
    };

    this.apiService.addComment(this.pinId, commentData).subscribe({
      next: (response) => {
        if (response.success) {
          this.comments.unshift(response.data);
          this.newComment = '';
          // Update comment count
          if (this.pin.stats) {
            this.pin.stats.comments += 1;
          }
        }
      },
      error: (error) => {
        console.error('Error adding comment:', error);
        alert('Failed to add comment. Please try again.');
      }
    });
  }

  sharePin() {
    // Implement share functionality
    if (navigator.share) {
      navigator.share({
        title: this.pin.title,
        text: this.pin.description,
        url: window.location.href
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  }

  reportPin() {
    // Implement report functionality
    alert('Report functionality would be implemented here');
  }

  onRelatedPinClick(pin: any) {
    this.router.navigate(['/pin', pin.id]);
  }

  goBack() {
    this.router.navigate(['/home']);
  }
}
