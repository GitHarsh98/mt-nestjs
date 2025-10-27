import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create.user.dto';
import { TenancyService } from '../tenancy/tenancy.service';
import { TenantService } from '../tenant/tenant.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    private readonly tenancyService: TenancyService,
    private readonly tenantService: TenantService,
  ) {}

  private async getTenantRepository(): Promise<Repository<User>> {
    const tenantId = this.tenancyService.getTenantId();
    const tenant = await this.tenantService.findTenantById(tenantId);
    const dataSource = await this.tenancyService.getTenantDataSource(
      tenant.database_name,
    );
    return dataSource.getRepository(User);
  }

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const userRepository = await this.getTenantRepository();

    // Check if user already exists
    const existingUser = await userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = userRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    return userRepository.save(user);
  }

  async findAllUsers(): Promise<User[]> {
    const userRepository = await this.getTenantRepository();
    return userRepository.find({
      select: [
        'id',
        'first_name',
        'last_name',
        'email',
        'phone',
        'role',
        'is_active',
        'created_at',
        'updated_at',
      ],
      order: { created_at: 'DESC' },
    });
  }

  async findUserById(id: string): Promise<User> {
    const userRepository = await this.getTenantRepository();
    const user = await userRepository.findOne({
      where: { id },
      select: [
        'id',
        'first_name',
        'last_name',
        'email',
        'phone',
        'role',
        'is_active',
        'created_at',
        'updated_at',
      ],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateUser(
    id: string,
    updateData: Partial<CreateUserDto>,
  ): Promise<User> {
    const userRepository = await this.getTenantRepository();
    const user = await this.findUserById(id);

    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    Object.assign(user, updateData);
    return userRepository.save(user);
  }

  async deleteUser(id: string): Promise<void> {
    const userRepository = await this.getTenantRepository();
    const user = await this.findUserById(id);
    await userRepository.remove(user);
  }

  async getUserCount(): Promise<number> {
    const userRepository = await this.getTenantRepository();
    return userRepository.count();
  }
}
