import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';

export interface Book {
  id?: number;
  title: string;
  author: string;
  isbn?: string;
  publicationDate?: string;
  createdAt?: string;
  genre?: string;
  price?: number;
  year?: number;
}

export interface PagedResponse<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface BookQueryParams {
  title?: string;
  author?: string;
  pageNumber?: number;
  pageSize?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AppServiceService {
  private apiUrl = 'http://localhost:5000/api/books';

  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  constructor(private http: HttpClient) { }

  /**
   * Get all books with optional filtering and pagination
   */
  getAllBooks(params?: BookQueryParams): Observable<Book[]> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.title) {
        httpParams = httpParams.set('title', params.title);
      }
      if (params.author) {
        httpParams = httpParams.set('author', params.author);
      }
      if (params.pageNumber) {
        httpParams = httpParams.set('pageNumber', params.pageNumber.toString());
      }
      if (params.pageSize) {
        httpParams = httpParams.set('pageSize', params.pageSize.toString());
      }
    }

    return this.http.get<Book[]>(this.apiUrl, { params: httpParams })
      .pipe(
        retry(2),
        catchError(this.handleError)
      );
  }

  /**
   * Get a single book by ID
   */
  getBookById(id: number): Observable<Book> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<Book>(url)
      .pipe(
        retry(2),
        catchError(this.handleError)
      );
  }

  /**
   * Create a new book
   */
  createBook(book: Book): Observable<Book> {
    return this.http.post<Book>(this.apiUrl, book, this.httpOptions)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Update an existing book
   */
  updateBook(id: number, book: Book): Observable<Book> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.put<Book>(url, book, this.httpOptions)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Delete a book
   */
  deleteBook(id: number): Observable<void> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.delete<void>(url)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Search books by title
   */
  searchBooksByTitle(title: string, pageNumber: number = 1, pageSize: number = 10): Observable<Book[]> {
    return this.getAllBooks({ title, pageNumber, pageSize });
  }

  /**
   * Search books by author
   */
  searchBooksByAuthor(author: string, pageNumber: number = 1, pageSize: number = 10): Observable<Book[]> {
    return this.getAllBooks({ author, pageNumber, pageSize });
  }

  /**
   * Get books with pagination only
   */
  getBooksPaginated(pageNumber: number = 1, pageSize: number = 10): Observable<Book[]> {
    return this.getAllBooks({ pageNumber, pageSize });
  }

  /**
   * Error handler
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unknown error occurred!';

    if (error.error instanceof ErrorEvent) {
      // Client-side or network error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Backend error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;

      // Handle specific status codes
      switch (error.status) {
        case 400:
          errorMessage = 'Bad Request: Please check your input';
          break;
        case 401:
          errorMessage = 'Unauthorized: Please login';
          break;
        case 403:
          errorMessage = 'Forbidden: You do not have permission';
          break;
        case 404:
          errorMessage = 'Not Found: The requested resource does not exist';
          break;
        case 500:
          errorMessage = 'Internal Server Error: Please try again later';
          break;
      }
    }

    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
