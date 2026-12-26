import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-profile-json',
  standalone: true,
  templateUrl: './profile-json.component.html',
  styleUrl: './profile-json.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileJsonComponent {
  readonly fileName = input.required<string>();
  readonly fields = input.required<Record<string, string | string[]>>();

  readonly tokens = computed(() => {
    const json = JSON.stringify(this.fields(), null, 2);
    // Keep quoted strings intact, including escapes, and preserve the text between them.
    const parts = json.split(/("(?:[^"\\]|\\.)*")/);
    return parts.map((text, index) => {
      if (index % 2 === 0) return { text, kind: null };
      return { text, kind: parts[index + 1].startsWith(':') ? 'key' : 'string' };
    });
  });
}
