import { Component, OnInit } from '@angular/core';
import { FinalChatService } from './service/final-chat.service';
import { FinalChatApiResponse } from './model/final-chat-api.interface';

@Component({
  selector: 'app-final-chat-page',
  standalone: false,
  templateUrl: './final-chat.component.html',
  styleUrls: ['./final-chat.component.css'],
})
export class FinalChatPageComponent implements OnInit {
  data: FinalChatApiResponse | null = null;

  loading = false;
  sending = false;
  errorMessage = '';

  constructor(private finalChatService: FinalChatService) {}

  ngOnInit(): void {
    this.play(1);
  }

  play(selectedOption: number): void {
    this.sending = true;
    this.errorMessage = '';

    this.finalChatService.play(selectedOption).subscribe({
      next: (response: FinalChatApiResponse) => {
        this.data = response;
        this.sending = false;
      },

      error: () => {
        this.errorMessage = 'No se pudo jugar la final.';
        this.sending = false;
      },
    });
  }
}