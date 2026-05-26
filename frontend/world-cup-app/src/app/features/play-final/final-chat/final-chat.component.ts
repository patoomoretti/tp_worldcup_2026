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

  ngOnInit(): void {}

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

  startFinal(): void {
  this.sending = true;
  this.errorMessage = '';

  this.finalChatService.startFinal().subscribe({
    next: (response: FinalChatApiResponse) => {
      this.data = response;
      this.sending = false;
    },

    error: () => {
      this.errorMessage = 'No se pudo comenzar la final.';
      this.sending = false;
      },
    });
  }

  changeStrategy(strategy: string): void {
    this.sending = true;
    this.errorMessage = '';

    this.finalChatService.changeStrategy(strategy).subscribe({
      next: () => {
        if (this.data) {
          this.data.teamStrategy = strategy;
        }

        this.sending = false;
      },

      error: () => {
        this.errorMessage = 'No se pudo cambiar la estrategia.';
        this.sending = false;
      },
    });
  }

  changeFormation(formation: string): void {
    this.sending = true;
    this.errorMessage = '';

    this.finalChatService.changeFormation(formation).subscribe({
      next: () => {
        if (this.data) {
          this.data.teamFormation = formation;
        }

        this.sending = false;
      },

      error: () => {
        this.errorMessage = 'No se pudo cambiar la formación.';
        this.sending = false;
      },
    });
  }

  getOptionLabel(label: string): string {
    const labels: Record<string, string> = {
      Pass: 'Dar pase',
      Attack: 'Atacar',
      Shoot: 'Pegarle al arco',
      Dribble: 'Gambetear',
      Cross: 'Tirar centro',
      Tackle: 'Quitar la pelota',
      Defend: 'Defender',
      'Block spaces': 'Cubrir espacios',
      'Clear ball': 'Rechazar',
      Press: 'Presionar',
      'Counter attack': 'Contraatacar',
      'Quit match': 'Abandonar partido',
      'Long pass': 'Pase largo',
      'Keep possession': 'Mantener posesión',
      'Short pass': 'Pase corto',
      'Through ball': 'Pase filtrado',
      'Shoot from distance': 'Rematar de lejos',
      'Cross into box': 'Centro al área',
      'Fast attack': 'Contraataque',
      'Slow build up': 'Salir jugando',
      'Mark tightly': 'Marcar de cerca',
      'Hold defensive line': 'Mantener línea defensiva',
      'Press high': 'Presionar',
      'Wait for counter': 'Esperar contraataque',
      'Restart match': 'Comenzar 2do tiempo',
    };

    return labels[label] || label;
  }
}