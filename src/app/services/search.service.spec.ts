import { TestBed } from '@angular/core/testing';
import { SearchService } from './search.service';

describe('SearchService', () => {
  let service: SearchService;

  beforeEach(() => {
    service = TestBed.inject(SearchService);
    service.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with empty query', () => {
    expect(service.query()).toBe('');
  });

  it('should update query via setQuery', () => {
    service.setQuery('login bug');
    expect(service.query()).toBe('login bug');
  });

  it('should clear the query', () => {
    service.setQuery('something');
    service.clear();
    expect(service.query()).toBe('');
  });

  it('should overwrite previous query', () => {
    service.setQuery('first');
    service.setQuery('second');
    expect(service.query()).toBe('second');
  });
});
