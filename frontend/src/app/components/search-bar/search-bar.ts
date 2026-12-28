import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-bar',
  imports: [FormsModule],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css',
})
export class SearchBar {
  @Input() value = '';
  @Input() placeholder = 'Search by spare part name, brand, or model...';
  @Input() buttonLabel = 'Search';
  @Output() search = new EventEmitter<string>();

  onSearch(): void {
    this.search.emit(this.value.trim());
  }

  clear(): void {
    this.value = '';
    this.search.emit('');
  }
}
