import { Request, Response } from "express";
import { UserRepository } from "../repositories/UserRepository";
import {
  CreateUserData,
  UpdateUserData,
  UserQueryParams,
  ApiResponse,
} from "../types/user.types";

export class UserController {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  public createUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, email, age, role } = req.body as CreateUserData;

      // Check if email already exists
      if (await this.userRepository.emailExists(email)) {
        const response: ApiResponse = {
          success: false,
          message: "Email already exists",
          error: "EMAIL_EXISTS",
        };
        res.status(409).json(response);
        return;
      }

      const user = await this.userRepository.create({
        name,
        email,
        age,
        role,
      });

      const response: ApiResponse = {
        success: true,
        message: "User created successfully",
        data: user,
      };
      res.status(201).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: "Failed to create user",
        error: error instanceof Error ? error.message : "Unknown error",
      };
      res.status(400).json(response);
    }
  };

  public getUsers = async (req: Request, res: Response): Promise<void> => {
    try {
      const filters: UserQueryParams = {
        role: req.query.role as any,
        minAge: req.query.minAge
          ? parseInt(req.query.minAge as string)
          : undefined,
        maxAge: req.query.maxAge
          ? parseInt(req.query.maxAge as string)
          : undefined,
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        limit: req.query.limit
          ? parseInt(req.query.limit as string)
          : undefined,
      };

      const result = await this.userRepository.findAll(filters);

      const response: ApiResponse = {
        success: true,
        message: "Users retrieved successfully",
        data: result.data,
        pagination: result.pagination,
      };
      res.status(200).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: "Failed to retrieve users",
        error: error instanceof Error ? error.message : "Unknown error",
      };
      res.status(500).json(response);
    }
  };

  public getUserById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const user = await this.userRepository.findById(id);

      if (!user) {
        const response: ApiResponse = {
          success: false,
          message: "User not found",
          error: "USER_NOT_FOUND",
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: "User retrieved successfully",
        data: user,
      };
      res.status(200).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: "Failed to retrieve user",
        error: error instanceof Error ? error.message : "Unknown error",
      };
      res.status(500).json(response);
    }
  };

  public updateUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const updateData = req.body as UpdateUserData;

      // Check if email already exists (excluding current user)
      if (
        updateData.email &&
        (await this.userRepository.emailExists(updateData.email, id))
      ) {
        const response: ApiResponse = {
          success: false,
          message: "Email already exists",
          error: "EMAIL_EXISTS",
        };
        res.status(409).json(response);
        return;
      }

      const user = await this.userRepository.update(id, updateData);

      if (!user) {
        const response: ApiResponse = {
          success: false,
          message: "User not found",
          error: "USER_NOT_FOUND",
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: "User updated successfully",
        data: user,
      };
      res.status(200).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: "Failed to update user",
        error: error instanceof Error ? error.message : "Unknown error",
      };
      res.status(400).json(response);
    }
  };

  public deleteUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const deleted = await this.userRepository.delete(id);

      if (!deleted) {
        const response: ApiResponse = {
          success: false,
          message: "User not found",
          error: "USER_NOT_FOUND",
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        message: "User deleted successfully",
      };
      res.status(200).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: "Failed to delete user",
        error: error instanceof Error ? error.message : "Unknown error",
      };
      res.status(500).json(response);
    }
  };

  public getUserStats = async (req: Request, res: Response): Promise<void> => {
    try {
      const stats = await this.userRepository.getStats();

      const response: ApiResponse = {
        success: true,
        message: "User statistics retrieved successfully",
        data: stats,
      };
      res.status(200).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: "Failed to retrieve user statistics",
        error: error instanceof Error ? error.message : "Unknown error",
      };
      res.status(500).json(response);
    }
  };
}
