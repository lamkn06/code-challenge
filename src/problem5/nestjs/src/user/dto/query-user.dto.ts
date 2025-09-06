import { IsOptional, IsString, IsNumber, IsEnum, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { UserRole } from './create-user.dto';

export class QueryUserDto {
  @ApiPropertyOptional({
    description: 'Filter by user role',
    enum: UserRole,
    example: UserRole.USER,
  })
  @IsOptional()
  @IsEnum(UserRole, { message: 'Role must be one of: admin, user, moderator' })
  role?: UserRole;

  @ApiPropertyOptional({
    description: 'Minimum age filter',
    example: 18,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'minAge must be a number' })
  @Min(0, { message: 'minAge must be at least 0' })
  minAge?: number;

  @ApiPropertyOptional({
    description: 'Maximum age filter',
    example: 65,
    maximum: 150,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'maxAge must be a number' })
  @Max(150, { message: 'maxAge must not exceed 150' })
  maxAge?: number;

  @ApiPropertyOptional({
    description: 'Search term for name and email',
    example: 'john',
    minLength: 1,
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  search?: string;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    example: 1,
    minimum: 1,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'page must be a number' })
  @Min(1, { message: 'page must be at least 1' })
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 10,
    minimum: 1,
    maximum: 100,
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'limit must be a number' })
  @Min(1, { message: 'limit must be at least 1' })
  @Max(100, { message: 'limit must not exceed 100' })
  limit?: number = 10;
}
