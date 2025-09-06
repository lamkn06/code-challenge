import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from "@nestjs/swagger";
import { UserService } from "./user.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { QueryUserDto } from "./dto/query-user.dto";
import {
  UserResponseDto,
  UserListResponseDto,
  UserStatsResponseDto,
} from "./dto/user-response.dto";
import { AuthGuard, RolesGuard } from "../auth/auth.guard";
import { UserRole } from "./dto/create-user.dto";

@ApiTags("users")
@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @UseGuards(AuthGuard, new RolesGuard(["admin"]))
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create a new user" })
  @ApiResponse({
    status: 201,
    description: "User created successfully",
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: "Validation failed",
  })
  @ApiResponse({
    status: 401,
    description: "Unauthorized - Missing or invalid token",
  })
  @ApiResponse({
    status: 403,
    description: "Forbidden - Insufficient permissions",
  })
  @ApiResponse({
    status: 409,
    description: "Email already exists",
  })
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    return this.userService.create(createUserDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all users with filtering and pagination" })
  @ApiQuery({ name: "role", required: false, enum: UserRole })
  @ApiQuery({ name: "minAge", required: false, type: Number })
  @ApiQuery({ name: "maxAge", required: false, type: Number })
  @ApiQuery({ name: "search", required: false, type: String })
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: "Users retrieved successfully",
    type: UserListResponseDto,
  })
  async findAll(@Query() queryDto: QueryUserDto): Promise<UserListResponseDto> {
    return this.userService.findAll(queryDto);
  }

  @Get("stats")
  @ApiOperation({ summary: "Get user statistics" })
  @ApiResponse({
    status: 200,
    description: "User statistics retrieved successfully",
    type: UserStatsResponseDto,
  })
  async getStats(): Promise<UserStatsResponseDto> {
    return this.userService.getStats();
  }

  @Get(":id")
  @ApiOperation({ summary: "Get user by ID" })
  @ApiParam({ name: "id", description: "User ID" })
  @ApiResponse({
    status: 200,
    description: "User retrieved successfully",
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: "User not found",
  })
  async findOne(@Param("id") id: string): Promise<UserResponseDto> {
    return this.userService.findOne(id);
  }

  @Patch(":id")
  @UseGuards(AuthGuard, new RolesGuard(["admin", "moderator"]))
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update user by ID" })
  @ApiParam({ name: "id", description: "User ID" })
  @ApiResponse({
    status: 200,
    description: "User updated successfully",
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: "Validation failed",
  })
  @ApiResponse({
    status: 401,
    description: "Unauthorized - Missing or invalid token",
  })
  @ApiResponse({
    status: 403,
    description: "Forbidden - Insufficient permissions",
  })
  @ApiResponse({
    status: 404,
    description: "User not found",
  })
  @ApiResponse({
    status: 409,
    description: "Email already exists",
  })
  async update(
    @Param("id") id: string,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<UserResponseDto> {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(":id")
  @UseGuards(AuthGuard, new RolesGuard(["admin"]))
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete user by ID" })
  @ApiParam({ name: "id", description: "User ID" })
  @ApiResponse({
    status: 200,
    description: "User deleted successfully",
  })
  @ApiResponse({
    status: 401,
    description: "Unauthorized - Missing or invalid token",
  })
  @ApiResponse({
    status: 403,
    description: "Forbidden - Insufficient permissions",
  })
  @ApiResponse({
    status: 404,
    description: "User not found",
  })
  @HttpCode(HttpStatus.OK)
  async remove(@Param("id") id: string): Promise<{ message: string }> {
    await this.userService.remove(id);
    return { message: "User deleted successfully" };
  }
}
