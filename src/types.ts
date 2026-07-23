export interface Article {
  id: string;
  categoria: string;
  nombre: string;
  precio: number;
  descripcion: string;
  imagenes: string[];
  vendido: boolean;
  oculto: boolean;
  orden: number;
}

export interface Env {
  ASSETS: Fetcher;
  ARTICLES: KVNamespace;
  ADMIN_USER: string;
  ADMIN_PASSWORD: string;
  SESSION_SECRET: string;
}
