import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
      user: user,
    };
  }

  async register(
    email: string,
    password: string,
    nom: string,
    prenom: string,
    role: any,
    additionalData?: {
      niveauScolaire?: string;
      gouvernorat?: string;
      delegation?: string;
      region?: string;
      ecole?: string;
    },
  ) {
    const hashedPassword = await bcrypt.hash(password, 10);
    return this.usersService.create({
      email,
      password: hashedPassword,
      nom,
      prenom,
      role,
      niveauScolaire: additionalData?.niveauScolaire,
      gouvernorat: additionalData?.gouvernorat,
      delegation: additionalData?.delegation,
      region: additionalData?.region,
      ecole: additionalData?.ecole,
    });
  }
}
