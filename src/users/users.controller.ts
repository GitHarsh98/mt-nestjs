/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseInterceptors,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create.user.dto';
import { User } from './entities/user.entity';
import { TenantInterceptor } from '../common/interceptors/tenant.interceptor';
import { TenantId } from '../common/decorators/tenant.decorator';

@Controller('users')
@UseInterceptors(TenantInterceptor)
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createUser(
    @Body() createUserDto: CreateUserDto,
    @TenantId() tenantId: string,
  ): Promise<User> {
    return this.userService.createUser(createUserDto);
  }

  @Get()
  async getAllUsers(@TenantId() tenantId: string): Promise<User[]> {
    return this.userService.findAllUsers();
  }

  @Get('count')
  async getUserCount(@TenantId() tenantId: string): Promise<{ count: number }> {
    const count = await this.userService.getUserCount();
    return { count };
  }

  @Get(':id')
  async getUserById(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ): Promise<User> {
    return this.userService.findUserById(id);
  }

  @Put(':id')
  async updateUser(
    @Param('id') id: string,
    @Body() updateData: Partial<CreateUserDto>,
    @TenantId() tenantId: string,
  ): Promise<User> {
    return this.userService.updateUser(id, updateData);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteUser(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ): Promise<void> {
    return this.userService.deleteUser(id);
  }
}
