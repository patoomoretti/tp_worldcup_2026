import { Component } from '@angular/core';

@Component({
  selector: 'app-coaching-page',
  standalone: false,
  templateUrl: './coaching.component.html',
  styleUrls: ['./coaching.component.css'],
})
export class CoachingPageComponent {
  coachName = 'Entrenador de Australia';
  coachNationality = 'Australia';
  coachAge = '--';
  coachProfile = 'BALANCED';

  currentStrategy = 'BALANCED';
  currentFormation = '4-4-2';

  attackRating = '--';
  midfieldRating = '--';
  defenseRating = '--';
  overallRating = '--';
}