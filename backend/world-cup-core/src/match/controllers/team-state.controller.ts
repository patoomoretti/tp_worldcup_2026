import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { TeamStateService } from '../services/team-state.service';

@ApiTags('final-match')
@Controller('final-match')
export class TeamStateController extends AbstractController {

  constructor(
    private readonly teamStateService: TeamStateService,
  ) {
    super();
  }

  @Get('team-state')
  @ApiOperation({ summary: 'Final Match - Team State component' })
  public async getTeamState(): Promise<unknown> {

    return this.createOkResponse(
      await this.teamStateService.getTeamState(),
    );

  }
}