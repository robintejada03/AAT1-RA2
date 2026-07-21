import { Routes } from '@angular/router';

import { Home } from './pages/home/home';
import { Countries } from './pages/countries/countries';
import { CountryDetail } from './pages/country-detail/country-detail';
import { About } from './pages/about/about';
import { NotFound } from './pages/not-found/not-found';

export const routes: Routes = [

    {
        path:'',
        component: Home
    },

    {
        path:'countries',
        component: Countries
    },

    {
        path:'country/:cca3',
        component: CountryDetail
    },

    {
        path:'about',
        component: About
    },

    {
        path:'**',
        component: NotFound
    }

];