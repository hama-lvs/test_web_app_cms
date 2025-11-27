import { Controller, Post, Body, UseGuards, Get, Request, BadRequestException, UnauthorizedException, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() body: {
      email: string;
      password: string;
      nom: string;
      prenom: string;
      niveauScolaire?: string;
      gouvernorat?: string;
      delegation?: string;
      region?: string;
      ecole?: string;
    },
  ) {
    // Validation basique
    if (!body.email || !body.password || !body.nom || !body.prenom) {
      throw new BadRequestException('Email, mot de passe, nom et prénom sont requis');
    }

    if (body.password.length < 6) {
      throw new BadRequestException('Le mot de passe doit contenir au moins 6 caractères');
    }

    try {
      const user = await this.authService.register(
        body.email,
        body.password,
        body.nom,
        body.prenom,
        'eleve',
        {
          niveauScolaire: body.niveauScolaire,
          gouvernorat: body.gouvernorat,
          delegation: body.delegation,
          region: body.region,
          ecole: body.ecole,
        },
      );

      return {
        success: true,
        message: 'Compte créé avec succès',
        data: user,
      };
    } catch (error) {
      if (error.message.includes('duplicate')) {
        throw new BadRequestException('Cet email est déjà utilisé');
      }
      throw error;
    }
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: { email: string; password: string }) {
    if (!body.email || !body.password) {
      throw new BadRequestException('Email et mot de passe sont requis');
    }

    const user = await this.authService.validateUser(body.email, body.password);
    if (!user) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    const result = await this.authService.login(user);
    return {
      success: true,
      message: 'Connexion réussie',
      ...result,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    return {
      success: true,
      data: req.user,
    };
  }
}
