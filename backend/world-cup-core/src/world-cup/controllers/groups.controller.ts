import { Controller, Get, Res, HttpStatus } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { GroupsService } from '../services/groups.service';

@ApiTags('world-cup')
@Controller('world-cup')
export class GroupsController {
  
  constructor(private readonly groupsService: GroupsService) {}

  @Get('groups') 
  async getGroupsData(@Res() response) {
    const data = await this.groupsService.getRawGroups();
    return response.status(HttpStatus.OK).json(data);
  }
}