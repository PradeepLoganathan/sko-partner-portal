import { Component, Input } from '@angular/core';
import { DealStage, DEAL_STAGE_ORDER, DEAL_STAGE_LABELS } from '../../../core/models/enums';

@Component({
  selector: 'app-stage-pipeline',
  standalone: true,
  template: `
    <div class="pipeline">
      @for (stage of stages; track stage; let i = $index) {
        <!-- Connector before (except first) -->
        @if (i > 0) {
          <div class="pipeline__connector"
               [class.pipeline__connector--completed]="isCompleted(stage)"
               [class.pipeline__connector--active]="isCurrent(stage)">
          </div>
        }
        <div class="pipeline__step"
             [class.pipeline__step--completed]="isCompleted(stage)"
             [class.pipeline__step--current]="isCurrent(stage)"
             [class.pipeline__step--terminal-won]="stage === DealStage.WON && isCurrent(stage)"
             [class.pipeline__step--terminal-lost]="stage === DealStage.LOST && isCurrent(stage)"
             [class.pipeline__step--future]="isFuture(stage)">
          <div class="pipeline__node">
            <div class="pipeline__circle">
              @if (isCompleted(stage)) {
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2.5 7L5.5 10L11.5 4" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              } @else if (isCurrent(stage)) {
                <div class="pipeline__pulse"></div>
              } @else {
                <div class="pipeline__inner-dot"></div>
              }
            </div>
            <div class="pipeline__step-number">{{ i + 1 }}</div>
          </div>
          <span class="pipeline__label">{{ getLabel(stage) }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .pipeline {
      display: flex;
      align-items: flex-start;
      padding: 16px 8px;
      overflow-x: auto;
    }

    .pipeline__step {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
      min-width: 100px;
      position: relative;
    }

    .pipeline__node {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .pipeline__circle {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 2.5px solid var(--border-color);
      background: var(--bg-secondary);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
      position: relative;
      z-index: 1;
    }

    .pipeline__inner-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--border-color);
      transition: all 0.3s ease;
    }

    .pipeline__pulse {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #fff;
      animation: pulse-dot 2s ease-in-out infinite;
    }

    .pipeline__step-number {
      display: none;
    }

    /* ── Completed ── */
    .pipeline__step--completed .pipeline__circle {
      background: var(--color-blue-muted);
      border-color: var(--color-blue);
      box-shadow: 0 0 8px rgba(88, 166, 255, 0.25);
    }

    .pipeline__step--completed .pipeline__label {
      color: var(--color-blue);
    }

    /* ── Current ── */
    .pipeline__step--current .pipeline__circle {
      background: var(--color-blue);
      border-color: var(--color-blue);
      box-shadow:
        0 0 0 4px rgba(88, 166, 255, 0.15),
        0 0 16px rgba(88, 166, 255, 0.3);
      transform: scale(1.1);
    }

    .pipeline__step--current .pipeline__label {
      color: var(--text-primary);
      font-weight: 700;
    }

    /* ── Terminal Won ── */
    .pipeline__step--terminal-won .pipeline__circle {
      background: var(--color-green);
      border-color: var(--color-green);
      box-shadow:
        0 0 0 4px rgba(63, 185, 80, 0.15),
        0 0 16px rgba(63, 185, 80, 0.3);
      transform: scale(1.1);
    }

    .pipeline__step--terminal-won .pipeline__label {
      color: var(--color-green);
      font-weight: 700;
    }

    /* ── Terminal Lost ── */
    .pipeline__step--terminal-lost .pipeline__circle {
      background: var(--color-red);
      border-color: var(--color-red);
      box-shadow:
        0 0 0 4px rgba(248, 81, 73, 0.15),
        0 0 16px rgba(248, 81, 73, 0.3);
      transform: scale(1.1);
    }

    .pipeline__step--terminal-lost .pipeline__label {
      color: var(--color-red);
      font-weight: 700;
    }

    /* ── Future (dimmed) ── */
    .pipeline__step--future .pipeline__circle {
      opacity: 0.5;
    }

    .pipeline__step--future .pipeline__label {
      opacity: 0.4;
    }

    /* ── Label ── */
    .pipeline__label {
      font-size: 11px;
      font-weight: 500;
      color: var(--text-muted);
      text-align: center;
      max-width: 90px;
      line-height: 1.35;
      letter-spacing: 0.2px;
    }

    /* ── Connector ── */
    .pipeline__connector {
      height: 3px;
      flex: 1;
      min-width: 28px;
      background: var(--border-color);
      margin-top: 17px;
      border-radius: 2px;
      position: relative;
      overflow: hidden;
      transition: background 0.3s ease;
    }

    .pipeline__connector--completed {
      background: linear-gradient(90deg, var(--color-blue-muted), var(--color-blue));
    }

    .pipeline__connector--active {
      background: linear-gradient(90deg, var(--color-blue), var(--border-color));
    }

    /* ── Animations ── */
    @keyframes pulse-dot {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(0.7); opacity: 0.7; }
    }
  `]
})
export class StagePipelineComponent {
  @Input() currentStage: DealStage = DealStage.SUBMITTED;

  readonly DealStage = DealStage;

  get stages(): DealStage[] {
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

  isFuture(stage: DealStage): boolean {
    const currentIdx = DEAL_STAGE_ORDER.indexOf(this.currentStage);
    const stageIdx = DEAL_STAGE_ORDER.indexOf(stage);
    return stageIdx > currentIdx;
  }
}
