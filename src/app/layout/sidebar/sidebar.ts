import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LayoutService } from '../../core/layout/layout.service';
import { NAV_GROUPS } from '../../core/layout/nav-items';
import { Icon } from '../../shared/ui/icon/icon';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, Icon],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  readonly layout = inject(LayoutService);
  readonly groups = NAV_GROUPS;
}
