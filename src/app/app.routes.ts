import { Routes } from '@angular/router';
import {BookList} from './book-list/book-list';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/books',
    pathMatch: 'full'
  },
  {
    path: 'books',
    component: BookList,
    title: 'Book Collection'
  },
  {
    path: 'books/add',
    loadComponent: () => import('./add-book-form/add-book-form').then(m => m.AddBookForm),
    title: 'Add New Book'
  },
  {
    path: 'books/edit/:id',
    loadComponent: () => import('./add-book-form/add-book-form').then(m => m.AddBookForm),
    title: 'Edit Book'
  },

];
