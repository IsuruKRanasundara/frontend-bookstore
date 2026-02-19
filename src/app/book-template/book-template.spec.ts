import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookTemplate } from './book-template';

describe('BookTemplate', () => {
  let component: BookTemplate;
  let fixture: ComponentFixture<BookTemplate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookTemplate]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookTemplate);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
