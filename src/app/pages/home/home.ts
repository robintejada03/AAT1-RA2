import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CountryService } from '../../services/country.service';
import { CountryModel } from '../../models/country.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit {

  countries: CountryModel[] = [];
  filteredCountries: CountryModel[] = [];

  searchText: string = '';
  selectedContinent: string = 'Todos';

  loading: boolean = true;
  errorMessage: string = '';

  // País seleccionado para el modal de detalles
  selectedCountry: CountryModel | null = null;

  constructor(private countryService: CountryService) {}

  ngOnInit(): void {
    this.loadCountries();
  }

  loadCountries(): void {

    this.loading = true;
    this.errorMessage = '';

    this.countryService.getAllCountries().subscribe({

      next: (response) => {
  this.countries = response ?? [];
  this.filteredCountries = [...this.countries];

        Promise.resolve().then(() => {
          this.loading = false;
        });

      },

      error: (err) => {

        console.error('Error cargando países:', err);
        this.errorMessage = 'No se pudieron cargar los países. Intenta de nuevo.';

        Promise.resolve().then(() => {
          this.loading = false;
        });

      }

    });

  }

  // ---------- BUSCADOR Y FILTROS ----------

  searchCountry(): void {
    this.applyFilters();
  }

  filterByContinent(continent: string): void {
    this.selectedContinent = continent;
    this.applyFilters();
  }

  showAllCountries(): void {
    this.searchText = '';
    this.selectedContinent = 'Todos';
    this.applyFilters();
  }

  private applyFilters(): void {

    let result = [...this.countries];

    // Filtro por continente
    if (this.selectedContinent !== 'Todos') {

      result = result.filter(country => {

        const region = country.continents?.[0] || '';

        if (this.selectedContinent === 'America') {
          return region.includes('America');
        }

        return region.toLowerCase() === this.selectedContinent.toLowerCase();

      });

    }

    // Filtro por texto de búsqueda
    const text = this.searchText.trim().toLowerCase();

    if (text !== '') {
      result = result.filter(country =>
        (country.names?.common || '').toLowerCase().includes(text)
      );
    }

    this.filteredCountries = result;

  }

  getCountriesCount(): number {
    return this.filteredCountries.length;
  }

  // ---------- MODAL DE DETALLES ----------

  viewDetails(country: CountryModel): void {
    this.selectedCountry = country;
  }

  closeDetails(): void {
    this.selectedCountry = null;
  }

  getLanguagesText(country: CountryModel): string {
    return (country.languages || []).map(l => l.name).join(', ') || 'No disponible';
  }

  getCurrenciesText(country: CountryModel): string {
    return (country.currencies || [])
      .map(c => `${c.name} (${c.symbol})`)
      .join(', ') || 'No disponible';
  }

}
