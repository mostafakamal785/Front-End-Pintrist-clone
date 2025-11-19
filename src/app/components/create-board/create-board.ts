import { Component, OnInit } from '@angular/core';
import { Navigation } from '../navigation/navigation';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-create-board',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    Navigation,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatChipsModule
  ],
  templateUrl: './create-board.html',
  styleUrl: './create-board.css',
})
export class CreateBoard implements OnInit {
  boardForm: FormGroup;
  selectedCoverFile: File | null = null;
  coverPreview: string | null = null;
  isDragging = false;
  isUploading = false;
  tags: string[] = [];
  selectedPins: any[] = [];
  availablePins: any[] = [];

  categories = [
    'Art & Design',
    'Food & Drink',
    'Home & Garden',
    'Fashion',
    'Photography',
    'Travel',
    'Technology',
    'DIY & Crafts',
    'Music'
  ];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private authService: AuthService,
    public router: Router
  ) {
    this.boardForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(200)]],
      category: [''],
      isPrivate: [false],
      allowCollaborators: [false]
    });
  }

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    // Load user's pins for selection
    this.loadUserPins();
  }

  loadUserPins() {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && currentUser._id) {
      this.apiService.getUserPins(currentUser._id).subscribe({
        next: (response) => {
          if (response.success) {
            this.availablePins = response.data.map((pin: any) => ({
              ...pin,
              selected: false
            })) || [];
          }
        },
        error: (error) => {
          console.error('Failed to load user pins:', error);
          // Fallback to mock pins
          this.availablePins = [
            { _id: '1', title: 'Beautiful Sunset', image: 'https://picsum.photos/200/300?random=1', selected: false },
            { _id: '2', title: 'City Lights', image: 'https://picsum.photos/200/300?random=2', selected: false },
            { _id: '3', title: 'Mountain View', image: 'https://picsum.photos/200/300?random=3', selected: false },
            { _id: '4', title: 'Ocean Waves', image: 'https://picsum.photos/200/300?random=4', selected: false },
            { _id: '5', title: 'Forest Path', image: 'https://picsum.photos/200/300?random=5', selected: false },
            { _id: '6', title: 'Desert Landscape', image: 'https://picsum.photos/200/300?random=6', selected: false }
          ];
        }
      });
    }
  }

  onCoverDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onCoverDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onCoverDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleCoverFile(files[0]);
    }
  }

  onCoverFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.handleCoverFile(file);
    }
  }

  handleCoverFile(file: File) {
    if (this.validateImageFile(file)) {
      this.selectedCoverFile = file;
      this.createCoverPreview(file);
    }
  }

  validateImageFile(file: File): boolean {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedTypes.includes(file.type)) {
      alert('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
      return false;
    }

    if (file.size > maxSize) {
      alert('File size must be less than 5MB');
      return false;
    }

    return true;
  }

  createCoverPreview(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.coverPreview = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeCover() {
    this.selectedCoverFile = null;
    this.coverPreview = null;
  }

  addTag(tag: string) {
    if (tag && !this.tags.includes(tag) && this.tags.length < 10) {
      this.tags.push(tag);
    }
  }

  removeTag(tag: string) {
    this.tags = this.tags.filter(t => t !== tag);
  }

  togglePinSelection(pin: any) {
    pin.selected = !pin.selected;
    if (pin.selected) {
      this.selectedPins.push(pin);
    } else {
      this.selectedPins = this.selectedPins.filter(p => p._id !== pin._id);
    }
  }

  removeSelectedPin(pin: any) {
    pin.selected = false;
    this.selectedPins = this.selectedPins.filter(p => p._id !== pin._id);
  }

  onSubmit() {
    if (this.boardForm.valid) {
      this.isUploading = true;

      const boardData = {
        name: this.boardForm.get('name')?.value,
        description: this.boardForm.get('description')?.value || '',
        category: this.boardForm.get('category')?.value || '',
        isPrivate: this.boardForm.get('isPrivate')?.value || false,
        allowCollaborators: this.boardForm.get('allowCollaborators')?.value || false,
        tags: this.tags,
        pinIds: this.selectedPins.map(p => p._id)
      };

      this.apiService.createBoard(boardData).subscribe({
        next: (response) => {
          if (response.success) {
            alert('Board created successfully!');
            this.router.navigate(['/profile']);
          } else {
            alert('Failed to create board: ' + (response.message || 'Unknown error'));
          }
          this.isUploading = false;
        },
        error: (error) => {
          console.error('Error creating board:', error);
          alert('Failed to create board. Please try again.');
          this.isUploading = false;
        }
      });
    }
  }
}
