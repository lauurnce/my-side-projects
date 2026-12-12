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
import { CourseService } from './course-service';
import { titleMaxLength, validateTitle } from './course-title';

type FormStatus = 'ready' | 'loading' | 'missing' | 'unavailable';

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

  protected readonly titleMaxLength = titleMaxLength;
  protected readonly form = inject(NonNullableFormBuilder).group({
    title: ['', validateTitle],
    description: [''],
  });

  protected readonly status = signal<FormStatus>('ready');
  protected readonly saving = signal(false);
  protected readonly submitted = signal(false);
  protected readonly saveFailed = signal(false);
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

    this.status.set('loading');
    this.courseService
      .getById(Number(id))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (course) => {
          this.form.setValue({ title: course.title, description: course.description ?? '' });
          this.status.set('ready');
        },
        error: (error: HttpErrorResponse) => this.status.set(this.statusAfterFailedLoad(error)),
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
    this.saveFailed.set(false);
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
    if (error.status === HttpStatusCode.NotFound) {
      this.status.set('missing');
      return;
    }

    const titleMessage = serverTitleMessage(error);
    if (titleMessage === null) {
      this.saveFailed.set(true);
      return;
    }

    this.form.controls.title.setErrors({ message: titleMessage });
  }

  private statusAfterFailedLoad(error: HttpErrorResponse): FormStatus {
    return error.status === HttpStatusCode.NotFound ? 'missing' : 'unavailable';
  }
}

function serverTitleMessage(error: HttpErrorResponse): string | null {
  const problem = error.error as { errors?: { title?: unknown } } | null;
  const messages = problem?.errors?.title;
  if (!Array.isArray(messages)) {
    return null;
  }

  const first: unknown = messages[0];
  return typeof first === 'string' ? first : null;
}
