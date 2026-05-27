import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { CoachingService } from '../services/coaching.service';

interface UpdateCoachingStrategyRequest {
  strategy: string;
}

interface UpdateCoachingFormationRequest {
  formation: string;
}

@ApiTags('my-team')
@Controller('my-team')
export class CoachingController extends AbstractController {
  constructor(private readonly coachingService: CoachingService) {
    super();
  }

  @Get('coaching')
  @ApiOperation({ summary: 'My Team - Coaching and strategy component' })
  @ApiQuery({ name: 'lang', required: false, enum: ['es', 'en'] })
  public async getCoaching(@Query('lang') lang?: string): Promise<unknown> {
    return this.createOkResponse(
      await this.coachingService.getCoachingOverview(lang),
    );
  }

  @Post('coaching/strategy')
  @ApiOperation({ summary: 'Update selected team strategy' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        strategy: {
          type: 'string',
          example: 'ATTACK',
        },
      },
      required: ['strategy'],
    },
  })
  public async updateStrategy(
    @Body() request: UpdateCoachingStrategyRequest,
  ): Promise<unknown> {
    return this.createOkResponse(
      await this.coachingService.updateStrategy(request.strategy),
    );
  }

  @Post('coaching/formation')
  @ApiOperation({ summary: 'Update selected team formation' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        formation: {
          type: 'string',
          example: '4-3-3',
        },
      },
      required: ['formation'],
    },
  })
  public async updateFormation(
    @Body() request: UpdateCoachingFormationRequest,
  ): Promise<unknown> {
    return this.createOkResponse(
      await this.coachingService.updateFormation(request.formation),
    );
  }

  @Post('coaching/reset')
  @ApiOperation({ summary: 'Reset selected team tactics to default values' })
  public async resetTactics(): Promise<unknown> {
    return this.createOkResponse(
      await this.coachingService.resetTactics(),
    );
  }
}