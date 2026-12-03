import { Component, ViewEncapsulation } from '@angular/core';
import { SidebarComponent } from "../../commons/sidebar/sidebar.component";
import { RouterOutlet } from '@angular/router';


@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [SidebarComponent, RouterOutlet],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css', './admin-forms.css'],
  encapsulation: ViewEncapsulation.None
})
export class AdminLayoutComponent {

}
