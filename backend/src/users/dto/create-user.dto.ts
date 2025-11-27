import { Role } from '../enums/role.enum';

export class CreateUserDto {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  role: Role;
  niveauScolaire?: string;
  gouvernorat?: string;
  delegation?: string;
  region?: string;
  ecole?: string;
}
