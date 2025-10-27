import { Module } from '@nestjs/common';
import { AgentsService } from './agent.service';

@Module({
  imports: [],
  providers: [AgentsService],
})
export class AgentModule {}
