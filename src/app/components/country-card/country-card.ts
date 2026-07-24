import { Component, input } from '@angular/core';
import { CountryModel } from '../../models/country.model';

@Component({
  selector: 'app-country-card',
  standalone: true,
  imports: [],
  templateUrl: './country-card.html',
  styleUrl: './country-card.css',
})
export class CountryCard {

  
  country = input.required<CountryModel>();

}
