import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ReceiptPreview, ReceiptService, SavedReceipt } from './receipt.service';

@Component({ selector: 'app-receipts', standalone: true, imports: [CommonModule, FormsModule, RouterLink], templateUrl: './receipts.html', styleUrl: './receipts.scss' })
export class Receipts implements OnInit {
 private api = inject(ReceiptService);
 preview: ReceiptPreview | null = null; saved: SavedReceipt[] = []; selectedFile: File | null = null;
 scanning = false; saving = false; loading = true; error = ''; success = ''; dragOver = false;
 readonly categories = ['Groceries & Snacks','Household','Personal Care','Health & Pharmacy','Transportation','Education','Entertainment','Utilities','Other'];
 ngOnInit(){this.load();}
 onFile(event: Event){const input=event.target as HTMLInputElement;this.setFile(input.files?.[0]??null);}
 setFile(file: File|null){this.error='';this.success='';this.preview=null;if(!file)return;if(!file.type.startsWith('image/')){this.error='Please choose a receipt image (JPG, PNG or WEBP).';return;}if(file.size>10*1024*1024){this.error='The image must be 10 MB or smaller.';return;}this.selectedFile=file;}
 scan(){if(!this.selectedFile)return;this.scanning=true;this.error='';this.success='';this.api.scan(this.selectedFile).subscribe({next:r=>{this.preview=r;this.scanning=false;if(r.duplicate)this.error='This receipt image has already been saved.';},error:e=>{this.scanning=false;this.error=e?.error?.detail||e?.error?.message||'Receipt scanning failed. Check that Tesseract OCR is installed and running on the backend.';}});}
 addItem(){if(!this.preview)return;this.preview.items=[...this.preview.items,{description:'New item',quantity:1,unitPrice:0,lineTotal:0,category:'Other'}];}
 removeItem(i:number){if(this.preview)this.preview.items=this.preview.items.filter((_,index)=>index!==i);}
 save(){if(!this.preview||this.preview.duplicate)return;if(!this.preview.merchant.trim()||!this.preview.receiptDate||this.preview.total<=0){this.error='Please check the merchant, date and total before saving.';return;}this.saving=true;this.error='';this.api.confirm(this.preview).subscribe({next:r=>{this.saving=false;this.success=`${r.merchant} · ${this.money(r.total)} added to your expenses.`;this.preview=null;this.selectedFile=null;this.load();},error:e=>{this.saving=false;this.error=e?.error?.detail||e?.error?.message||'Could not save this expense.';}});}
 load(){this.loading=true;this.api.list().subscribe({next:r=>{this.saved=r;this.loading=false;},error:()=>{this.loading=false;}});}
 money(v:number|null){return new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'}).format(v??0);}
 get itemTotal(){return this.preview?.items.reduce((s,i)=>s+(Number(i.lineTotal)||0),0)??0;}
}
