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
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-create-pin',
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
    MatChipsModule
  ],
  templateUrl: './create-pin.html',
  styleUrl: './create-pin.css',
})
export class CreatePin implements OnInit {
  pinForm: FormGroup;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  isDragging = false;
  isUploading = false;
  tags: string[] = [];

  boards: any[] = [];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private authService: AuthService,
    public router: Router
  ) {
    this.pinForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(500)]],
      link: [''],
      boardId: ['', Validators.required],
      altText: ['']
    });
  }

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    // Load user boards
    this.loadUserBoards();
  }

  loadUserBoards() {
    this.apiService.getBoards().subscribe({
      next: (response) => {
        if (response.success) {
          this.boards = response.data || [];
        }
      },
      error: (error) => {
        console.error('Failed to load user boards:', error);
        // Fallback to mock boards
        this.boards = [
          { _id: '1', name: 'My Inspiration', pinsCount: 45 },
          { _id: '2', name: 'Design Ideas', pinsCount: 23 },
          { _id: '3', name: 'Home Decor', pinsCount: 67 },
          { _id: '4', name: 'Recipes', pinsCount: 34 }
        ];
      }
    });
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.handleFile(file);
    }
  }

  handleFile(file: File) {
    if (this.validateFile(file)) {
      this.selectedFile = file;
      this.createImagePreview(file);
      // Auto-generate title from filename if empty
      if (!this.pinForm.get('title')?.value) {
        const title = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
        this.pinForm.patchValue({ title: this.capitalizeFirstLetter(title) });
      }
    }
  }

  validateFile(file: File): boolean {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!allowedTypes.includes(file.type)) {
      alert('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
      return false;
    }

    if (file.size > maxSize) {
      alert('File size must be less than 10MB');
      return false;
    }

    return true;
  }

  createImagePreview(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.imagePreview = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  removeImage() {
    this.selectedFile = null;
    this.imagePreview = null;
  }

  addTag(tag: string) {
    if (tag && !this.tags.includes(tag) && this.tags.length < 10) {
      this.tags.push(tag);
    }
  }

  removeTag(tag: string) {
    this.tags = this.tags.filter(t => t !== tag);
  }

  onSubmit() {
    if (this.pinForm.valid && this.selectedFile) {
      this.isUploading = true;

      const formData = new FormData();
      formData.append('image', this.selectedFile);
      formData.append('title', this.pinForm.get('title')?.value);
      formData.append('description', this.pinForm.get('description')?.value || '');
      formData.append('link', this.pinForm.get('link')?.value || '');
      formData.append('boardId', this.pinForm.get('boardId')?.value);
      formData.append('altText', this.pinForm.get('altText')?.value || '');
      formData.append('tags', JSON.stringify(this.tags));

      this.apiService.createPin(formData).subscribe({
        next: (response) => {
          if (response.success) {
            alert('Pin created successfully!');
            this.router.navigate(['/home']);
          } else {
            alert('Failed to create pin: ' + (response.message || 'Unknown error'));
          }
          this.isUploading = false;
        },
        error: (error) => {
          console.error('Error creating pin:', error);
          alert('Failed to create pin. Please try again.');
          this.isUploading = false;
        }
      });
    }
  }

  private capitalizeFirstLetter(string: string): string {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }
}
