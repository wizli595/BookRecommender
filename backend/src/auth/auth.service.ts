import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { Neo4jService } from '../neo4j/neo4j.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UserRole, JwtPayload } from '../common/types/jwt-payload.interface';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  constructor(
    private neo4jService: Neo4jService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto) {
    const { username, email, password } = registerDto;

    // Check if user exists
    const existingUser = await this.neo4jService.read(
      `
      MATCH (u:User)
      WHERE u.username = $username OR u.email = $email
      RETURN u
      `,
      { username, email },
    );

    if (existingUser.length > 0) {
      throw new ConflictException('Username or email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const userId = uuidv4();
    const result = await this.neo4jService.write(
      `
      CREATE (u:User {
        id: $id,
        username: $username,
        email: $email,
        passwordHash: $passwordHash,
        role: $role,
        createdAt: datetime()
      })
      RETURN u.id as id, u.username as username, u.email as email, u.role as role, u.createdAt as createdAt
      `,
      {
        id: userId,
        username,
        email,
        passwordHash,
        role: UserRole.USER,
      },
    );

    const user = result[0];
    const token = await this.generateToken(user);

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      accessToken: token.accessToken,
    };
  }

  async login(loginDto: LoginDto) {
    const { username, password } = loginDto;

    // Find user
    const result = await this.neo4jService.read(
      `
      MATCH (u:User {username: $username})
      RETURN u.id as id, u.username as username, u.email as email, u.passwordHash as passwordHash, u.role as role
      `,
      { username },
    );

    if (result.length === 0) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const user = result[0];

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = await this.generateToken(user);

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      accessToken: token.accessToken,
    };
  }

  private async generateToken(user: any) {
    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    return {
      accessToken: this.jwtService.sign(payload),
    };
  }
}
