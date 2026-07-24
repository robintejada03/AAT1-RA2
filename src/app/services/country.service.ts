import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, map, of, shareReplay, switchMap } from 'rxjs';
import { CountryModel, CountryApiResponse } from '../models/country.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CountryService {
  private http = inject(HttpClient);

  // Cache en memoria: una vez cargado, no se vuelve a pedir a la API.
  private countries$: Observable<CountryModel[]> | null = null;

  // Límite máximo permitido por página en el plan gratuito.
  private readonly PAGE_SIZE = 100;

  private readonly baseUrl = environment.apiUrl; // https://api.restcountries.com/countries/v5

  private buildHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${environment.apiKey}`
    });
  }

  private fetchPage(offset: number): Observable<CountryApiResponse> {
    const params = new HttpParams()
      .set('limit', this.PAGE_SIZE)
      .set('offset', offset)
      .set('response_fields_omit', 'names.translations,names.native,economy');

    return this.http.get<CountryApiResponse>(this.baseUrl, {
      headers: this.buildHeaders(),
      params
    });
  }

  getAllCountries(): Observable<CountryModel[]> {
    if (!this.countries$) {
      this.countries$ = this.fetchPage(0).pipe(
        switchMap(firstPage => {
          const allObjects = [...firstPage.data.objects];
          const total = firstPage.data.meta.total;

          if (total > this.PAGE_SIZE) {
            const remainingOffsets: number[] = [];
            for (let offset = this.PAGE_SIZE; offset < total; offset += this.PAGE_SIZE) {
              remainingOffsets.push(offset);
            }

            const remainingRequests = remainingOffsets.map(offset => this.fetchPage(offset));

            return forkJoin(remainingRequests).pipe(
              map(pages => {
                pages.forEach(page => allObjects.push(...page.data.objects));
                return allObjects;
              })
            );
          }

          return of(allObjects);
        }),
        shareReplay(1)
      );
    }
    return this.countries$;
  }

  searchByName(name: string): Observable<CountryModel[]> {
    const term = name.trim().toLowerCase();
    return this.getAllCountries().pipe(
      map(countries =>
        term ? countries.filter(c => c.names.common.toLowerCase().includes(term)) : countries
      )
    );
  }

  getByContinent(continent: string): Observable<CountryModel[]> {
    return this.getAllCountries().pipe(
      map(countries => countries.filter(c => c.continents.includes(continent)))
    );
  }

  getByCode(alpha3: string): Observable<CountryModel | undefined> {
    return this.getAllCountries().pipe(
      map(countries => countries.find(c => c.codes.alpha_3 === alpha3))
    );
  }
}