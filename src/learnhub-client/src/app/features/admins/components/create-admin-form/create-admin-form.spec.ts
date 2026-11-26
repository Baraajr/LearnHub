import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateAdminForm } from './create-admin-form';

describe('CreateAdminForm', () => {
  let component: CreateAdminForm;
  let fixture: ComponentFixture<CreateAdminForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateAdminForm],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateAdminForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
