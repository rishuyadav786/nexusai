import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { LayoutService } from '../../core/layout/layout.service';
import { NAV_GROUPS } from '../../core/layout/nav-items';
import { Avatar } from '../../shared/ui/avatar/avatar';
import { Icon } from '../../shared/ui/icon/icon';

@Component({
  selector: 'app-mobile-drawer',
  imports: [RouterLink, RouterLinkActive, Icon, Avatar],
  templateUrl: './mobile-drawer.html',
  styleUrl: './mobile-drawer.scss',
})
export class MobileDrawer {
  readonly layout = inject(LayoutService);
  readonly auth = inject(AuthService);
  readonly groups = NAV_GROUPS;
}
