import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TenantService } from './tenant.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { Tenant } from './entities/tenant.entity';

@Controller('tenants')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createTenant(
    @Body() createTenantDto: CreateTenantDto,
  ): Promise<Tenant> {
    return this.tenantService.createTenant(createTenantDto);
  }

  @Get()
  async getAllTenants(): Promise<Tenant[]> {
    return this.tenantService.findAllTenants();
  }

  @Get(':id')
  async getTenantById(@Param('id') id: string): Promise<Tenant> {
    return this.tenantService.findTenantById(id);
  }

  @Get('subdomain/:subdomain')
  async getTenantBySubdomain(
    @Param('subdomain') subdomain: string,
  ): Promise<Tenant> {
    return this.tenantService.findTenantBySubdomain(subdomain);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteTenant(@Param('id') id: string): Promise<void> {
    return this.tenantService.deleteTenant(id);
  }
}
