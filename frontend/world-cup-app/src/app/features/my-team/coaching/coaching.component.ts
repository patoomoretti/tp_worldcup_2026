import { Component, OnInit } from '@angular/core';
import { CoachingViewModel } from './model/coaching-view-model.interface';
import { CoachingService } from './service/coaching.service';

interface CoachingPageData {
  coachName: string;
  coachNationality: string;
  coachAge: string;
  coachProfile: string;
  coachProfileDescription: string;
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
  viewModel: CoachingViewModel;

  constructor(private readonly coachingService: CoachingService) {
    this.viewModel = this.coachingService.getViewModel();
  }

  ngOnInit(): void {
    this.coachingService.initialize();
  }

  get isLoading(): boolean {
    return this.viewModel.loading;
  }

  get hasError(): boolean {
    return this.viewModel.errorMessage !== '';
  }

  get isEmpty(): boolean {
    return !this.isLoading && !this.hasError && this.viewModel.coach === null;
  }

  get coachingData(): CoachingPageData | null {
    if (!this.viewModel.coach) {
      return null;
    }

    return {
      coachName: this.viewModel.coach.name,
      coachNationality: this.viewModel.coach.nationality,
      coachAge: this.viewModel.coach.age
        ? this.viewModel.coach.age.toString()
        : '--',
      coachProfile:
        this.viewModel.coach.profileLabel ?? this.viewModel.coach.profile,
      coachProfileDescription:
        this.viewModel.coach.profileDescription ??
        'Perfil pendiente de cargar desde la API.',
      currentStrategy:
        this.viewModel.selectedStrategy ||
        this.viewModel.strategy?.strategy ||
        this.viewModel.stats?.current_strategy ||
        '--',
      currentFormation:
        this.viewModel.selectedFormation ||
        this.viewModel.formation?.formation ||
        this.viewModel.stats?.current_formation ||
        '--',
      attackRating: this.viewModel.stats?.attack?.toString() ?? '--',
      midfieldRating: this.viewModel.stats?.midfield?.toString() ?? '--',
      defenseRating: this.viewModel.stats?.defense?.toString() ?? '--',
      overallRating: this.viewModel.stats?.overall?.toString() ?? '--',
    };
  }
}