import { Injectable } from '@nestjs/common';
import { WorldCupApiService } from '../../basic/world-cup-api.service';

@Injectable()
export class TeamStateService {

  constructor(
    private readonly worldCupApiService: WorldCupApiService,
  ) {}

  public async getTeamState(): Promise<unknown> {

    return await this.worldCupApiService.get(
      '/match/current/squad',
    );

  }

}