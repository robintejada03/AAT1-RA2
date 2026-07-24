export interface CountryModel {
  names: {
    common: string;
    official: string;
    alternates?: string[];
    native?: Record<string, { common: string; official: string }>;
  };
  codes: {
    alpha_2: string;
    alpha_3: string;
    ccn3?: string;
    cioc?: string;
    fifa?: string;
  };
  capitals: {
    name: string;
    coordinates: { lat: number; lng: number };
    attributes: {
      primary: boolean;
      administrative?: boolean;
      constitutional?: boolean;
      executive?: boolean;
      judicial?: boolean;
      legislative?: boolean;
    };
  }[];
  flag: {
    emoji: string;
    unicode?: string;
    html_entity?: string;
    url_png: string;
    url_svg: string;
    description?: string;
  };
  region: string;
  subregion: string;
  continents: string[];
  landlocked: boolean;
  borders?: string[];
  area: {
    kilometers: number;
    miles: number;
  };
  coordinates: {
    lat: number;
    lng: number;
  };
  timezones: string[];
  population: number;
  languages: {
    name: string;
    native_name: string;
    iso639_1: string;
    bcp47: string;
  }[];
  currencies: {
    code: string;
    name: string;
    symbol: string;
  }[];
  calling_codes: string[];
  tlds: string[];
  cars: {
    driving_side: 'left' | 'right';
    signs: string[];
  };
  classification: {
    sovereign: boolean;
    un_member: boolean;
    un_observer: boolean;
    disputed: boolean;
    dependency: boolean;
  };
  memberships: Record<string, boolean>;
  links: {
    official?: string;
    wikipedia?: string;
    open_street_maps: string;
    google_maps: string;
  };
}

/** Respuesta cruda que devuelve cualquier endpoint de listado/búsqueda de la API. */
export interface CountryApiResponse {
  data: {
    objects: CountryModel[];
    meta: {
      total: number;
      count: number;
      limit: number;
      offset: number;
      more: boolean;
      request_id?: string;
    };
  };
}