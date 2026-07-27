import { Component, input } from '@angular/core';
import { CountryModel } from '../../models/country.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-country-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './country-card.html',
  styleUrl: './country-card.css',
})
export class CountryCard {

  
  country = input.required<CountryModel>();

}
