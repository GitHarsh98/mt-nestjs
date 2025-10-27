import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  BadRequestException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { TenancyService } from '../../tenancy/tenancy.service';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  constructor(private readonly tenancyService: TenancyService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    // Extract tenant ID from header
    const tenantId = request.headers['x-tenant-id'];

    if (!tenantId) {
      throw new BadRequestException(
        'Tenant ID is required in x-tenant-id header',
      );
    }

    // Store tenant ID in request and tenancy service
    request.tenantId = tenantId;
    this.tenancyService.setTenantId(tenantId);

    return next.handle();
  }
}
