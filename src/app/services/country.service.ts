import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { EMPTY, Observable } from 'rxjs';
import { expand, reduce } from 'rxjs/operators';
import { CountryApiResponse, CountryModel } from '../models/country.model';

@Injectable({
  providedIn: 'root'
})
export class CountryService {

  // ⚠️ En un proyecto real esto no debería ir hardcodeado en el frontend.
  private readonly apiKey = 'rc_live_bbefb2c9414d42b7a231c2d2766cf988';
  private readonly baseUrl = 'https://api.restcountries.com/countries/v5';

  // Nombre correcto del parámetro es "response_fields", no "fields"
  private readonly responseFields =
    'names,capitals,flag,continents,region,subregion,population,area,languages,currencies,timezones,borders';

  // Máximo permitido en el plan Free
  private readonly pageSize = 100;

  constructor(private http: HttpClient) {}

  private buildHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.apiKey}`
    });
  }

  private fetchPage(offset: number, query?: string): Observable<CountryApiResponse> {

    let params = new HttpParams()
      .set('response_fields', this.responseFields)
      .set('limit', this.pageSize.toString())
      .set('offset', offset.toString());

    if (query) {
      params = params.set('q', query);
    }

    return this.http.get<CountryApiResponse>(this.baseUrl, {
      headers: this.buildHeaders(),
      params
    });

  }

  // Pide páginas sucesivas mientras meta.more sea true, y las junta en un solo arreglo
  private fetchAllPages(query?: string): Observable<CountryModel[]> {

    return this.fetchPage(0, query).pipe(

      expand(response =>
        response.data.meta.more
          ? this.fetchPage(response.data.meta.offset + response.data.meta.count, query)
          : EMPTY
      ),

      reduce(
        (acc: CountryModel[], response) => acc.concat(response.data.objects),
        [] as CountryModel[]
      )

    );

  }

  getAllCountries(): Observable<CountryModel[]> {
    return this.fetchAllPages();
  }

  searchByName(name: string): Observable<CountryModel[]> {
    return this.fetchAllPages(name);
  }

}