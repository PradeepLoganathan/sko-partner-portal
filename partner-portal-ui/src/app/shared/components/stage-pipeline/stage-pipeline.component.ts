import { Component, Input } from '@angular/core';
import { DealStage, DEAL_STAGE_ORDER, DEAL_STAGE_LABELS } from '../../../core/models/enums';

@Component({
  selector: 'app-stage-pipeline',
  standalone: true,
  template: `
    <div class="pipeline">
      @for (stage of stages; track stage; let i = $index) {
        <div class="pipeline__step" [class.pipeline__step--completed]="isCompleted(stage)"
             [class.pipeline__step--current]="isCurrent(stage)"
             [class.pipeline__step--terminal-won]="stage === DealStage.WON && isCurrent(stage)"
             [class.pipeline__step--terminal-lost]="stage === DealStage.LOST && isCurrent(stage)">
          <div class="pipeline__dot">
            @if (isCompleted(stage)) {
              <span>&#10003;</span>
            }
          </div>
          <span class="pipeline__label">{{ getLabel(stage) }}</span>
        </div>
        @if (i < stages.length - 1) {
          <div class="pipeline__connector" [class.pipeline__connector--completed]="isCompleted(stage)"></div>
        }
      }
    </div>
  `,
  styles: [`
    .pipeline {
      display: flex;
      align-items: center;
      gap: 0;
      overflow-x: auto;
      padding: 8px 0;
    }

    .pipeline__step {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .pipeline__dot {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 2px solid var(--border-color);
      background: var(--bg-card);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      color: var(--text-muted);
      transition: all 0.2s ease;
    }

    .pipeline__step--completed .pipeline__dot {
      background: var(--color-blue-muted);
      border-color: var(--color-blue);
      color: #fff;
    }

    .pipeline__step--current .pipeline__dot {
      background: var(--color-blue);
      border-color: var(--color-blue);
      color: #fff;
      box-shadow: 0 0 0 4px rgba(88, 166, 255, 0.2);
    }

    .pipeline__step--terminal-won .pipeline__dot {
      background: var(--color-green);
      border-color: var(--color-green);
      box-shadow: 0 0 0 4px rgba(63, 185, 80, 0.2);
    }

    .pipeline__step--terminal-lost .pipeline__dot {
      background: var(--color-red);
      border-color: var(--color-red);
      box-shadow: 0 0 0 4px rgba(248, 81, 73, 0.2);
    }

    .pipeline__label {
      font-size: 10px;
      color: var(--text-muted);
      text-align: center;
      max-width: 80px;
      line-height: 1.3;
    }

    .pipeline__step--current .pipeline__label {
      color: var(--text-primary);
      font-weight: 600;
    }

    .pipeline__connector {
      width: 32px;
      height: 2px;
      background: var(--border-color);
      flex-shrink: 0;
      margin-bottom: 20px;
    }

    .pipeline__connector--completed {
      background: var(--color-blue-muted);
    }
  `]
})
export class StagePipelineComponent {
  @Input() currentStage: DealStage = DealStage.SUBMITTED;

  readonly DealStage = DealStage;

  get stages(): DealStage[] {
    // Show linear pipeline: exclude LOST if current is WON, exclude WON if current is LOST
    if (this.currentStage === DealStage.LOST) {
      return DEAL_STAGE_ORDER.filter(s => s !== DealStage.WON);
    }
    return DEAL_STAGE_ORDER.filter(s => s !== DealStage.LOST);
  }

  getLabel(stage: DealStage): string {
    return DEAL_STAGE_LABELS[stage];
  }

  isCompleted(stage: DealStage): boolean {
    const currentIdx = DEAL_STAGE_ORDER.indexOf(this.currentStage);
    const stageIdx = DEAL_STAGE_ORDER.indexOf(stage);
    return stageIdx < currentIdx;
  }

  isCurrent(stage: DealStage): boolean {
    return stage === this.currentStage;
  }
}
