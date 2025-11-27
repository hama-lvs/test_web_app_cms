import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Role } from '../enums/role.enum';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  nom: string;

  @Column({ type: 'varchar', length: 255 })
  prenom: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ type: 'enum', enum: Role, default: Role.ELEVE })
  role: Role;

  // Student-specific fields
  @Column({ type: 'varchar', length: 255, nullable: true })
  niveauScolaire?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  gouvernorat?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  delegation?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  region?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  ecole?: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
