import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Tenant } from './entities/tenant.entity';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class TenantService {
  constructor(
    @InjectRepository(Tenant, 'master')
    private tenantRepository: Repository<Tenant>,

    @InjectDataSource('master')
    private readonly masterDataSource: DataSource,
  ) {}

  async createTenant(createTenantDto: CreateTenantDto): Promise<Tenant> {
    // Check if subdomain already exists
    const existingTenant = await this.tenantRepository.findOne({
      where: { subdomain: createTenantDto.subdomain },
    });

    if (existingTenant) {
      throw new ConflictException('Subdomain already exists');
    }

    // Generate database name from subdomain
    const databaseName = `tenant-${createTenantDto.subdomain}`;

    // Create tenant record in master database
    const tenant = this.tenantRepository.create({
      ...createTenantDto,
      database_name: databaseName,
    });

    await this.tenantRepository.save(tenant);

    // Create tenant database
    try {
      await this.createTenantDatabase(databaseName);
      console.log(`Successfully created database: ${databaseName}`);
    } catch (error) {
      // Rollback tenant creation if database creation fails
      await this.tenantRepository.remove(tenant);
      throw new Error(`Failed to create tenant database: ${error.message}`);
    }

    return tenant;
  }

  async findAllTenants(): Promise<Tenant[]> {
    return this.tenantRepository.find({
      order: { created_at: 'DESC' },
    });
  }

  async findTenantById(id: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({ where: { id } });
    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }
    return tenant;
  }

  async findTenantBySubdomain(subdomain: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({
      where: { subdomain },
    });
    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }
    return tenant;
  }

  private async createTenantDatabase(databaseName: string): Promise<void> {
    try {
      // Create the database
      await this.masterDataSource.query(`CREATE DATABASE \`${databaseName}\``);

      // Connect to the new tenant database and create schema
      const tenantDataSource = new DataSource({
        type: 'mysql',
        host: process.env.DB_HOST,
        port: +process.env.DB_PORT,
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: databaseName,
        entities: [User],
        synchronize: true,
        logging: false,
      });

      await tenantDataSource.initialize();
      await tenantDataSource.synchronize();
      await tenantDataSource.destroy();
    } catch (error) {
      if (error.message.includes('database exists')) {
        console.log(`Database ${databaseName} already exists.`);
      } else {
        throw new Error(`Failed to create tenant database: ${error.message}`);
      }
    }
  }

  async deleteTenant(id: string): Promise<void> {
    const tenant = await this.findTenantById(id);

    // Drop tenant database
    try {
      await this.masterDataSource.query(
        `DROP DATABASE IF EXISTS  \`${tenant.database_name}\``,
      );
    } catch (error) {
      console.error(`Failed to drop database: ${error.message}`);
    }

    // Delete tenant record
    await this.tenantRepository.remove(tenant);
  }
}
