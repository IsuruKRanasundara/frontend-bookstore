import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Book as ApiBook } from '../app-service.service';

@Component({
  selector: 'app-book-template',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './book-template.html',
  styleUrls: ['./book-template.css'],
})
export class BookTemplate {
  @Input({ required: true }) book!: ApiBook;
  @Input() showActions = true;
  @Output() deleteBook = new EventEmitter<number>();

  getDefaultCover(): string {
    return 'assets/images/book-placeholder.png';
  }

  // Extract year from publicationDate
  getPublicationYear(): number | string | undefined {
    if (this.book.year) {
      return this.book.year;
    }
    if (this.book.publicationDate) {
      const date = new Date(this.book.publicationDate);
      if (!isNaN(date.getTime())) {
        return date.getFullYear();
      }
    }
    return undefined;
  }

  // Format created date for display
  getCreatedDate(): string | undefined {
    if (!this.book.createdAt) return undefined;
    const date = new Date(this.book.createdAt);
    if (isNaN(date.getTime())) return undefined;
    return date.toLocaleDateString();
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = this.getDefaultCover();
  }
}
