import {
  Component,
  OnInit,
  OnDestroy,
  HostListener,
  ChangeDetectorRef,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Subscription } from 'rxjs';
import { NewsService } from './news.service';
import {
  NewsArticle,
  NewsEntity,
  NewsMeta,
  NewsRegion,
  ViewMode,
} from './news.model';

const BOOKMARKS_KEY = 'pocketiq_saved_news_v2';

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './news.html',
  styleUrl: './news.scss',
})
export class News implements OnInit, OnDestroy {
  private newsService = inject(NewsService);
  private cdr = inject(ChangeDetectorRef);
  private activeRequest: Subscription | null = null;

  articles: NewsArticle[] = [];
  savedArticles: NewsArticle[] = [];
  meta: NewsMeta | null = null;

  selectedRegion: NewsRegion = 'ca,us';
  searchQuery = '';
  activeServerSearch = '';
  selectedTicker = '';
  activeServerSymbol = '';
  savedOnly = false;
  viewMode: ViewMode = 'grid';

  currentPage = 1;
  hasMore = false;
  cached = false;
  sampleData = false;
  fetchedAt = '';

  loading = true;
  loadingMore = false;
  errorMessage = '';

  selectedArticle: NewsArticle | null = null;
  copiedUrl = false;
  brokenImages = new Set<string>();

  readonly regionOptions: { value: NewsRegion; label: string }[] = [
    { value: 'ca,us', label: 'CA & US' },
    { value: 'ca', label: 'Canada' },
    { value: 'us', label: 'United States' },
  ];

  ngOnInit(): void {
    this.savedArticles = this.loadBookmarks();
    this.fetchNews(1, false, false);
  }

