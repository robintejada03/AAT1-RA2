import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { CountryCard } from '../../components/country-card/country-card';
import { CountryModel } from '../../models/country.model';
import { CountryService } from '../../services/country.service';


@Component({
  selector: 'app-countries',
  standalone: true,
  imports: [CommonModule, CountryCard],
  templateUrl: './countries.html',
  styleUrl: './countries.css',
})
export class Countries implements OnInit {

  countries: CountryModel[] = [];
  constructor(private countryService: CountryService){}

  ngOnInit(): void {
    this.countryService.getAllCountries().subscribe({
      next: (data) => {

        this.countries = data;
      },
      error: (err) => console.error(err)
    });
  }

}
