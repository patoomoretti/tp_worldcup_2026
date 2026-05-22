import { Component, OnInit } from '@angular/core';

interface CoachingViewModel {
  coachName: string;
  coachNationality: string;
  coachAge: string;
  coachProfile: string;
  currentStrategy: string;
  currentFormation: string;
  attackRating: string;
  midfieldRating: string;
  defenseRating: string;
  overallRating: string;
}

@Component({
  selector: 'app-coaching-page',
  standalone: false,
  templateUrl: './coaching.component.html',
  styleUrls: ['./coaching.component.css'],
})
export class CoachingPageComponent implements OnInit {
  isLoading = true;
  hasError = false;
  isEmpty = false;

  coachingData: CoachingViewModel | null = null;

  ngOnInit(): void {
    this.loadCoachingData();
  }

  private loadCoachingData(): void {
    this.isLoading = true;
    this.hasError = false;
    this.isEmpty = false;

    try {
      this.coachingData = {
        coachName: 'Entrenador de Australia',
        coachNationality: 'Australia',
        coachAge: '--',
        coachProfile: 'BALANCED',
        currentStrategy: 'BALANCED',
        currentFormation: '4-4-2',
        attackRating: '--',
        midfieldRating: '--',
        defenseRating: '--',
        overallRating: '--',
      };

      this.isEmpty = this.coachingData === null;
    } catch {
      this.hasError = true;
      this.coachingData = null;
      this.isEmpty = false;
    } finally {
      this.isLoading = false;
    }
  }
}