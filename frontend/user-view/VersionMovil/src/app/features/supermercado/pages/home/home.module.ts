import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { HomePage } from './home.page';

import { HomePageRoutingModule } from './home-routing.module';
import { SharedComponentsModule } from '../../components/shared-components.module';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

//IMPORTS MARTIN
import { MotorComponent } from '../../components/motor/motor.component';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    HomePageRoutingModule,
    SharedComponentsModule,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],

  declarations: [
    HomePage,
    MotorComponent
  ]
})
export class HomePageModule {}
