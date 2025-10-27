import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Agents } from './agents.entity';

@Injectable()
export class AgentsService {
  constructor(private agentsRepository: Repository<Agents>) {}

  async findAll(): Promise<Agents[]> {
    return this.agentsRepository.find();
  }
}
