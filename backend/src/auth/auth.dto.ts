import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { Papel } from './usuario.entity.js';

export class LoginDto {
  @ApiProperty()
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({ format: 'password', minLength: 12, maxLength: 128 })
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  senha!: string;
}

export class LoginRespostaDto {
  @ApiProperty()
  accessToken!: string;

  @ApiProperty({ enum: Papel })
  papel!: Papel;
}
