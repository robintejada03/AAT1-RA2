import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CountryService } from './services/country.service';
import { Countries } from './pages/countries/countries';
import { Navbar } from './components/navbar/navbar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private countryService = inject(CountryService);
  ngOnInit(): void {

    this.countryService.getAllCountries().subscribe({
      next: (countries) => {
        //Esta parte era para corroborrar los dotos en la consola, se cambia para poder agregar las funciones que impriman todo...
        console.log('✅ Total de países recibidos:', countries.length);
        console.log('🌍 Primer país:', countries[0]);
        console.log('🌍 Último país:', countries[countries.length - 1]);
      },
      error: (error) => {
        console.error('❌ Error al obtener los países:', error);
      }
    });
  }
}
