import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { EMPTY, Observable, throwError } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { catchError, expand, reduce, map } from 'rxjs/operators';
import { CountryApiResponse, CountryModel } from '../models/country.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CountryService {

  private readonly apiKey = environment.apiKey;
  private readonly baseUrl = environment.apiUrl;

  // Nombre correcto del parámetro es "response_fields", no "fields"
  private readonly responseFields =
    'names,codes,capitals,flag,continents,region,subregion,population,area,languages,currencies,timezones,borders';

  // Máximo permitido en el plan Free
  private readonly pageSize = 100;

  // Cache en memoria: una vez cargado, no se vuelve a pedir a la API.
  private countries$: Observable<CountryModel[]> | null = null;

  constructor(private http: HttpClient) { }

  private buildHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.apiKey}`
    });
  }

  /**
   * Traduce cualquier error HTTP a un mensaje entendible,
   * según el código de estado que devuelva la API.
   */
  private handleError(error: HttpErrorResponse) {
    let mensaje = 'Ocurrió un error inesperado al consultar los países. Intenta de nuevo más tarde.';

    switch (error.status) {
      case 0:
        mensaje = 'No se pudo conectar con el servidor. Revisa tu conexión a internet.';
        break;
      case 401:
        mensaje = 'La API key no es válida o no fue enviada correctamente.';
        break;
      case 403:
        mensaje = 'Acceso denegado: el origen no está autorizado o se alcanzó el límite de peticiones mensuales.';
        break;
      case 404:
        mensaje = 'No se encontró el recurso solicitado en la API.';
        break;
      case 429:
        mensaje = 'Se hicieron demasiadas peticiones en poco tiempo. Espera unos segundos e intenta de nuevo.';
        break;
      case 500:
        mensaje = 'Error interno del servidor de la API. Intenta más tarde.';
        break;
    }

    console.error('[CountryService] Error HTTP:', error);
    return throwError(() => new Error(mensaje));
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
    }).pipe(catchError(this.handleError)); // 👈 único agregado real en esta función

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
    if (!this.countries$) {
      this.countries$ = this.fetchAllPages().pipe(
        shareReplay(1) // 🔑 cachea: la 2ª, 3ª... llamada no vuelve a pedir a la API
      );
    }
    return this.countries$;
  }

  searchByName(name: string): Observable<CountryModel[]> {
    return this.fetchAllPages(name);
  }

  /**
   * Detalle de país por código alpha-3 (ej. "CAN", "GTM").
   * Busca sobre los datos ya cacheados de getAllCountries(),
   * sin gastar una petición nueva a la API.
   */
  getByCode(alpha3: string): Observable<CountryModel | undefined> {
    return this.getAllCountries().pipe(
      map(countries =>
        countries.find(c => c.codes?.alpha_3?.toUpperCase() === alpha3.toUpperCase())
      )
    );
  }

}