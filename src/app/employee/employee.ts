import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EmployeeService } from '../../Service/employee-service';

@Component({
  selector: 'app-employee',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './employee.html',
  styleUrl: './employee.css',
})
export class Employee {
  form!: FormGroup;
  employees: any[] = [];
  editId: number | null = null;
    constructor(private fb: FormBuilder, private service: EmployeeService, private cd: ChangeDetectorRef) {}

    ngOnInit() {
    this.form = this.fb.group({
      name: ['', Validators.required],
      age: ['', [Validators.required, Validators.min(18), Validators.max(60)]],
      email: ['', [Validators.required, Validators.email]],
      mobileNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]]
    });

    this.load();
  }
  load() {
  this.service.getAll().subscribe(res => {
      this.employees = res;
      this.cd.detectChanges(); 
  });
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.editId) {
      this.service.update(this.editId, this.form.value).subscribe(() => this.reset());
    } else {
      this.service.create(this.form.value).subscribe(() => this.reset());
    }
  }
   edit(emp: any) {
    this.editId = emp.id;
    this.form.patchValue(emp);
  }

  delete(id: number) {
    this.service.delete(id).subscribe(() => this.load());
  }

  reset() {
    this.form.reset();
    this.editId = null;
    this.load();
  }
  getTimeAgo(date: string) {
    if (!date) return '';

    const diff = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);

    const minutes = Math.floor(diff / 60);
    const hours = Math.floor(diff / 3600);
    const days = Math.floor(diff / 86400);

    if (days > 0) return `${days} days ago`;
    if (hours > 0) return `${hours} hours ago`;
    if (minutes > 0) return `${minutes} minutes ago`;

    return 'Just now';
  }
}
