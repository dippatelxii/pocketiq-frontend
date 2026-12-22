import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ReceiptItem { description: string; quantity: number; unitPrice: number | null; lineTotal: number; category: string; }
export interface ReceiptPreview { merchant: string; receiptDate: string; subtotal: number; tax: number; total: number; category: string; currency: string; fileHash: string; duplicate: boolean; items: ReceiptItem[]; warnings: string[]; }
export interface SavedReceipt extends Omit<ReceiptPreview, 'fileHash'|'duplicate'|'warnings'> { id: number; }
@Injectable({ providedIn: 'root' })
export class ReceiptService {
 private http = inject(HttpClient);
 private readonly url = `${environment.apiUrl}/receipts`;
 scan(file: File): Observable<ReceiptPreview> { const data = new FormData(); data.append('file', file); return this.http.post<ReceiptPreview>(`${this.url}/scan`, data); }
 confirm(receipt: ReceiptPreview): Observable<SavedReceipt> { return this.http.post<SavedReceipt>(`${this.url}/confirm`, receipt); }
 list(): Observable<SavedReceipt[]> { return this.http.get<SavedReceipt[]>(this.url); }
}
