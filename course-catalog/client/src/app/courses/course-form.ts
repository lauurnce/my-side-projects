import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { CourseRequest } from './course';
import {
  courseErrorMessage,
  missingCourseMessage,
  titleValidationMessage,
} from './course-error-message';
import { CourseService } from './course-service';
import { titleMaximumLength, validateTitle } from './course-title';

const courseIdPattern = /^[1-9]\d*$/;

@Component({
  selector: 'app-course-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './course-form.html',
  styleUrl: './course-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CourseForm implements OnInit {
  private readonly courseService = inject(CourseService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly id = input<string>();

  protected readonly titleMaximumLength = titleMaximumLength;
  protected readonly form = inject(NonNullableFormBuilder).group({
    title: ['', validateTitle],
    description: [''],
  });

  protected readonly loading = signal(false);
  protected readonly fatalError = signal<string | null>(null);
  protected readonly saving = signal(false);
  private readonly submitted = signal(false);
  protected readonly saveError = signal<string | null>(null);
  protected readonly heading = computed(() =>
    this.id() === undefined ? 'Add course' : 'Edit course',
  );

  private readonly title = toSignal(this.form.controls.title.valueChanges, { initialValue: '' });
  protected readonly titleLength = computed(() => this.title().trim().length);

  ngOnInit(): void {
    const id = this.id();
    if (id === undefined) {
      return;
    }

    if (!courseIdPattern.test(id)) {
      this.fatalError.set(missingCourseMessage);
      return;
    }

    this.loading.set(true);
    this.courseService
      .getById(Number(id))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (course) => {
          this.form.setValue({ title: course.title, description: course.description ?? '' });
          this.loading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.loading.set(false);
          this.fatalError.set(courseErrorMessage(error));
        },
      });
  }

  protected titleError(): string | null {
    const title = this.form.controls.title;
    const isShown = title.touched || this.submitted();
    const message: unknown = isShown ? title.errors?.['message'] : null;
    return typeof message === 'string' ? message : null;
  }

  protected save(): void {
    this.submitted.set(true);
    if (this.form.invalid || this.saving()) {
      return;
    }

    this.saving.set(true);
    this.saveError.set(null);
    this.sendCourse()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.router.navigate(['/courses']),
        error: (error: HttpErrorResponse) => this.showSaveError(error),
      });
  }

  private sendCourse(): Observable<unknown> {
    const { title, description } = this.form.getRawValue();
    const request: CourseRequest = {
      title: title.trim(),
      description: description.trim() || null,
    };
    const id = this.id();
    return id === undefined
      ? this.courseService.create(request)
      : this.courseService.update(Number(id), request);
  }

  private showSaveError(error: HttpErrorResponse): void {
    this.saving.set(false);
    const message = courseErrorMessage(error);
    if (error.status === HttpStatusCode.NotFound) {
      this.fatalError.set(message);
      return;
    }

    const titleMessage = titleValidationMessage(error);
    if (error.status === HttpStatusCode.BadRequest && titleMessage !== null) {
      this.form.controls.title.setErrors({ message: titleMessage });
      return;
    }

    this.saveError.set(message);
  }
}
