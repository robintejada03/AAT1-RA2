import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CountryService } from '../../services/country.service';
import { CountryModel } from '../../models/country.model';

@Component({
  selector: 'app-country-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './country-detail.html',
  styleUrl: './country-detail.css'
})
export class CountryDetail implements OnInit {

  country: CountryModel | null = null;
  countryCode: string = '';
  loading: boolean = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private countryService: CountryService
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.countryCode = params.get('cca3') || params.get('alpha3') || params.get('id') || params.get('code') || '';

      if (this.countryCode) {
        this.loadCountryDetails(this.countryCode);
      } else {
        this.error = 'No se especificó un parámetro válido en la URL.';
        this.loading = false;
      }
    });
  }

  loadCountryDetails(alpha3: string): void {
    this.loading = true;
    this.error = null;

    // Usa el service (con caché): no gasta una petición nueva si
    // getAllCountries() ya se cargó antes en el listado.
    this.countryService.getByCode(alpha3).subscribe({
      next: (country) => {
        if (country) {
          this.country = country;
        } else {
          this.error = `No se encontraron datos para "${alpha3}".`;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error al conectar con la API de países:', err);
        this.error = err?.message || `No se pudo obtener la información de "${alpha3}".`;
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/countries']);
  }

  getGoogleMapsUrl(): string {
    const name = this.getCommonName();
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
  }

  getCommonName(): string {
    return this.country?.names?.common || this.countryCode;
  }

  getOfficialName(): string {
    return this.country?.names?.official || 'No disponible';
  }

  getCapital(): string {
    if (Array.isArray(this.country?.capitals) && this.country.capitals.length > 0) {
      return this.country.capitals[0].name || 'No disponible';
    }
    return 'No disponible';
  }

  getFlagUrl(): string | null {
    return this.country?.flag?.url_svg || this.country?.flag?.url_png || null;
  }

  getCoatOfArms(): string | null {
    // La API v5 no siempre expone coat of arms en el modelo actual;
    // si el equipo agrega ese campo al modelo, se puede leer aquí.
    return null;
  }

  formatPopulation(pop?: number): string {
    return pop ? pop.toLocaleString() : 'No disponible';
  }

  formatArea(area?: { kilometers: number }): string {
    return area?.kilometers ? `${area.kilometers.toLocaleString()} km²` : 'No disponible';
  }

  getLanguages(): string {
    if (!this.country?.languages?.length) return 'No disponible';
    return this.country.languages.map(l => l.name).join(', ');
  }

  getCurrencies(): string {
    if (!this.country?.currencies?.length) return 'No disponible';
    return this.country.currencies.map(c => `${c.name} (${c.symbol})`).join(', ');
  }

  getTimezones(): string {
    return this.country?.timezones?.length ? this.country.timezones.join(', ') : 'No disponible';
  }

  getBorders(): string | null {
    return this.country?.borders?.length ? this.country.borders.join(', ') : null;
  }
}