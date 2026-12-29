import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { AiApi } from '../../core/api/ai-api.service';
import { ChatMessage } from '../../core/models/api-models';
import { Button } from '../../shared/ui/button/button';
import { DemoBadge } from '../../shared/ui/demo-badge/demo-badge';
import { Icon } from '../../shared/ui/icon/icon';

interface DisplayMessage extends ChatMessage {
  error?: boolean;
}

const SUGGESTIONS = [
  'What does the sample data say about RELIANCE right now?',
  'Which IT stocks are showing the strongest momentum?',
  "What's in my watchlist and how is it doing?",
  'Explain what RSI means for TATAMOTORS.',
];

@Component({
  selector: 'app-ai-assistant',
  imports: [Button, DemoBadge, Icon],
  templateUrl: './ai-assistant.html',
  styleUrl: './ai-assistant.scss',
})
export class AiAssistant {
  private readonly aiApi = inject(AiApi);
  private readonly messageList = viewChild<ElementRef<HTMLElement>>('messageList');

  readonly suggestions = SUGGESTIONS;
  readonly messages = signal<DisplayMessage[]>([]);
  readonly draft = signal('');
  readonly sending = signal(false);

  constructor() {
    effect(() => {
      this.messages();
      this.sending();
      queueMicrotask(() => {
        const el = this.messageList()?.nativeElement;
        if (el) el.scrollTop = el.scrollHeight;
      });
    });
  }

  onInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.send();
    }
  }

  send(preset?: string): void {
    const content = (preset ?? this.draft()).trim();
    if (!content || this.sending()) return;

    this.messages.update((m) => [...m, { role: 'user', content }]);
    this.draft.set('');
    this.sending.set(true);

    const history: ChatMessage[] = this.messages().map(({ role, content }) => ({ role, content }));

    this.aiApi.chat(history).subscribe({
      next: (res) => {
        this.messages.update((m) => [...m, { role: 'assistant', content: res.reply }]);
        this.sending.set(false);
      },
      error: (err: unknown) => {
        const unavailable = err instanceof HttpErrorResponse && err.status === 503;
        this.messages.update((m) => [
          ...m,
          {
            role: 'assistant',
            error: true,
            content: unavailable
              ? "AI features aren't configured on this backend yet — add AWS Bedrock credentials in backend/.env to enable the assistant."
              : 'Something went wrong generating a reply. Please try again.',
          },
        ]);
        this.sending.set(false);
      },
    });
  }
}
