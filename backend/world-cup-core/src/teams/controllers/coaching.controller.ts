import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AbstractController } from '../../basic/abstract.controller';
import { CoachingService } from '../services/coaching.service';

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
}