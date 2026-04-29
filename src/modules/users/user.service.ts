import bcrypt from "bcryptjs";
import { appDataSource } from "../../config/data-source";
import { User, UserRole } from "../../entities/User";
import { HttpError } from "../../utils/http-error";
import { signToken } from "../../utils/jwt";

interface RegisterInput {
  fullName: string;
  birthDate: string;
  email: string;
  password: string;
  role?: UserRole;
}

interface LoginInput {
  email: string;
  password: string;
}

const sanitizeUser = (user: User) => ({
  id: user.id,
  fullName: user.fullName,
  birthDate: user.birthDate,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

class UserService {
  private readonly userRepository = appDataSource.getRepository(User);

  async register(input: RegisterInput) {
    const existingUser = await this.userRepository.findOne({
      where: { email: input.email.toLowerCase() },
    });

    if (existingUser) {
      throw new HttpError(409, "User with this email already exists");
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = this.userRepository.create({
      fullName: input.fullName,
      birthDate: input.birthDate,
      email: input.email.toLowerCase(),
      password: hashedPassword,
      role: input.role ?? UserRole.USER,
      isActive: true,
    });

    const savedUser = await this.userRepository.save(user);

    return {
      user: sanitizeUser(savedUser),
      token: signToken({ userId: savedUser.id, role: savedUser.role }),
    };
  }

  async login(input: LoginInput) {
    const user = await this.userRepository.findOne({
      where: { email: input.email.toLowerCase() },
    });

    if (!user) {
      throw new HttpError(401, "Invalid email or password");
    }

    if (!user.isActive) {
      throw new HttpError(403, "User is blocked");
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);
    if (!isPasswordValid) {
      throw new HttpError(401, "Invalid email or password");
    }

    return {
      user: sanitizeUser(user),
      token: signToken({ userId: user.id, role: user.role }),
    };
  }

  async getById(targetUserId: string, requesterId: string, requesterRole: UserRole) {
    if (requesterRole !== UserRole.ADMIN && requesterId !== targetUserId) {
      throw new HttpError(403, "Forbidden");
    }

    const user = await this.userRepository.findOne({ where: { id: targetUserId } });
    if (!user) {
      throw new HttpError(404, "User not found");
    }

    return sanitizeUser(user);
  }

  async getAll(requesterRole: UserRole) {
    if (requesterRole !== UserRole.ADMIN) {
      throw new HttpError(403, "Forbidden");
    }

    const users = await this.userRepository.find({
      order: { createdAt: "DESC" },
    });

    return users.map(sanitizeUser);
  }

  async blockUser(targetUserId: string, requesterId: string, requesterRole: UserRole) {
    if (requesterRole !== UserRole.ADMIN && requesterId !== targetUserId) {
      throw new HttpError(403, "Forbidden");
    }

    const user = await this.userRepository.findOne({ where: { id: targetUserId } });
    if (!user) {
      throw new HttpError(404, "User not found");
    }

    if (!user.isActive) {
      return sanitizeUser(user);
    }

    user.isActive = false;
    const updatedUser = await this.userRepository.save(user);
    return sanitizeUser(updatedUser);
  }
}

export const userService = new UserService();
