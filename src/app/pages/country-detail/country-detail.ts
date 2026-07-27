import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-country-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './country-detail.html',
  styleUrl: './country-detail.css'
})
export class CountryDetail implements OnInit {

  country: any = null;
  countryCode: string = '';
  loading: boolean = true;
  error: string | null = null;

  private apiKey = 'rc_live_f6a6bfd5ce954c51804d9679f653794c';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.countryCode = params.get('cca3') || params.get('name') || params.get('id') || params.get('code') || '';

      if (this.countryCode) {
        this.loadCountryDetails(this.countryCode);
      } else {
        this.error = 'No se especificó un parámetro válido en la URL.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadCountryDetails(param: string): void {
    this.loading = true;
    this.error = null;

    const url = `https://api.restcountries.com/countries/v5?search=${encodeURIComponent(param)}`;

    this.http.get<any>(url, {
      headers: {
        Authorization: `Bearer ${this.apiKey}`
      }
    }).subscribe({
      next: (response) => {
        const objects = response?.data?.objects || (Array.isArray(response) ? response : response?.data);

        if (Array.isArray(objects) && objects.length > 0) {
          this.country = objects.find((c: any) =>
            c.names?.common?.toLowerCase() === param.toLowerCase() ||
            c.names?.official?.toLowerCase() === param.toLowerCase() ||
            c.codes?.alpha_3?.toLowerCase() === param.toLowerCase() ||
            c.codes?.alpha_2?.toLowerCase() === param.toLowerCase() ||
            c.cca3?.toLowerCase() === param.toLowerCase()
          ) || objects[0];

          console.log('País recibido y seleccionado:', this.country);
        } else {
          this.error = `No se encontraron datos para "${param}".`;
        }

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al conectar con la API de países:', err);
        this.error = `No se pudo obtener la información de "${param}".`;
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/countries']);
  }

  // Método auxiliar para generar el enlace seguro de Google Maps sin errores de TS
  getGoogleMapsUrl(): string {
    const name = this.getCommonName();
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
  }

  getCommonName(): string {
    return this.country?.names?.common || this.country?.name?.common || this.countryCode;
  }

  getOfficialName(): string {
    return this.country?.names?.official || this.country?.name?.official || 'No disponible';
  }

  getCapital(): string {
    if (Array.isArray(this.country?.capitals) && this.country.capitals.length > 0) {
      const cap = this.country.capitals[0];
      return typeof cap === 'object' ? (cap.name || 'No disponible') : cap;
    }
    if (Array.isArray(this.country?.capital) && this.country.capital.length > 0) {
      return this.country.capital[0];
    }
    return 'No disponible';
  }

  getFlagUrl(country: any): string | null {
    const direct =
      country?.flag?.url_svg || country?.flag?.url_png ||
      country?.flag?.svg || country?.flag?.png ||
      country?.flags?.svg || country?.flags?.png ||
      country?.flags?.large || country?.flags?.main ||
      country?.flag_url || country?.flagUrl ||
      (typeof country?.flag === 'string' ? country.flag : null) ||
      (typeof country?.flags === 'string' ? country.flags : null);

    if (direct) return direct;

    const iso2 = country?.codes?.alpha_2 || country?.cca2 || country?.iso2 || country?.alpha2Code;
    if (iso2) {
      return `https://flagcdn.com/w320/${String(iso2).toLowerCase()}.png`;
    }

    return null;
  }

  getCoatOfArms(country: any): string | null {
    return (
      country?.assets?.coatOfArms?.svg || country?.assets?.coatOfArms?.png ||
      country?.coatOfArms?.svg || country?.coatOfArms?.png ||
      null
    );
  }

  formatPopulation(pop: number): string {
    return pop ? pop.toLocaleString() : 'No disponible';
  }

  formatArea(area: any): string {
    if (!area) return 'No disponible';
    const numericArea = typeof area === 'object' ? (area.kilometers || area.total || area.value || 0) : Number(area);
    return numericArea ? `${numericArea.toLocaleString()} km²` : 'No disponible';
  }

  getLanguages(languages: any): string {
    if (!languages) return 'No disponible';
    if (Array.isArray(languages)) {
      return languages.map(l => typeof l === 'object' ? (l.name || l.language || '') : l).join(', ');
    }
    if (typeof languages === 'object') {
      return Object.values(languages)
        .map((lang: any) => typeof lang === 'object' ? (lang.name || lang.common || JSON.stringify(lang)) : lang)
        .join(', ');
    }
    return String(languages);
  }

  getCurrencies(currencies: any): string {
    if (!currencies) return 'No disponible';
    if (Array.isArray(currencies)) {
      return currencies
        .map((curr: any) => typeof curr === 'object' ? `${curr.name || ''} (${curr.symbol || ''})` : curr)
        .join(', ');
    }
    if (typeof currencies === 'object') {
      return Object.values(currencies)
        .map((curr: any) => typeof curr === 'object' ? `${curr.name || ''} (${curr.symbol || ''})` : curr)
        .join(', ');
    }
    return String(currencies);
  }

  getTimezones(): string {
    if (Array.isArray(this.country?.timezones)) {
      return this.country.timezones.join(', ');
    }
    return 'No disponible';
  }

  getBorders(): string | null {
    if (Array.isArray(this.country?.borders) && this.country.borders.length > 0) {
      return this.country.borders.join(', ');
    }
    return null;
  }
}