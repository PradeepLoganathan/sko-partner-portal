import { Component, Input } from '@angular/core';
import { ComplianceStatus, AllboundStatus, DealStage } from '../../../core/models/enums';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge" [class]="badgeClass">{{ label }}</span>`,
})
export class StatusBadgeComponent {
  @Input() status = '';
  @Input() label = '';

  get badgeClass(): string {
    const s = this.status.toUpperCase();
    if (!this.label) this.label = this.formatLabel(s);

    // Compliance
    if (s === ComplianceStatus.COMPLIANT) return 'badge badge--green';
    if (s === ComplianceStatus.EXPIRED) return 'badge badge--red';
    if (s === ComplianceStatus.PENDING) return 'badge badge--amber';

    // Allbound
    if (s === AllboundStatus.ACTIVE) return 'badge badge--green';
    if (s === AllboundStatus.INACTIVE) return 'badge badge--muted';

    // Deal stages
    if (s === DealStage.SUBMITTED) return 'badge badge--blue';
    if (s === DealStage.PARTNER_MANAGER_REVIEW) return 'badge badge--amber';
    if (s === DealStage.PARTNER_MANAGER_APPROVED) return 'badge badge--teal';
    if (s === DealStage.CRO_REVIEW) return 'badge badge--purple';
    if (s === DealStage.APPROVED) return 'badge badge--green';
    if (s === DealStage.WON) return 'badge badge--green';
    if (s === DealStage.LOST) return 'badge badge--red';

    // Boolean active
    if (s === 'TRUE') return 'badge badge--green';
    if (s === 'FALSE') return 'badge badge--muted';

    return 'badge badge--muted';
  }

  private formatLabel(value: string): string {
    return value.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).toLowerCase()
      .replace(/\b\w/g, c => c.toUpperCase());
  }
}
