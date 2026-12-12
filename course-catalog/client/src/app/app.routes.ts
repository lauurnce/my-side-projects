import { Routes } from '@angular/router';
import { CourseForm } from './courses/course-form';
import { CourseList } from './courses/course-list';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'courses' },
  { path: 'courses', component: CourseList, title: 'Courses | Course Catalog' },
  { path: 'courses/new', component: CourseForm, title: 'Add course | Course Catalog' },
  { path: 'courses/:id/edit', component: CourseForm, title: 'Edit course | Course Catalog' },
  { path: '**', redirectTo: 'courses' },
];
