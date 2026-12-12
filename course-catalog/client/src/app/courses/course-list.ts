import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Course } from './course';
import { courseErrorMessage, unexpectedErrorMessage } from './course-error-message';
import { CourseService } from './course-service';

@Component({
  selector: 'app-course-list',
  imports: [RouterLink],
  templateUrl: './course-list.html',
  styleUrl: './course-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CourseList {
  private readonly courseService = inject(CourseService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');

  protected readonly courses = rxResource({
    stream: () => this.courseService.getAll(),
    defaultValue: [],
  });

  protected readonly loadError = computed(() => {
    const error = this.courses.error();
    return error instanceof HttpErrorResponse ? courseErrorMessage(error) : unexpectedErrorMessage;
  });

  private readonly deletedIds = signal<readonly number[]>([]);
  protected readonly visibleCourses = computed(() =>
    this.courses.value().filter(({ id }) => !this.deletedIds().includes(id)),
  );

  protected readonly deletingIds = signal<readonly number[]>([]);
  protected readonly deleteError = signal<string | null>(null);

  protected reload(): void {
    this.deleteError.set(null);
    this.courses.reload();
  }

  protected deleteCourse(course: Course): void {
    if (!window.confirm(`Delete "${course.title}"?`)) {
      return;
    }

    this.deleteError.set(null);
    this.deletingIds.update((ids) => [...ids, course.id]);
    this.courseService
      .remove(course.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.deletingIds.update((ids) => ids.filter((id) => id !== course.id))),
      )
      .subscribe({
        next: () => {
          this.deletedIds.update((ids) => [...ids, course.id]);
          this.heading().nativeElement.focus();
        },
        error: (error: HttpErrorResponse) => this.showDeleteError(error),
      });
  }

  private showDeleteError(error: HttpErrorResponse): void {
    this.deleteError.set(courseErrorMessage(error));
    if (error.status !== HttpStatusCode.NotFound) {
      return;
    }

    this.courses.reload();
    this.heading().nativeElement.focus();
  }
}
