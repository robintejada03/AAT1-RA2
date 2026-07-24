import { Component, OnInit, signal} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-countries',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './countries.html',
  styleUrl: './countries.css',
})

export class Countries implements OnInit {
   countries = signal<any[]>([]);

  filtroPaises = signal<any[]>([]);

  busquedaText: string = "";

  constructor(private http: HttpClient){}

  //cargar los paises desde la api REST countries
 ngOnInit(): void {

  const apiKey = 'rc_live_f6a6bfd5ce954c51804d9679f653794c';

   this.http.get<any>(
    'https://api.restcountries.com/countries/v5?limit=100&fields=names,capital,flag,population,region',
    {
      headers: {
        Authorization: `Bearer ${apiKey}`
      }
    }
  )
  .subscribe({
    next: (response) => {

       console.log("API RESPONSE:", response);

        const data = response.data.objects;

        this.countries.set(data);
        this.filtroPaises.set(data);

        //console tests
        console.log("COUNTRIES:", data);
        console.log("COUNT:", data.length);
        console.log("CAPITAL:", data[0].capital);
        console.log(data[0].flag);
        console.log(data[0]);
    },
    error: (err) => {
      console.error(err);
    }
  });
}

  //buscar paises por nombre
  filtrarPaises(): void {

    const texto = this.busquedaText.toLowerCase();

    const resultado = this.countries().filter(country => {

      const nombre = country.names?.common ?? "";

      return nombre
        .toLowerCase()
        .includes(texto);

    });

    this.filtroPaises.set(resultado);

  }
}