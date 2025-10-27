import { Injectable, Scope } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';

@Injectable({ scope: Scope.REQUEST })
export class TenancyService {
  private tenantId: string;
  private tenantDataSource: DataSource;

  setTenantId(tenantId: string): void {
    this.tenantId = tenantId;
  }

  getTenantId(): string {
    return this.tenantId;
  }

  async getTenantDataSource(databaseName: string): Promise<DataSource> {
    if (this.tenantDataSource && this.tenantDataSource.isInitialized) {
      return this.tenantDataSource;
    }

    this.tenantDataSource = new DataSource({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: +process.env.DB_PORT,
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: databaseName,
      entities: [User],
      synchronize: false,
      logging: false,
    });

    if (!this.tenantDataSource.isInitialized) {
      await this.tenantDataSource.initialize();
    }

    return this.tenantDataSource;
  }

  async closeTenantDataSource(): Promise<void> {
    if (this.tenantDataSource && this.tenantDataSource.isInitialized) {
      await this.tenantDataSource.destroy();
    }
  }
}
