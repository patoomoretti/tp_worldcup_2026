import { Component, OnInit } from '@angular/core';
import { FinalChatService } from './service/final-chat.service';
import { FinalChatApiResponse } from './model/final-chat-api.interface';
import { Router } from '@angular/router';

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
  worldCupNotReady = false;

  constructor(
    private finalChatService: FinalChatService,
    private router: Router,
  ) {}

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
    this.worldCupNotReady = false;

    this.finalChatService.startFinal().subscribe({
      next: (response: FinalChatApiResponse) => {
        this.data = response;
        this.sending = false;
      },

      error: () => {
        this.errorMessage = 'Primero se debe simular el mundial.';
        this.worldCupNotReady = true;
        this.sending = false;
      },
    });
  }

  restartFinal(): void {
    this.data = null;
    this.errorMessage = '';
    this.worldCupNotReady = false;

    this.startFinal();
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

  translateZone(zone: string | null): string {
    const zones: Record<string, string> = {
      MIDFIELD: 'Mediocampo',
      BOX: 'Área',
      DEFENSE: 'Defensa',
      ATTACK: 'Ataque',
    };

    return zone ? zones[zone] || zone : '-';
  }

  translatePossession(possession: string): string {
    const possessions: Record<string, string> = {
      USER: 'Australia',
      OPPONENT: 'Rival',
    };

    return possessions[possession] || possession;
  }

  translateStrategy(strategy: string): string {
    const strategies: Record<string, string> = {
      ATTACK: 'Ofensivo',
      BALANCED: 'Equilibrado',
      DEFENSE: 'Defensivo',
      COUNTER_ATTACK: 'Contraataque',
      POSSESSION: 'Posesivo',
    };

    return strategies[strategy] || strategy;
  }

  translateFormation(formation: string | null): string {
    return formation || '-';
  }

  translateProfile(profile: string): string {
    const profiles: Record<string, string> = {
      BALANCED: 'Equilibrado',
      AGGRESSIVE: 'Ofensivo',
      PRAGMATIC: 'Eficaz',
      DEFENSIVE: 'Defensivo',
    };

    return profiles[profile] || profile;
  }

  translateResult(result: string | null): string {
    const results: Record<string, string> = {
      WIN: 'Victoria',
      LOSS: 'Derrota',
      DRAW: 'Empate',
    };

    return result ? results[result] || result : 'En juego';
  }

  goToSimulateFinal(): void {
    this.router.navigate(['/world-cup/simulate']);
  }
}