  ngOnDestroy(): void {
    this.activeRequest?.unsubscribe();
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.selectedArticle) {
      this.closeArticle();
    }
  }

  // ---- API actions ----

  selectRegion(region: NewsRegion): void {
    if (this.selectedRegion === region && !this.savedOnly) {
      return;
    }
    this.selectedRegion = region;
    this.savedOnly = false;
    this.currentPage = 1;
    this.fetchNews(1, false, false);
  }

  refreshNews(): void {
    this.savedOnly = false;
    this.currentPage = 1;
    this.fetchNews(1, false, true);
  }

  searchLiveApi(): void {
    this.savedOnly = false;
    this.activeServerSearch = this.searchQuery.trim();
    this.activeServerSymbol = this.selectedTicker;
    this.currentPage = 1;
    this.fetchNews(1, false, false);
  }

  searchTickerLive(symbol: string): void {
    this.selectedTicker = symbol.trim().toUpperCase();
    this.activeServerSymbol = this.selectedTicker;
    this.savedOnly = false;
    this.currentPage = 1;
    this.fetchNews(1, false, false);
  }

  loadMore(): void {
    if (!this.hasMore || this.loadingMore || this.loading) {
      return;
    }
    this.fetchNews(this.currentPage + 1, true, false);
  }

  retry(): void {
    this.fetchNews(
      this.currentPage,
      this.articles.length > 0 && this.currentPage > 1,
      false
    );
  }

  // ---- Instant client-side interactions ----

  onSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
    this.cdr.markForCheck();
  }

  onSearchKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.searchLiveApi();
    }
  }

  toggleTickerFilter(symbol: string, event?: Event): void {
    event?.stopPropagation();
    const upper = symbol.trim().toUpperCase();
    if (!upper) {
      return;
    }
    this.selectedTicker = this.selectedTicker === upper ? '' : upper;
    this.cdr.markForCheck();
  }

  toggleSavedOnly(): void {
    this.savedOnly = !this.savedOnly;
    this.cdr.markForCheck();
  }

  setViewMode(mode: ViewMode): void {
    this.viewMode = mode;
    this.cdr.markForCheck();
  }

  clearFilters(): void {
    const needsRefetch =
      this.activeServerSearch !== '' || this.activeServerSymbol !== '';
    this.searchQuery = '';
    this.activeServerSearch = '';
    this.selectedTicker = '';
    this.activeServerSymbol = '';
    this.savedOnly = false;
    if (needsRefetch) {
      this.currentPage = 1;
      this.fetchNews(1, false, false);
    } else {
      this.cdr.markForCheck();
    }
  }

  // ---- Bookmarks ----

  isSaved(uuid: string): boolean {
    return this.savedArticles.some((a) => a.uuid === uuid);
  }

  toggleBookmark(article: NewsArticle, event?: Event): void {
    event?.stopPropagation();
    if (this.isSaved(article.uuid)) {
      this.savedArticles = this.savedArticles.filter((a) => a.uuid !== article.uuid);
    } else {
      this.savedArticles = [article, ...this.savedArticles];
    }
    this.persistBookmarks();
    this.cdr.markForCheck();
  }

  // ---- Modal reader ----

  openArticle(article: NewsArticle): void {
    this.selectedArticle = article;
    this.copiedUrl = false;
    this.cdr.markForCheck();
  }

  closeArticle(): void {
    this.selectedArticle = null;
    this.copiedUrl = false;
    this.cdr.markForCheck();
  }

  async copyArticleLink(url: string | null): Promise<void> {
    if (!url) {
      return;
    }
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        this.copiedUrl = true;
        this.cdr.markForCheck();
      }
    } catch {
      this.copiedUrl = false;
      this.cdr.markForCheck();
    }
  }

  onImageError(uuid: string): void {
    this.brokenImages.add(uuid);
    this.cdr.markForCheck();
  }

  // ---- Computed view state ----

  get filteredArticles(): NewsArticle[] {
    const baseList = this.savedOnly ? this.savedArticles : this.articles;
    const query = this.searchQuery.trim().toLowerCase();
    const ticker = this.selectedTicker.trim().toUpperCase();

    return baseList.filter((article) => {
      if (ticker) {
        const hasTicker = article.entities.some(
          (e) => e.symbol.toUpperCase() === ticker
        );
        if (!hasTicker) {
          return false;
        }
      }
      if (query) {
        const inText =
          article.title.toLowerCase().includes(query) ||
          article.description.toLowerCase().includes(query) ||
          article.source.toLowerCase().includes(query);
        const inEntities = article.entities.some(
          (e) =>
            e.symbol.toLowerCase().includes(query) ||
            e.name.toLowerCase().includes(query)
        );
        if (!inText && !inEntities) {
          return false;
        }
      }
      return true;
    });
  }

  get activeCountSource(): NewsArticle[] {
    return this.savedOnly ? this.savedArticles : this.articles;
  }

  get uniqueSourceCount(): number {
    const sources = new Set(
      this.activeCountSource
        .map((a) => a.source.trim())
        .filter((s) => s.length > 0)
    );
    return sources.size;
  }

  get sourceNote(): string {
    if (this.activeCountSource.length === 0) {
      return 'Publishers in current view';
    }
    const counts = new Map<string, number>();
    for (const a of this.activeCountSource) {
      const s = a.source.trim();
      if (s) {
        counts.set(s, (counts.get(s) ?? 0) + 1);
      }
    }
    let topSource = '';
    let max = 0;
    for (const [name, count] of counts.entries()) {
      if (count > max) {
        max = count;
        topSource = name;
      }
    }
    return topSource ? `Latest: ${topSource}` : 'Publishers in current view';
  }

  get hasActiveFilters(): boolean {
    return (
      this.searchQuery.trim() !== '' ||
      this.activeServerSearch !== '' ||
      this.selectedTicker !== '' ||
      this.activeServerSymbol !== '' ||
      this.savedOnly
    );
  }

  // ---- Display helpers ----

  trackByUuid(_index: number, article: NewsArticle): string {
    return article.uuid;
  }

  formatRelativeTime(iso: string): string {
    if (!iso) {
      return '';
    }
    const parsed = Date.parse(iso);
    if (Number.isNaN(parsed)) {
      return iso;
    }
    const diffMinutes = Math.floor((Date.now() - parsed) / 60000);
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return new Date(parsed).toLocaleDateString('en-CA', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  stripHtml(raw: string | null | undefined): string {
    if (!raw) {
      return '';
    }
    return raw.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }

  visibleEntities(entities: NewsEntity[]): NewsEntity[] {
    return entities.filter((e) => e.symbol || e.name).slice(0, 4);
  }

  // ---- Private ----

  private fetchNews(page: number, append: boolean, refresh: boolean): void {
    this.activeRequest?.unsubscribe();

    if (append) {
      this.loadingMore = true;
    } else {
      this.loading = true;
    }
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.activeRequest = this.newsService
      .getNews({
        countries: this.selectedRegion,
        search: this.activeServerSearch || undefined,
        symbols: this.activeServerSymbol || undefined,
        page,
        refresh,
      })
      .subscribe({
        next: (res) => {
          const incoming = res.articles ?? [];
          if (append) {
            const seen = new Set(this.articles.map((a) => a.uuid));
            const unique = incoming.filter((a) => !seen.has(a.uuid));
            this.articles = [...this.articles, ...unique];
          } else {
            this.articles = incoming;
          }
          this.meta = res.meta;
          this.currentPage = res.meta?.page ?? page;
          this.hasMore = res.hasMore;
          this.cached = res.cached;
          this.sampleData = !!res.sampleData;
          this.fetchedAt = res.fetchedAt;
          this.loading = false;
          this.loadingMore = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('News API request failed:', err);
          if (err?.status === 401) {
            this.errorMessage = 'Please sign in again to view market news.';
          } else if (err?.status === 0) {
            this.errorMessage =
              'Cannot reach http://localhost:8080/api/news (backend stopped or CORS blocked).';
          } else {
            this.errorMessage =
              err?.error?.message ||
              `Failed to load market news (HTTP ${err?.status ?? 'unknown'}).`;
          }
          this.loading = false;
          this.loadingMore = false;
          this.cdr.markForCheck();
        },
      });
  }

  private loadBookmarks(): NewsArticle[] {
    try {
      const raw = localStorage.getItem(BOOKMARKS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private persistBookmarks(): void {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(this.savedArticles));
    } catch {
      // Ignore storage quota / privacy mode failures
    }
  }
}