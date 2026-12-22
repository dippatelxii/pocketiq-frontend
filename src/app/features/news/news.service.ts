import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NewsFeedResponse, NewsRegion, NewsStatusResponse } from './news.model';

export interface NewsQueryOptions {
  countries: NewsRegion;
  search?: string;
  symbols?: string;
  page?: number;
  refresh?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class NewsService {
  private http = inject(HttpClient);
  private readonly newsUrl = 'http://localhost:8080/api/news';

  getNews(options: NewsQueryOptions): Observable<NewsFeedResponse> {
    let params = new HttpParams()
      .set('countries', options.countries)
      .set('page', String(options.page ?? 1));

    if (options.search && options.search.trim()) {
      params = params.set('search', options.search.trim());
    }
    if (options.symbols && options.symbols.trim()) {
      params = params.set('symbols', options.symbols.trim().toUpperCase());
    }
    if (options.refresh) {
      params = params.set('refresh', 'true');
    }

    return this.http.get<NewsFeedResponse>(this.newsUrl, {
      params,
      withCredentials: true,
    });
  }

  getStatus(): Observable<NewsStatusResponse> {
    return this.http.get<NewsStatusResponse>(`${this.newsUrl}/status`, {
      withCredentials: true,
    });
  }
}