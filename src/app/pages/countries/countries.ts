import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { CountryCard } from '../../components/country-card/country-card';
import { CountryModel } from '../../models/country.model';
import { CountryService } from '../../services/country.service';


@Component({
  selector: 'app-countries',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CountryCard
  ],
  templateUrl: './countries.html',
  styleUrl: './countries.css',
})

export class Countries implements OnInit {

  countries: CountryModel[] = [];
  filtroPaises: CountryModel[] = [];

  busquedaText: string = '';


  constructor(
    private countryService: CountryService
  ) {}


  ngOnInit(): void {

    this.countryService.getAllCountries()
      .subscribe({
        next: (response) => {

          this.countries = response ?? [];
          this.filtroPaises = this.countries;

        },
        error: (err) => {
          console.error('Error cargando países:', err);
        }
      });

  }


  filtrarPaises(): void {

    this.countryService
      .searchByName(this.busquedaText)
      .subscribe({
        next: (response) => {

          this.filtroPaises = response ?? [];

        },
        error: (err) => {
          console.error('Error buscando países:', err);
        }
      });

  }

}