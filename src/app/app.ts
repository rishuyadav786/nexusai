import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/theme/theme.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  // Instantiating the service here applies the persisted theme/accent to the
  // document as early as possible in the app lifecycle.
  private readonly theme = inject(ThemeService);
}
