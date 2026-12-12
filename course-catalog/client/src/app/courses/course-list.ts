import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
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

  protected readonly courses = rxResource({
    stream: () => this.courseService.getAll(),
    defaultValue: [],
  });
}
