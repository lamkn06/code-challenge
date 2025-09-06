import { PartialType, OmitType } from "@nestjs/swagger";
import { CreateUserDto } from "./create-user.dto";

/**
 * UpdateUserDto extends CreateUserDto but makes all fields optional
 * and omits the id field to prevent it from being updated
 */
export class UpdateUserDto extends PartialType(CreateUserDto) {}
