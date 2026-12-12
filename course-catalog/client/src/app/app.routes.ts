import { Routes } from '@angular/router';
import { CourseList } from './courses/course-list';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'courses' },
  { path: 'courses', component: CourseList, title: 'Courses | Course Catalog' },
  { path: '**', redirectTo: 'courses' },
];
