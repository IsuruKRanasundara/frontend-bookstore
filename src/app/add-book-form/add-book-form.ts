import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppServiceService, Book } from '../app-service.service';

@Component({
  selector: 'app-add-book-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-book-form.html',
  styleUrl: './add-book-form.css',
})
export class AddBookForm implements OnInit {
  bookForm!: FormGroup;
  isEditMode = false;
  bookId: number | null = null;
  loading = false;
  submitting = false;
  error: string | null = null;
  successMessage: string | null = null;

  // Genre options
  genres = [
    'Fiction',
    'Non-Fiction',
    'Mystery',
    'Romance',
    'Thriller',
    'Science Fiction',
    'Fantasy',
    'Biography',
    'History',
    'Self-Help',
    'Business',
    'Other'
  ];

  constructor(
    private fb: FormBuilder,
    private bookService: AppServiceService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.bookId = parseInt(id, 10);
        this.loadBookForEdit();
      }
    });
  }

  initializeForm(): void {
    this.bookForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(255)]],
      author: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(255)]],
      isbn: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(255)]],
      
    });
  }

  loadBookForEdit(): void {
    if (!this.bookId) return;

    this.loading = true;
    this.error = null;
    this.bookService.getBookById(this.bookId).subscribe({
      next: (book:any) => {
        this.bookForm.patchValue({
          title: book.data.title,
          author: book.data.author,
          isbn: book.data.isbn,
          
          
        });
        this.loading = false;
      },
      error: (error: any) => {
        this.error = 'Failed to load book: ' + (error?.message ?? String(error));
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (!this.bookForm.valid) {
      this.error = 'Please fill in all required fields correctly';
      return;
    }

    this.submitting = true;
    this.error = null;
    this.successMessage = null;

    const bookData: Book = this.bookForm.value;

    const operation$ = this.isEditMode && this.bookId
      ? this.bookService.updateBook(this.bookId, bookData)
      : this.bookService.createBook(bookData);

    operation$.subscribe({
      next: (response: Book) => {
        this.successMessage = this.isEditMode ? 'Book updated successfully!' : 'Book added successfully!';
        this.submitting = false;
        setTimeout(() => {
          this.router.navigate(['/books']);
        }, 1500);
      },
      error: (error: any) => {
        this.error = 'Failed to save book: ' + (error?.message ?? String(error));
        this.submitting = false;
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/books']);
  }

  // Helper methods for template
  get titleControl() {
    return this.bookForm.get('title');
  }
  get isbnControl() {
    return this.bookForm.get('isbn');
  }

  get authorControl() {
    return this.bookForm.get('author');
  }

  
}
