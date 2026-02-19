import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AppServiceService, Book, PagedResponse } from '../app-service.service';


@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './book-list.html',
  styleUrls: ['./book-list.css'],
})
export class BookList implements OnInit {
  books: Book[] = [];
  loading = false;
  error: string | null = null;

  // Pagination
  currentPage = 1;
  pageSize = 12;
  totalPages = 0;
  totalCount = 0;

  // Search filters
  searchTitle = '';
  searchAuthor = '';

  constructor(private bookService: AppServiceService) {}

  // Reference used by the template to invoke delete — helps the analyzer detect usage
  onDeleteBookRef = (id: number) => this.onDeleteBook(id);

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.loading = true;
    this.error = null;

    this.bookService.getAllBooks({
      title: this.searchTitle || undefined,
      author: this.searchAuthor || undefined,
      pageNumber: this.currentPage,
      pageSize: this.pageSize
    }).subscribe({
      next: (response: any) => {
        // Support both paged responses and raw arrays from the API
        if (Array.isArray(response)) {
          debugger
          this.books = response; // Try to use .data if available, otherwise use the array directly
          this.totalCount = this.books.length;
          this.totalPages = Math.max(1, Math.ceil(this.totalCount / this.pageSize));
          this.currentPage = 1;
        } else if (response && Array.isArray(response.items)) {
          debugger
          const paged = response.data;
          this.books = paged.items;
          this.totalPages = paged.totalPages;
          this.totalCount = paged.totalCount;
          this.currentPage = paged.pageNumber;
        } else {
          debugger
          // Fallback: try to interpret single object as one book
          if (response && typeof response === 'object') {
            this.books = response.data ;
            this.totalCount = 1;
            this.totalPages = 1;
            this.currentPage = 1;
          } else {
            this.books = [];
            this.totalCount = 0;
            this.totalPages = 0;
          }
        }
        this.loading = false;
      },
      error: (error: any) => {
        this.error = error?.message ?? String(error);
        this.loading = false;
        console.error('Error loading books:', error);
      }
    });
  }

  onSearch(): void {
    this.currentPage = 1;
    this.loadBooks();
  }

  clearSearch(): void {
    this.searchTitle = '';
    this.searchAuthor = '';
    this.currentPage = 1;
    this.loadBooks();
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadBooks();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  onDeleteBook(id: number): void {
    if (confirm('Are you sure you want to delete this book?')) {
      this.bookService.deleteBook(id).subscribe({
        next: () => {
          this.loadBooks();
        },
        error: (error: any) => {
          console.error('Error deleting book:', error);
          alert('Failed to delete book: ' + (error?.message ?? String(error)));
        }
      });
    }
  }

  getPaginationNumbers(): number[] {
    const maxPages = 5;
    const pages: number[] = [];
    let startPage = Math.max(1, this.currentPage - Math.floor(maxPages / 2));
    let endPage = Math.min(this.totalPages, startPage + maxPages - 1);

    if (endPage - startPage < maxPages - 1) {
      startPage = Math.max(1, endPage - maxPages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }
}
