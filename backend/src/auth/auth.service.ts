import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { SupabaseService } from '../supabase/supabase.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const client = this.supabase.getClient();

    const { data: existingUser } = await client
      .from('users')
      .select('id')
      .eq('email', dto.email)
      .maybeSingle();

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const { data: user, error } = await client
      .from('users')
      .insert({
        email: dto.email,
        password: hashedPassword,
      })
      .select('id, email, created_at')
      .single();

    if (error || !user) {
      throw new ConflictException('Failed to create user');
    }

    const payload = { sub: user.id, email: user.email };
    const access_token = await this.jwtService.signAsync(payload);

    return {
      user: {
        id: user.id,
        email: user.email,
      },
      access_token,
    };
  }

  async login(dto: LoginDto) {
    const client = this.supabase.getClient();

    const { data: user } = await client
      .from('users')
      .select('*')
      .eq('email', dto.email)
      .maybeSingle();

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email };
    const access_token = await this.jwtService.signAsync(payload);

    return {
      user: {
        id: user.id,
        email: user.email,
      },
      access_token,
    };
  }

  async validateUser(userId: string) {
    const client = this.supabase.getClient();

    const { data: user } = await client
      .from('users')
      .select('id, email')
      .eq('id', userId)
      .maybeSingle();

    return user;
  }
}
