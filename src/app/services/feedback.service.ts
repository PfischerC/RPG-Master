import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private pendingMessage = '';

  show(message: string): void {
    this.pendingMessage = message;
  }

  consume(): string {
    const message = this.pendingMessage;
    this.pendingMessage = '';
    return message;
  }
}
